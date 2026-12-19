import type * as T from 'three';
import { FELO as t } from '../../data/dialogos';
import { CESTOS, distancia, type Barquilla, type Agua } from '../../sistemas/Barquilla';
import { alcanza, corriente, FUERZA, orientar, pista, probar, travesia } from '../../sistemas/Palada';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaBarquilla, type Darsena, type Maniobra } from './escena';
import { oirBarca } from './sonido';
import './juego.css';

const ejes: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
};

export function abrirBarquilla(
  puerto: HTMLElement,
  mundo: Darsena,
  inicio: Barquilla,
  practica: boolean,
  guardar: (estado: Barquilla, origen?: number) => void,
  entregar: () => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama barquilla';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'instrucciones-felo');
  panel.innerHTML = `<header>
    <div><small>${t.titulo}</small><h2></h2></div>
    <div class="cerrar"><button aria-keyshortcuts="P"></button><button aria-keyshortcuts="Escape">${t.salir}</button></div>
  </header>
  <div class="darsena" aria-hidden="true"></div>
  <footer>
    <div class="info"><span></span><strong></strong></div>
    <p id="instrucciones-felo" role="status"></p>
    <div class="mandos">
      <button aria-keyshortcuts="Z">${t.deshacer}</button>
      <button aria-keyshortcuts="H">${t.pista}</button>
      <button class="principal" aria-keyshortcuts="E"></button>
      <button aria-keyshortcuts="R" aria-label="${t.reiniciar}" title="${t.reiniciar}">↺</button>
    </div><small>${t.ayuda}</small>
  </footer>`;
  const [pausa, salir, deshacer, guia, accion, reiniciar] = panel.querySelectorAll('button');
  const cabecera = panel.querySelector('h2')!,
    informacion = panel.querySelector('span')!,
    contador = panel.querySelector('strong')!;
  const zona = panel.querySelector<HTMLElement>('.darsena')!,
    aviso = panel.querySelector('p')!;
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaBarquilla(mundo, inicio),
    sonidos = oirBarca(salida);
  const viaje = travesia(inicio);
  const teclas = new Set<string>();
  const abierto = () => panel.open && !control.signal.aborted;
  const fin = () => viaje.barca.recogidos === CESTOS.length;
  let pausaActiva = false,
    m: Maniobra | undefined;
  let rumbo = orientar(inicio),
    ruta = probar(inicio, rumbo);
  let dedo: number | undefined,
    anterior = rumbo,
    apuntando = false;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let consejo = '';
  function mensaje() {
    if (pausaActiva) return t.parado;
    if (fin()) return practica ? t.practicaFin : t.finMensaje;
    if (m) return m.tipo === 'remar' ? t.enMarcha : t.llevando;
    if (alcanza(viaje.barca)) return t.toca;
    if (consejo) return consejo;
    if (ruta.freno) return t.freno[ruta.freno];
    if (apuntando) return t.soltar;
    if (alcanza(ruta.fin)) return t.acierto;
    return viaje.barca.paladas ? t.aviso : t.primera;
  }
  function indicar() {
    const b = viaje.barca,
      c = CESTOS[b.recogidos];
    informacion.hidden = !c;
    if (!c) return;
    const a = modelo.deriva(corriente(b));
    const cardinal = (Math.round((a * 4) / Math.PI) + 8) % 8;
    const falta = Math.round(distancia(b, c));
    const valor = t.estado(falta, t.flechas[cardinal]);
    if (informacion.textContent !== valor) {
      informacion.textContent = valor;
      informacion.setAttribute('aria-label', t.estado(falta, t.rumbo[cardinal]));
    }
  }
  function actualizar() {
    const b = viaje.barca;
    const listo = fin();
    const cerca = alcanza(b);
    cabecera.textContent = listo ? t.fin : t.cabecera(b.recogidos);
    contador.textContent = t.paladas(b.paladas);
    pausa.hidden = listo;
    pausa.textContent = pausaActiva ? t.seguir : t.pausaCorta;
    pausa.setAttribute('aria-label', pausaActiva ? t.seguir : t.pausa);
    pausa.title = pausaActiva ? t.seguir : t.pausa;
    const ocupado = !!m || pausaActiva || dedo !== undefined;
    guia.disabled = ocupado || cerca;
    guia.hidden = deshacer.hidden = reiniciar.hidden = listo;
    deshacer.disabled = ocupado || !viaje.atras;
    reiniciar.disabled = ocupado;
    accion.textContent = listo ? (practica ? t.regresar : t.entregar) : cerca ? t.izar : t.remar;
    accion.setAttribute('aria-disabled', String(ocupado));
    panel.classList.toggle('corregir', !!ruta.freno && !ocupado && !consejo);
    const v = mensaje();
    if (aviso.textContent !== v) aviso.textContent = v;
    indicar();
    dibujar = true;
  }
  function apuntar(d: Agua, texto = '') {
    rumbo = d;
    ruta = probar(viaje.barca, d);
    consejo = texto;
    actualizar();
  }
  function soltar() {
    teclas.clear();
    if (dedo !== undefined) {
      dedo = undefined;
      apuntando = false;
      apuntar(anterior);
    }
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    sonidos.callar();
    modelo.cerrar();
    volver();
  }
  function pausar(si: boolean) {
    if (!abierto() || fin() || pausaActiva === si) return;
    soltar();
    pausaActiva = si;
    sonidos.callar();
    actualizar();
  }
  function disponible() {
    return abierto() && !pausaActiva && !m && dedo === undefined;
  }
  function avanzar(dt: number) {
    if (!m || pausaActiva) return;
    const anterior = m.transcurrido;
    m.transcurrido = Math.min(m.duracion, anterior + dt);
    sonidos.gesto(m, anterior);
    if (m.transcurrido < m.duracion && !reducido.matches) return;
    const b = viaje.barca;
    const cobrar = m.tipo === 'cobrar';
    m = undefined;
    if (cobrar) {
      viaje.izar();
      sonidos.izar(viaje.barca.recogidos);
    } else viaje.avanzar(rumbo);
    const nueva = viaje.barca;
    if (!practica) guardar(nueva, cobrar ? b.recogidos : undefined);
    apuntar(orientar(nueva), cobrar ? t.recogido[b.recogidos] : '');
  }
  function hacer() {
    if (!disponible()) return;
    if (fin()) {
      cerrar();
      if (!practica) entregar();
      return;
    }
    const b = viaje.barca;
    const cerca = alcanza(b);
    teclas.clear();
    if (!cerca && ruta.fin === b) {
      consejo = ruta.freno ? t.freno[ruta.freno] : t.corregir;
      actualizar();
      return;
    }
    m = {
      tipo: cerca ? 'cobrar' : 'remar',
      transcurrido: 0,
      duracion: cerca ? 1.438 : 0.683 + 0.114 * distancia(b, ruta.fin),
    };
    consejo = '';
    if (reducido.matches) avanzar(m.duracion);
    actualizar();
  }
  function volverAtras(reiniciar: boolean) {
    if (!disponible() || fin() || (!reiniciar && !viaje.atras)) return;
    if (reiniciar) viaje.reiniciar();
    else viaje.deshacer();
    if (!practica) guardar(viaje.barca);
    apuntar(orientar(viaje.barca), reiniciar ? t.reinicio : t.devuelta);
  }
  function pedirPista() {
    if (!disponible() || fin() || alcanza(viaje.barca)) return;
    const d = pista(viaje.barca);
    apuntar(d ?? orientar(viaje.barca), d ? t.guia : t.corregir);
  }
  pausa.onclick = () => pausar(!pausaActiva);
  salir.onclick = cerrar;
  guia.onclick = pedirPista;
  accion.onclick = hacer;
  deshacer.onclick = () => volverAtras(false);
  reiniciar.onclick = () => volverAtras(true);
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      if (Object.hasOwn(ejes, k)) {
        e.preventDefault();
        if (!disponible() || fin() || alcanza(viaje.barca)) return;
        teclas.add(k);
        let x = 0,
          y = 0;
        for (const tecla of teclas) {
          x += ejes[tecla][0];
          y += ejes[tecla][1];
        }
        if (x || y) apuntar(modelo.direccion(Math.sign(x) * FUERZA, Math.sign(y) * FUERZA));
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) hacer();
      else if (k === 'KeyH') pedirPista();
      else if (k === 'KeyZ' || k === 'KeyR') volverAtras(k === 'KeyR');
      else if (k === 'KeyP') pausar(!pausaActiva);
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      teclas.delete(e.code);
    },
    opts,
  );
  function puntero(e: PointerEvent) {
    const b = viaje.barca,
      c = CESTOS[b.recogidos];
    const p = modelo.tocar(e.clientX, e.clientY, c);
    if (!p) return false;
    if (alcanza(b)) return p === c || distancia(c, p) < 0.878;
    const d = distancia(p, b);
    apuntando = d > 0.484;
    if (!apuntando) {
      apuntar(anterior);
      return false;
    }
    apuntar({ x: p.x - b.x, z: p.z - b.z });
    return true;
  }
  zona.onpointerdown = e => {
    if (!disponible() || fin() || e.button !== 0) return;
    e.preventDefault();
    dedo = e.pointerId;
    anterior = rumbo;
    zona.setPointerCapture(dedo);
    puntero(e);
  };
  zona.onpointermove = e => {
    if (e.pointerId === dedo) puntero(e);
  };
  zona.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    const valido = puntero(e);
    dedo = undefined;
    apuntando = false;
    actualizar();
    if (valido) hacer();
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  window.addEventListener(
    'resize',
    () => {
      soltar();
      medir = true;
    },
    opts,
  );
  window.addEventListener('blur', () => pausar(true), opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) pausar(true);
    },
    opts,
  );
  reducido.addEventListener(
    'change',
    () => {
      soltar();
      dibujar = true;
    },
    opts,
  );
  puerto.querySelector('canvas')?.addEventListener(
    'webglcontextrestored',
    () => {
      dibujar = mundo.sol.shadow.needsUpdate = true;
    },
    opts,
  );
  const observador =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          medir = true;
        });
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  actualizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      w = Math.max(w, 1);
      h = Math.max(h, 1);
      if (!medir && !dibujar && w === ancho && h === alto && (pausaActiva || (reducido.matches && !m))) return;
      avanzar(dt);
      if (medir || w !== ancho || h !== alto) {
        if (ancho && (w !== ancho || h !== alto)) soltar();
        medir = false;
        ancho = w;
        alto = h;
        ventana = ventanaDiorama(zona, w, h);
      }
      modelo.pintar(viaje.barca, ruta, m, pausaActiva ? 0 : dt, reducido.matches, w, h, ventana);
      indicar();
      renderer.render(mundo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
