import type * as T from 'three';
import { CORREO as t } from '../../data/dialogos';
import { Correo, VUELTAS } from '../../sistemas/Correo';
import { mostrarDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { campanada } from './campana';
import { escenaCorreo } from './escena';
import './juego.css';

function indicacion(j: Correo, practica: boolean) {
  if (j.pausado) return t.pausa;
  if (j.fase === 'fin') return practica ? t.practica : t.premio;
  if (j.fase === 'encuentro') return t.cerca;
  if (j.fase === 'ancla') return t.listoAncla;
  if (!j.pidiendo) return t.rumbo[j.cumplidas];
  if (j.coincide) return t.listo;
  if (j.fase === 'marcha') return t.aviso;
  if (!j.cumplidas) return t.piloto;
  return j.tranquilo ? t.turnos : t.tarde;
}

export function abrirCorreo(
  puerto: HTMLElement, cumplidas: number, entregada: boolean,
  guardar: (n: number, fin: boolean) => void, sonido: (fin: boolean) => void,
  alPescante: () => void, salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama correo';
  panel.setAttribute('aria-labelledby', 'titulo-correo');
  panel.setAttribute('aria-describedby', 'pista-correo');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-correo"></h2></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.cerrar}</button></div></header>
    <div class="cubierta" aria-hidden="true"></div>
    <footer>
      <div class="orden" aria-live="polite">
        <span>${t.puente}<b></b></span><span>${t.palanca}<b></b></span>
      </div>
      <p role="status" id="pista-correo"></p>
      <div class="mandos">
        <button class="izq" aria-keyshortcuts="ArrowLeft A" aria-label="${t.menos}">←</button>
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="der" aria-keyshortcuts="ArrowRight D" aria-label="${t.mas}">→</button>
        <button class="pausa" aria-keyshortcuts="P"></button>
        <button class="muelle" hidden>${t.alPescante}</button>
        <button class="repetir" hidden>${t.repetir}</button>
      </div>
      <small>${t.ayuda}</small>
    </footer>`;
  const [ritmo, salir, izq, accion, der, pausa, muelle, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.cubierta')!;
  const orden = panel.querySelector<HTMLElement>('.orden')!;
  const [puente, maquinas] = orden.querySelectorAll('b');
  const cuenta = panel.querySelector('small')!, pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const modelo = escenaCorreo();
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let j = new Correo(entregada ? 0 : cumplidas, reducido.matches);
  let turnos = false;
  let practica = entregada;
  let desdeInicio = entregada || !cumplidas;
  let apagar: ReturnType<typeof campanada>, dedo: number | undefined;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '';

  function cerrar() {
    if (!abierto()) return;
    control.abort();
    dedo = undefined;
    apagar?.();
    volver();
    modelo.destruir();
  }

  function campana(respuesta: boolean) {
    apagar?.();
    apagar = campanada(salida?.(), respuesta);
  }

  function sincronizar() {
    const { fase, cumplidas, pausado, palanca, tranquilo, vueltas, pidiendo } = j;
    const nuevo = [fase, cumplidas, pausado, palanca, tranquilo, vueltas, pidiendo, j.indice].join('/');
    if (nuevo === estado) return;
    estado = nuevo;
    const fin = fase === 'fin', ancla = fase === 'ancla', espera = fase === 'encuentro';
    titulo.textContent = fin ? t.llegada : ancla ? t.ancla : espera ? t.espera : t.titulo;
    cuenta.textContent = ancla ? t.proa(Math.min(VUELTAS, vueltas + 1))
      : fin && desdeInicio && !tranquilo && !reducido.matches ? t.marca(j.seguidas) : t.fuente(cumplidas);
    orden.hidden = ancla || fin || espera;
    puente.textContent = t.ordenes[3 + j.orden];
    maquinas.textContent = t.ordenes[3 + palanca];
    const texto = indicacion(j, practica);
    if (pista.textContent !== texto) pista.textContent = texto;
    pausa.hidden = fin;
    ritmo.hidden = fin || reducido.matches;
    ritmo.disabled = reducido.matches;
    ritmo.title = tranquilo ? t.normal : t.calma;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    izq.hidden = der.hidden = orden.hidden;
    izq.disabled = !pidiendo || pausado || palanca <= -3;
    der.disabled = !pidiendo || pausado || palanca >= 3;
    muelle.hidden = otra.hidden = !fin;
    pausa.textContent = pausado ? t.seguir : t.parar;
    panel.classList.toggle('alineado', pidiendo && j.coincide);
    panel.classList.toggle('final', fin);
    accion.setAttribute('aria-disabled', String(!fin && !pausado && !pidiendo && (!ancla || vueltas >= VUELTAS)));
    accion.textContent = fin ? t.volver : pausado ? t.seguir : ancla && vueltas < VUELTAS ? t.largar
      : ancla || espera ? t.alAgua : !pidiendo ? t.enCurso : j.coincide ? t.responder
      : j.diferencias > 0 ? t.derecha : t.izquierda;
    medir = dibujar = true;
  }

  function mandar(orden: 'accion' | 'pausa' | 'ritmo' | -1 | 1) {
    if (!abierto()) return;
    dedo = undefined;
    if (j.fase === 'fin') {
      if (orden === 'accion') cerrar();
      return;
    }
    const respuesta = j.pidiendo && j.coincide && !j.pausado && orden === 'accion';
    if (orden === 'pausa') j.pausa();
    else if (orden === 'ritmo') {
      if (reducido.matches) return;
      j.tranquilo = turnos = !turnos;
    } else if (typeof orden === 'number') j.girar(orden);
    else j.accion();
    if (j.pausado) apagar?.();
    if (respuesta) campana(true);
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  izq.onclick = () => mandar(-1);
  der.onclick = () => mandar(1);
  pausa.onclick = () => mandar('pausa');
  ritmo.onclick = () => mandar('ritmo');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  muelle.onclick = () => {
    if (!abierto() || j.fase !== 'fin') return;
    cerrar();
    alPescante();
  };
  otra.onclick = () => {
    if (!abierto() || j.fase !== 'fin') return;
    j = new Correo(0, j.tranquilo);
    practica = desdeInicio = true;
    sincronizar();
    campana(false);
    accion.focus({ preventScroll: true });
  };
  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      cerrar();
      return;
    }
    const orden = e.code === 'KeyA' || e.code === 'ArrowLeft' ? -1
      : e.code === 'KeyD' || e.code === 'ArrowRight' ? 1
      : e.code === 'KeyP' ? 'pausa'
      : e.code === 'KeyE' || (e.code === 'Space' && e.target === accion) ? 'accion' : undefined;
    if (orden === undefined) return;
    e.preventDefault();
    if (!e.repeat) mandar(orden);
  }, opts);
  function mover(e: PointerEvent) {
    if (!abierto() || dedo !== e.pointerId || j.pausado) return;
    const muesca = modelo.tocar(e.clientX, e.clientY);
    if (typeof muesca === 'number') {
      j.seleccionar(muesca);
      sincronizar();
    } else if (muesca === 'ancla' && e.type === 'pointerup') mandar('accion');
  }
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo !== undefined || j.pausado) return;
    if (!j.pidiendo && j.fase !== 'ancla') return;
    e.preventDefault();
    dedo = e.pointerId;
    zona.setPointerCapture(e.pointerId);
    mover(e);
  };
  zona.onpointermove = mover;
  zona.onpointerup = e => {
    mover(e);
    if (dedo === e.pointerId) dedo = undefined;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => { if (dedo === e.pointerId) dedo = undefined; };
  function parar() {
    dedo = undefined;
    apagar?.();
    if (!j.pausado && j.fase !== 'fin') {
      j.pausa();
      sincronizar();
    }
  }
  window.addEventListener('blur', parar, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  window.addEventListener('resize', () => { dedo = undefined; medir = true; }, opts);
  reducido.addEventListener('change', () => {
    dedo = undefined;
    j.tranquilo = reducido.matches || turnos;
    if (reducido.matches && document.activeElement === ritmo) accion.focus({ preventScroll: true });
    estado = '';
    sincronizar();
  }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  if (j.pidiendo) campana(false);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!medir && !dibujar && ancho === w && alto === h && (j.pausado ||
        (reducido.matches && (j.fase === 'orden' || j.fase === 'fin' || (j.fase === 'ancla' && j.cadena === j.vueltas))))) return;
      const antes = j.fase, n = j.cumplidas, indice = j.indice;
      j.avanzar(dt, reducido.matches);
      const fin = antes !== 'fin' && j.fase === 'fin';
      if (n !== j.cumplidas || fin) {
        if (!practica) guardar(j.cumplidas, fin);
        if (fin) {
          sonido(true);
          accion.focus({ preventScroll: true });
        }
      }
      if (j.indice !== indice && j.pidiendo) {
        dedo = undefined;
        campana(false);
      }
      sincronizar();
      if (medir || ancho !== w || alto !== h) {
        if (w !== ancho || h !== alto) dedo = undefined;
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const libre = zona.getBoundingClientRect();
        ventana = libre.width && libre.height ? {
          x: libre.left + libre.width / 2, y: libre.top + libre.height / 2,
          w: libre.width, h: libre.height,
        } : { x: ancho / 2, y: alto * 0.437, w: ancho * 0.94, h: alto * 0.566 };
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
