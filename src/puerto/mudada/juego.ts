import type * as T from 'three';
import { MUDADA as t } from '../../data/dialogos';
import { Camion, type Lado } from '../../sistemas/Camion';
import { mostrarDiorama } from '../diorama';
import { sonarSilbo, type SalidaSilbo } from '../vozSilbo';
import { escenaCamion } from './escena';
import './juego.css';

function indicacion(j: Camion, practica: boolean) {
  const { paso, estado, tranquilo, carga } = j;
  if (estado === 'fin') return [practica ? t.regreso : t.premio, tranquilo ? '' : t.resultado(j.paradas)].join(' ').trim();
  if (estado === 'carga') return t.recuerdos[carga - 1];
  if (estado === 'parado' || estado === 'frenando') return t.pausa;
  if (estado === 'listo' && tranquilo) return t.lento;
  if (estado === 'listo' && !carga) return t.inicio;
  if (paso.tipo === 'cesto') return t.bultos[carga];
  if (paso.tipo === 'piedra') return t.sortear(paso.lado);
  if (paso.tipo === 'cruce') return j.cedido || j.apartando ? t.sitio : t.cruce;
  return t.meta;
}

export function abrirCamion(
  puerto: HTMLElement, n: number, completada: boolean,
  guardar: (n: number, fin: boolean) => void, sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama camion';
  panel.setAttribute('aria-labelledby', 'titulo-camion');
  panel.setAttribute('aria-describedby', 'pista-camion');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-camion"></h2></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="pista" aria-hidden="true"></div>
    <footer><p id="pista-camion" role="status"></p>
      <div class="mandos">
        <button class="izq" aria-keyshortcuts="ArrowLeft A" aria-label="${t.izq}">←</button>
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="der" aria-keyshortcuts="ArrowRight D" aria-label="${t.der}">→</button>
        <button class="freno" aria-keyshortcuts="ArrowDown S">${t.frenar}</button>
        <button class="repetir" hidden>${t.practica}</button>
      </div>
      <small>${t.ayuda}</small>
    </footer>`;
  const [ritmo, salir, izq, accion, der, freno, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.pista')!;
  const cuenta = panel.querySelector('small')!, pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const modelo = escenaCamion();
  let j = new Camion(completada ? 0 : n, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let practica = completada;
  let dedo: { id: number; x: number; y: number } | undefined;
  let voz: ReturnType<typeof sonarSilbo>;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '';

  function cerrar() {
    if (!abierto()) return;
    control.abort();
    dedo = undefined;
    voz?.parar();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { carga, indice, paso, tranquilo, espera, palanca } = j;
    const nuevo = [j.estado, carga, indice, palanca, tranquilo, espera, j.apartando].join('/');
    if (nuevo === estado) return;
    estado = nuevo;
    const fin = j.estado === 'fin', andando = j.estado === 'marcha';
    titulo.textContent = fin ? t.fin : t.nombre;
    cuenta.textContent = t.cuenta(carga);
    pista.textContent = indicacion(j, practica);
    ritmo.hidden = fin;
    ritmo.title = tranquilo ? t.ritmo : t.calma;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    izq.hidden = der.hidden = freno.hidden = fin;
    otra.hidden = !fin;
    izq.setAttribute('aria-pressed', String(palanca === -1));
    der.setAttribute('aria-pressed', String(palanca === 1));
    freno.textContent = andando ? t.frenar : t.seguir;
    freno.disabled = !andando && j.estado !== 'frenando' && j.estado !== 'parado';
    const ejecutando = j.estado === 'espera' && !espera;
    accion.setAttribute('aria-disabled', String(ejecutando));
    accion.textContent = fin ? t.volver : ejecutando ? t.avanzando : espera && paso.lado ? paso.lado < 0 ? t.izq : t.der
      : andando || j.estado === 'espera' ? t.bocina : j.estado === 'carga' ? t.seguir : t.mando;
    panel.classList.toggle('corregir', espera && !tranquilo);
    medir = dibujar = true;
  }

  function mandar(orden: Lado | 'frenar' | 'accion' | 'empujar' | 'bocina') {
    if (!abierto()) return;
    dedo = undefined;
    if (j.estado === 'fin') {
      if (orden === 'accion') cerrar();
      return;
    }
    if (orden === 'accion' && j.estado === 'espera' && !j.espera) return;
    const antes = j.silbido;
    if (typeof orden === 'number') j.girar(orden);
    else if (orden === 'bocina') { j.empujar(); j.bocina(); }
    else j[orden]();
    if (j.silbido > antes) {
      voz?.parar();
      voz = sonarSilbo([1, 0, 1], salida?.(), 0.116);
    }
    sincronizar();
    dibujar = true;
    accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  izq.onclick = () => mandar(-1);
  der.onclick = () => mandar(1);
  freno.onclick = () => mandar('frenar');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  ritmo.onclick = () => {
    if (!abierto()) return;
    dedo = undefined;
    j.tranquilo = !j.tranquilo;
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  otra.onclick = () => {
    if (!abierto() || j.estado !== 'fin') return;
    j = new Camion(0, j.tranquilo);
    practica = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    const codigo = e.code;
    if (codigo === 'Escape') {
      e.preventDefault();
      cerrar();
      return;
    }
    const orden = codigo === 'KeyA' || codigo === 'ArrowLeft' ? -1
      : codigo === 'KeyD' || codigo === 'ArrowRight' ? 1
      : codigo === 'KeyW' || codigo === 'ArrowUp' ? 'empujar'
      : codigo === 'KeyS' || codigo === 'ArrowDown' ? 'frenar'
      : codigo === 'KeyE' || (codigo === 'Space' && e.target === accion) ? 'accion' : undefined;
    if (orden === undefined) return;
    e.preventDefault();
    if (!e.repeat) mandar(orden);
  }, opts);
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo || j.estado === 'fin') return;
    e.preventDefault();
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY };
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointerup = e => {
    if (!abierto() || dedo?.id !== e.pointerId) return;
    const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y;
    dedo = undefined;
    if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) return mandar(dx > 0 ? 1 : -1);
    if (Math.abs(dy) > 32) return mandar(dy > 0 ? 'frenar' : 'empujar');
    if (Math.abs(e.clientX - ventana.x) > ventana.w / 2 || Math.abs(e.clientY - ventana.y) > ventana.h / 2) return;
    const lado = modelo.tocar(j, e.clientX, e.clientY, ancho, alto);
    mandar(lado || 'bocina');
  };
  zona.onpointercancel = zona.onlostpointercapture = e => { if (dedo?.id === e.pointerId) dedo = undefined; };
  function pausa() {
    dedo = undefined;
    voz?.parar();
    j.pausar();
    sincronizar();
  }
  window.addEventListener('blur', pausa, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); }, opts);
  window.addEventListener('resize', () => { dedo = undefined; medir = true; }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const antes = j.estado;
      if (!medir && !dibujar && ancho === w && alto === h && j.tranquilo && !j.apartando && !j.silbido
        && !j.giro && j.palanca === j.lateral && antes !== 'marcha' && antes !== 'frenando') return;
      j.avanzar(dt);
      if (antes !== j.estado && (j.estado === 'carga' || j.estado === 'fin')) {
        dedo = undefined;
        const fin = j.estado === 'fin';
        if (!practica) guardar(j.carga, fin);
        sonido(fin);
        if (fin) accion.focus({ preventScroll: true });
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
        } : { x: ancho / 2, y: alto * 0.451, w: ancho * 0.93, h: alto * 0.626 };
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
