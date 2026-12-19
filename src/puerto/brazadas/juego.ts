import type * as T from 'three';
import { BRAZADAS as t } from '../../data/dialogos';
import { Remolque } from '../../sistemas/Remolque';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { toqueDeBronce } from '../correo/campana';
import { escenaBrazadas, type Charcos } from './escena';
import { salpicadura } from './salpicadura';
import './juego.css';

const ejes: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
};

export function abrirBrazadas(
  puerto: HTMLElement,
  mundo: Charcos,
  n: number | undefined,
  completo: boolean,
  guardar: (avance: number, fin: boolean) => void,
  sonido: (fin: boolean) => void,
  irHotel: () => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama a-remolque';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'pista-remolque');
  panel.innerHTML = `<header>
   <div><small></small><h2></h2></div>
   <div><button class="ritmo"></button>
    <button class="pausa" aria-keyshortcuts="P"></button>
    <button class="salir">${t.salir}</button></div></header>
   <div class="piscina" aria-hidden="true"></div>
   <footer><p role="status" id="pista-remolque"></p><div class="mandos">
      <button class="guia" aria-keyshortcuts="H"></button>
      <button class="principal" aria-keyshortcuts="E"></button>
      <button class="repetir" hidden>${t.repetir}</button>
      <button class="hotel" hidden>${t.alHotel}</button>
    </div><small>${t.ayuda}</small></footer>`;
  const [ritmo, pausa, salir, guia, accion, repetir, hotel] = panel.querySelectorAll('button');
  const [sitio, atajos] = panel.querySelectorAll('small');
  const titulo = panel.querySelector('h2')!,
    texto = panel.querySelector('p')!;
  const zona = panel.querySelector<HTMLElement>('.piscina')!;
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaBrazadas(mundo),
    agua = salpicadura(salida);
  const teclas = new Set<string>();
  const abierto = () => panel.open && !control.signal.aborted;
  let j = new Remolque(completo ? 0 : n, reducido.matches);
  let practica = completo,
    turnos = false,
    marca = j.marca;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let dedo: number | undefined;
  let campana: (() => void) | undefined;
  let estado = '';
  function soltar() {
    dedo = undefined;
    teclas.clear();
    j.soltar();
    dibujar = true;
  }
  function callar() {
    campana?.();
    campana = undefined;
    agua.parar();
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    callar();
    control.abort();
    modelo.cerrar();
    volver();
  }
  function mensaje() {
    if (j.atracado) return t.meta[j.tramo];
    if (j.pausado) return t.parado;
    if (j.ayudando) return t.guiada;
    if (!j.remolcando) return j.turnos ? t.turno : t.instrucciones[j.tramo];
    if (!j.turnos && j.tiron > 0.016) return t.tirando;
    if (j.alcanzable) return t.atrapado;
    return j.aro > 0 ? t.giro : t.remolque;
  }
  function sincronizar() {
    const avance = j.marca;
    if (avance !== marca) {
      marca = avance;
      if (!practica) guardar(avance, j.fin);
      campana?.();
      campana = toqueDeBronce(salida?.(), j.atracado ? 784 : j.aro > 0 ? 659 : 493, j.atracado ? 0.85 : 0.43);
      if (!campana || j.fin) sonido(j.fin);
      if (j.atracado) soltar();
      if (j.fin) practica = true;
    }
    const aviso = mensaje();
    const cambio = [j.tramo, j.aro, j.turnos, j.pausado, reducido.matches, aviso].join('/');
    if (cambio === estado) return;
    estado = cambio;
    const cruzando = j.remolcando && !j.atracado;
    const foco = document.activeElement;
    sitio.textContent = t.parte(j.tramo + 1);
    titulo.textContent = cruzando ? t.cuenta(j.aro + 1, j.piscina.aros.length) : t.barcos[j.tramo];
    texto.textContent = aviso;
    ritmo.hidden = reducido.matches || j.pausado || j.atracado;
    ritmo.textContent = j.turnos ? t.normal : t.calma;
    pausa.hidden = j.atracado || j.pausado;
    pausa.textContent = t.pausa;
    guia.hidden = j.pausado || !cruzando;
    guia.textContent = j.turnos ? t.paso : t.guiar;
    accion.textContent = j.pausado
      ? t.seguir
      : j.fin
        ? t.volver
        : j.atracado
          ? t.otra
          : cruzando
            ? t.tirar
            : j.turnos
              ? t.paso
              : t.guiar;
    accion.setAttribute('aria-label', !j.remolcando && j.turnos && !j.pausado ? t.aclarar : accion.textContent);
    repetir.hidden = hotel.hidden = !j.fin;
    atajos.hidden = j.atracado || j.pausado;
    panel.classList.toggle('atracado', j.atracado);
    panel.classList.toggle('parado', j.pausado);
    if (foco instanceof HTMLButtonElement && panel.contains(foco) && foco.hidden) accion.focus({ preventScroll: true });
    medir = dibujar = true;
  }
  function parar(valor: boolean) {
    if (!abierto() || j.atracado) return;
    soltar();
    callar();
    j.parar(valor);
    sincronizar();
  }
  function cambiar() {
    soltar();
    callar();
    j.ritmo(turnos || reducido.matches);
    sincronizar();
  }
  function ayudar() {
    if (!abierto() || !j.activo) return;
    soltar();
    j.guiar();
    sincronizar();
  }
  function hacer() {
    if (!abierto()) return;
    if (j.pausado) {
      parar(false);
      return;
    }
    if (j.fin) {
      cerrar();
      return;
    }
    if (j.atracado) {
      soltar();
      j.siguiente();
    } else if (j.remolcando) j.tirar();
    else {
      ayudar();
      return;
    }
    sincronizar();
    dibujar = true;
  }

  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  guia.onclick = ayudar;
  accion.onclick = hacer;
  hotel.onclick = () => {
    if (!abierto() || !j.fin) return;
    cerrar();
    irHotel();
  };
  repetir.onclick = () => {
    if (!abierto() || !j.fin) return;
    callar();
    j = new Remolque(0, j.turnos);
    marca = 0;
    sincronizar();
  };
  ritmo.onclick = () => {
    turnos = !j.turnos;
    cambiar();
  };
  pausa.onclick = () => parar(true);
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code,
        dir = ejes[k];
      if (dir) {
        e.preventDefault();
        if (!j.activo || e.repeat) return;
        if (j.turnos) {
          j.paso(...modelo.direccion(...dir));
          dibujar = true;
          sincronizar();
        } else {
          j.soltar();
          teclas.add(k);
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) hacer();
      else if (k === 'KeyH') ayudar();
      else if (k === 'KeyP') parar(!j.pausado);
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
  function apuntar(e: PointerEvent) {
    const q = modelo.tocar(e.clientX, e.clientY, j.objetivo);
    if (!q) return;
    j.nadar(q);
    dibujar = true;
    sincronizar();
  }
  zona.onpointerdown = e => {
    if (dedo !== undefined || !j.activo || e.button !== 0) return;
    e.preventDefault();
    dedo = e.pointerId;
    zona.setPointerCapture(dedo);
    if (!j.turnos) apuntar(e);
  };
  zona.onpointermove = e => {
    if (e.pointerId === dedo && j.activo && !j.turnos) apuntar(e);
  };
  zona.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
    if (j.activo && j.turnos) apuntar(e);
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
  window.addEventListener('blur', () => parar(true), opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar(true);
    },
    opts,
  );
  reducido.addEventListener('change', cambiar, opts);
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
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      w = Math.max(w, 1);
      h = Math.max(h, 1);
      if (!medir && !dibujar && w === ancho && h === alto && (j.turnos || j.pausado)) return;
      if (j.activo && !j.turnos) {
        let x = 0,
          y = 0;
        for (const k of teclas) {
          x += ejes[k][0];
          y += ejes[k][1];
        }
        j.avanzar(dt, ...modelo.direccion(Math.sign(x), Math.sign(y)));
        agua.brazada(j.brazada, j.empuje);
        sincronizar();
      }
      if (medir || w !== ancho || h !== alto) {
        if (ancho && (w !== ancho || h !== alto)) soltar();
        medir = false;
        ancho = w;
        alto = h;
        ventana = ventanaDiorama(zona, w, h);
      }
      modelo.pintar(j, dt, ancho, alto, ventana);
      renderer.render(mundo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
