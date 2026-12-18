import type * as T from 'three';
import { HORARIO as t } from '../../data/dialogos';
import { horaVisible, pasosEntre, Reloj, type Cuerda, type Lado } from '../../sistemas/Reloj';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { toqueDeBronce } from '../correo/campana';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaReloj } from './escena';
import './juego.css';

type Orden = 'accion' | 'pausa' | 'ayuda' | 'ritmo' | -1 | 1;
type Dedo = { id: number; x: number; y: number; ultima: number; paso: number; arrastra: boolean };

export function abrirReloj(
  puerto: HTMLElement, cuerda: Cuerda | undefined, entregado: boolean, guardar: (c: Cuerda | undefined) => void,
  sonido: (fin: boolean) => void, visitar: () => void, salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama reloj';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'pista-reloj');
  panel.innerHTML = `<header><div><small></small><h2></h2></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="maquina" aria-hidden="true"></div>
    <footer><p role="status" id="pista-reloj"></p>
      <div class="mandos">
        <button class="menos" aria-label="${t.atraso}" aria-keyshortcuts="ArrowLeft">${t.menos}</button>
        <button class="principal"></button>
        <button class="mas" aria-label="${t.adelanto}" aria-keyshortcuts="ArrowRight">${t.mas}</button>
        <button class="pausa" aria-keyshortcuts="P">${t.pausa}</button>
        <button class="aves">${t.ver}</button>
        <button class="repetir">${t.repetir}</button>
      </div>
      <small></small>
    </footer>`;
  const [ritmo, salir, menos, accion, mas, pausa, aves, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.maquina')!;
  const [progreso, guia] = panel.querySelectorAll('small');
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController(), opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaReloj();
  let practica = entregado, turnos = false;
  let j = new Reloj(entregado ? undefined : cuerda, reducido.matches);
  let dedo: Dedo | undefined, apagar: ReturnType<typeof toqueDeBronce>;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '', afinando = 0;

  function quieto() {
    return j.tranquilo || j.pausado || (j.mirar && !j.vuelta) || (!j.enHora && !afinando);
  }
  function soltar() {
    dedo = undefined;
    dibujar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    apagar?.();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { etapa, enHora, mirar, fin, pausado, tranquilo, aTiro, golpes, hora, paso, lado, vuelta } = j;
    const girando = enHora && !mirar && vuelta < 1;
    const clave = [etapa, paso, golpes, aTiro, girando, pausado, tranquilo, j.error, reducido.matches].join('/');
    if (clave === estado) return;
    estado = clave;
    const izquierda = lado === -1;
    const ayuda = Math.abs(hora.meta - paso) === 12 ? t.unaVuelta(paso < hora.meta)
      : paso === hora.salida ? t.ajuste(horaVisible(hora.meta)) : t.necesario(hora.meta - paso);
    const frase = pausado ? t.parar : mirar ? fin && practica ? t.practica : t.datos[etapa]
      : !enHora ? t.puesta(horaVisible(paso)) + ' ' + ayuda
      : girando ? t.giro : tranquilo ? t.cerca(izquierda) : j.error && !aTiro ? t.falla : t.vuelo(izquierda);
    if (pista.textContent !== frase) pista.textContent = frase;
    titulo.textContent = fin && !practica ? t.logrado : mirar ? t.titulo : enHora ? t.campanas : t.hora[etapa];
    progreso.textContent = enHora && !mirar ? t.repique(golpes, hora.golpes.length) : t.etapa(etapa);
    guia.textContent = mirar ? t.mirar : !enHora ? t.agujas : t.ayuda;
    ritmo.hidden = mirar || reducido.matches;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    menos.hidden = mas.hidden = enHora || pausado;
    aves.hidden = otra.hidden = !fin;
    pausa.hidden = pausado || mirar;
    accion.textContent = pausado ? t.seguir : fin ? t.volver : mirar ? t.siguiente
      : !enHora ? t.pista : aTiro ? t.acertar : tranquilo ? t.paso : t.tocar;
    accion.setAttribute('aria-keyshortcuts', enHora && !mirar ? 'Space' : 'E');
    panel.classList.toggle('final', fin);
    panel.classList.toggle('campanas', enHora);
    panel.classList.toggle('bien', aTiro && !pausado);
    panel.classList.toggle('corregir', !pausado && !mirar && !aTiro && j.error);
    medir = dibujar = true;
  }

  function registrar(antes: number, previos: number, campana?: Lado) {
    if (campana) {
      apagar?.();
      apagar = toqueDeBronce(salida?.(), campana < 0 ? 293.66 : 392, 1.49);
    }
    if (antes !== j.paso || previos !== j.golpes) {
      if (!practica) guardar(j.guardar());
      if (j.fin || (antes !== j.paso && j.enHora)) sonido(j.fin);
      afinando = 0.493;
    }
    sincronizar();
    dibujar = true;
  }

  function mandar(orden: Orden) {
    if (!abierto()) return;
    soltar();
    const antes = j.paso, previos = j.golpes;
    let golpe: Lado | undefined;
    if (orden === 'ritmo') {
      if (reducido.matches || j.mirar) return;
      turnos = !j.tranquilo;
      j.ritmo(turnos);
    } else if (orden === 'pausa') j.pausa();
    else if (j.pausado) j.pausa();
    else if (typeof orden === 'number') j.girar(orden);
    else if (j.fin) { cerrar(); return; }
    else if (j.mirar) {
      j = new Reloj(j.guardar(), j.tranquilo);
      sincronizar();
      accion.focus({ preventScroll: true });
      return;
    } else if (orden === 'ayuda' || !j.enHora) {
      golpe = j.ayudar();
      if (j.tranquilo && !reducido.matches) turnos = true;
    } else golpe = j.tocar();
    if (j.pausado) apagar?.();
    registrar(antes, previos, golpe);
    if (typeof orden === 'number' ? j.enHora : orden !== 'ritmo') accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  mas.onclick = () => mandar(1);
  menos.onclick = () => mandar(-1);
  ritmo.onclick = () => mandar('ritmo');
  pausa.onclick = () => mandar('pausa');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  aves.onclick = () => {
    if (!abierto() || !j.fin) return;
    cerrar();
    visitar();
  };
  otra.onclick = () => {
    if (!abierto() || !j.fin) return;
    practica = true;
    j = new Reloj(undefined, reducido.matches || turnos);
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) cerrar();
      return;
    }
    const orden = e.code === 'KeyA' || e.code === 'ArrowLeft' ? -1
      : e.code === 'KeyD' || e.code === 'ArrowRight' ? 1
      : e.code === 'KeyP' ? 'pausa' : e.code === 'KeyE' ? 'ayuda'
      : e.code === 'Space' && (e.target === accion || !(e.target instanceof window.HTMLButtonElement)) ? 'accion'
      : undefined;
    if (orden === undefined) return;
    e.preventDefault();
    if (e.repeat || typeof orden === 'number' && (j.enHora || j.pausado)) return;
    mandar(orden);
  }, opts);

  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo || j.pausado || j.mirar) return;
    e.preventDefault();
    if (j.enHora) { mandar('accion'); return; }
    const x = e.clientX, y = e.clientY, p = modelo.muesca(x,y);
    if (!p || p.r > 2.358) return;
    dedo = { id: e.pointerId, x, y, ultima: p.marca, paso: j.paso, arrastra: false };
    zona.setPointerCapture(e.pointerId);
  };
  function arrastrar(e: PointerEvent) {
    if (!dedo || dedo.id !== e.pointerId) return;
    const p = modelo.muesca(e.clientX, e.clientY);
    if (!p) return;
    // Acumular arcos cortos. Al cruzar las doce se gana o pierde una
    // hora sin invertir la dirección ni saltar sobre la muesca anterior.
    if (Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 7) dedo.arrastra = true;
    if (!dedo.arrastra) return;
    dedo.paso = j.limitar(dedo.paso + pasosEntre(dedo.ultima, p.marca));
    dedo.ultima = p.marca;
    dibujar = true;
  }
  zona.onpointermove = arrastrar;
  zona.onpointerup = e => {
    if (!abierto() || !dedo || dedo.id !== e.pointerId) return;
    arrastrar(e);
    const antes = j.paso;
    if (dedo.arrastra) j.girar(dedo.paso - antes);
    else j.girar(pasosEntre(antes % 12, Math.round(dedo.ultima)));
    soltar();
    registrar(antes, j.golpes);
    accion.focus({ preventScroll: true });
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) soltar();
  };
  function parar() {
    soltar();
    if (abierto() && !j.pausado && !j.mirar) mandar('pausa');
  }
  window.addEventListener('blur', parar, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  window.addEventListener('resize', () => { soltar(); medir = true; }, opts);
  reducido.addEventListener('change', () => {
    soltar();
    j.ritmo(reducido.matches || turnos);
    if (reducido.matches && document.activeElement === ritmo) accion.focus({ preventScroll: true });
    sincronizar();
  }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);

  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      w = Math.max(1, w);
      h = Math.max(1, h);
      if (!medir && !dibujar && ancho === w && alto === h && quieto()) return;
      if (!j.pausado) {
        afinando = Math.max(0, afinando - dt);
        j.avanzar(dt);
        sincronizar();
      }
      if (medir || ancho !== w || alto !== h) {
        if (ancho && (ancho !== w || alto !== h)) soltar();
        ancho = w;
        alto = h;
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      // Al cancelar un arrastre la última imagen debe corresponder al
      // paso guardado. En reposo no habrá más fotogramas de interpolación.
      modelo.pintar(j, dt, ancho, alto, ventana, quieto(), dedo?.paso);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
