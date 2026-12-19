import type { WebGLRenderer } from 'three';
import { CANTERIA as texto } from '../../data/dialogos';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { alAire, ANCHO, RADIO } from './cinta';
import { ZANCADA } from './paso';
import { escenaTalla } from './talla';
import './visor.css';

const { sin, cos, atan2, PI } = Math;

export function abrirTalla(puerto: HTMLElement, libro: HTMLDialogElement, boton: HTMLButtonElement) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama talla';
  panel.setAttribute('aria-labelledby', 'nombre-talla');
  panel.setAttribute('aria-describedby', 'pista-talla');
  panel.innerHTML = `<header><div><small>${texto.talla}</small>
      <h2 id="nombre-talla">${texto.recuerdo}</h2></div><button>${texto.volver}</button></header>
    <div class="tallado" aria-hidden="true"></div>
    <footer><p id="pista-talla" role="status"></p><div class="mandos">
      <button aria-label="${texto.vistaMenos}" aria-keyshortcuts="ArrowLeft">${texto.menos}</button>
      <button class="principal" aria-keyshortcuts="Space"></button>
      <button aria-keyshortcuts="E">${texto.avanzar}</button>
      <button aria-label="${texto.vistaMas}" aria-keyshortcuts="ArrowRight">${texto.mas}</button>
    </div><small>${texto.desliza}</small></footer>`;

  const [guardar, izquierda, correr, paso, derecha] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.tallado')!;
  const pista = panel.querySelector('p')!;
  const modelo = escenaTalla();
  const control = new AbortController(), opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const abierto = () => panel.open && !control.signal.aborted;
  let andando = !reducido.matches, explicar = false;
  let d = 0.18, t = 0, giro = 0.54, sucio = true, medir = true;
  let ancho = 0, alto = 0, cuadro = { x: 0, y: 0, w: 1, h: 1 };
  let dedo: { id: number; x: number; a?: number; gira: boolean } | undefined;

  function cerrar() {
    if (control.signal.aborted) return;
    control.abort();
    libro.classList.remove('cubierto');
    volver();
    modelo.destruir();
    if (libro.open && boton.isConnected) boton.focus({ preventScroll: true });
  }
  function leyenda() {
    const pie = alAire(d, modelo.fase);
    const frase = andando ? texto.rodar : !explicar ? texto.manivela : pie
      ? texto.pata(pie.derecha, pie.ambas, pie.delantera) : texto.reposo;
    if (pista.textContent !== frase) {
      pista.textContent = frase;
      medir = true;
    }
    const nombre = andando ? texto.quieto : texto.caminar;
    if (correr.textContent !== nombre) correr.textContent = nombre;
    sucio = true;
  }
  function rodar(distancia: number) {
    d = (d + distancia) % (4 * ZANCADA);
    if (d < 0) d += 4 * ZANCADA;
  }
  function parar() {
    dedo = undefined;
    andando = false;
    leyenda();
  }
  function actuar(n: number) {
    if (!abierto()) return;
    dedo = undefined;
    if (n === 0) {
      andando = !andando;
      explicar = false;
    } else if (n === 2) {
      andando = false;
      explicar = true;
      rodar(ANCHO);
    } else giro += n * PI / 8;
    leyenda();
  }

  guardar.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  panel.onclose = cerrar;
  izquierda.onclick = () => actuar(-1);
  derecha.onclick = () => actuar(1);
  correr.onclick = () => actuar(0);
  paso.onclick = () => actuar(2);
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !abierto()) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) cerrar();
      return;
    }
    const n = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1
      : e.code === 'KeyE' ? 2 : e.code === 'Space' && (e.target === correr
        || !(e.target instanceof window.HTMLButtonElement)) ? 0 : undefined;
    if (n === undefined) return;
    e.preventDefault();
    if (n || !e.repeat) actuar(n);
  }, opts);
  zona.onpointerdown = e => {
    if (!abierto() || dedo || e.button !== 0 || !e.isPrimary || medir) return;
    e.preventDefault();
    const a = modelo.rueda(e.clientX, e.clientY, true);
    if (a !== undefined) andando = false;
    dedo = { id: e.pointerId, x: e.clientX, a, gira: false };
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointermove = e => {
    if (!dedo || dedo.id !== e.pointerId) return;
    if (dedo.a === undefined) {
      giro -= PI * (e.clientX - dedo.x) / Math.min(cuadro.w * 0.77, 369);
      dedo.x = e.clientX;
      sucio = true;
      return;
    }
    const a = modelo.rueda(e.clientX, e.clientY);
    if (a === undefined) return;
    const salto = a - dedo.a;
    const delta = atan2(sin(salto), cos(salto));
    if (!dedo.gira && Math.abs(delta) < 0.112) return;
    dedo.a = a;
    dedo.gira = true;
    rodar(delta * RADIO);
    sucio = true;
  };
  zona.onpointerup = e => {
    if (dedo?.id !== e.pointerId) return;
    if (dedo.a !== undefined) {
      if (!dedo.gira) rodar(ANCHO);
      explicar = true;
      leyenda();
    }
    dedo = undefined;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) { dedo = undefined; leyenda(); }
  };
  window.addEventListener('blur', parar, opts);
  window.addEventListener('resize', () => { dedo = undefined; medir = true; leyenda(); }, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  reducido.addEventListener('change', parar, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { sucio = true; }, opts);
  leyenda();
  const volver = mostrarDiorama(puerto, panel, correr);
  libro.classList.add('cubierto');
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        cuadro = ventanaDiorama(zona, ancho, alto);
        medir = false;
        sucio = true;
      }
      if (!andando && !sucio) return;
      if (andando) { t += dt; rodar(dt * 0.83); }
      modelo.pintar(d, t, giro, ancho, alto, cuadro, !andando);
      renderer.render(modelo.escena, modelo.camara);
      sucio = false;
    },
  };
}
