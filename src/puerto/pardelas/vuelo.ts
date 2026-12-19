import type * as T from 'three';
import { PARDELAS as textos } from '../../data/dialogos';
import { VueloPardela } from '../../sistemas/Pardelas';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { ESCALAS, paseoAereo, type Golfo } from './vista';
import './vuelo.css';

export function abrirVuelo(
  puerto: HTMLElement,
  mundo: Golfo,
  inicio: number,
  caminar: (nombre: string) => void,
  sonido: (fin: boolean) => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama pardelas';
  panel.setAttribute('aria-label', textos.vuelo);
  panel.setAttribute('aria-describedby', 'pista-ala');
  panel.innerHTML = `<header>
    <div><small></small><h2 aria-live="polite"></h2></div>
    <button class="salir" aria-keyshortcuts="Escape">${textos.salir}</button>
  </header>
  <div class="mar" aria-hidden="true"></div>
  <footer>
    <p id="pista-ala"></p>
    <div class="costa">
      <button aria-label="${textos.anterior}" aria-keyshortcuts="ArrowLeft A">←</button>
      <input type="range" min="0" max="1000" step="1" value="0" aria-label="${textos.lugar}">
      <button aria-label="${textos.siguiente}" aria-keyshortcuts="ArrowRight D">→</button>
    </div>
    <div class="mandos">
      <button class="vuelo" aria-keyshortcuts="P"></button>
      <button class="ala" aria-keyshortcuts="E"></button>
      <button class="principal" aria-keyshortcuts="T">${textos.andar}</button>
    </div>
    <small>${textos.teclas}</small>
  </footer>`;
  const [salir, antes, despues, pausa, zoom, ir] = panel.querySelectorAll('button');
  const titulo = panel.querySelector('h2')!,
    rotulo = panel.querySelector('small')!,
    pista = panel.querySelector('p')!;
  const zona = panel.querySelector<HTMLElement>('.mar')!,
    linea = panel.querySelector('input')!;
  const control = new AbortController(),
    opts = { signal: control.signal };
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const j = new VueloPardela(
    ESCALAS.map(e => e.x),
    inicio,
    reducido.matches,
  );
  const modelo = paseoAereo(mundo);
  const abierto = () => panel.open && !control.signal.aborted;
  let medir = true,
    dibujar = true,
    ancho = 0,
    alto = 0,
    marca = '';
  let marco = { x: 0, y: 0, w: 0, h: 0 };
  let toque: { id: number; x: number; y: number; inicial: number; arrastre: boolean } | undefined;

  function cerrar() {
    if (!abierto()) return;
    control.abort();
    mundo.bando.soltar();
    mundo.volver(j.t);
    volver();
  }
  function presentar() {
    dibujar = true;
    const i = j.masProxima(),
      sitio = ESCALAS[i];
    const valor = String(Math.round(j.fraccion * 1000));
    if (linea.value !== valor) linea.value = valor;
    const cambio = [i, j.cerca, j.pausa, j.fin, j.sentido].join('/');
    if (cambio === marca) return;
    marca = cambio;
    medir = true;
    const estado = j.fin ? textos.meta : j.pausa ? textos.enPausa : textos.hacia(j.sentido);
    const cuenta = textos.contador(i + 1, ESCALAS.length);
    rotulo.textContent = `${cuenta} · ${estado}`;
    const nombre = sitio.nombre;
    if (titulo.textContent !== nombre) titulo.textContent = nombre;
    pista.textContent = j.cerca ? `${textos.nombre} · ${textos.detalle}` : textos.pista;
    linea.setAttribute('aria-valuetext', textos.posicion(i + 1, ESCALAS.length, sitio.nombre));
    ir.setAttribute('aria-label', textos.aqui(sitio.nombre));
    ir.title = textos.aqui(sitio.nombre);
    pausa.textContent = j.fin ? textos.volver : j.pausa ? textos.volar : textos.pausa;
    zoom.textContent = j.cerca ? textos.paisaje : textos.zoom;
    panel.classList.toggle('cerca', j.cerca);
    antes.setAttribute('aria-disabled', String(i === 0 && j.fraccion === 0));
    despues.setAttribute('aria-disabled', String(i === ESCALAS.length - 1 && j.fraccion === 1));
  }
  function detener() {
    if (!abierto()) return;
    toque = undefined;
    j.detener();
    presentar();
  }
  function cambiar() {
    if (!abierto()) return;
    toque = undefined;
    if (j.pausa) j.continuar();
    else j.detener();
    presentar();
  }
  function alternar() {
    if (!abierto()) return;
    j.cerca = !j.cerca;
    presentar();
  }
  function saltar(s: 1 | -1) {
    if (!abierto()) return;
    if ((s === -1 && j.fraccion === 0) || (s === 1 && j.fraccion === 1)) return;
    const previo = j.x;
    j.siguiente(s);
    if (previo !== j.x) sonido(false);
    presentar();
  }
  function irAPie() {
    if (!abierto()) return;
    const sitio = ESCALAS[j.masProxima()];
    cerrar();
    caminar(sitio.nombre);
  }
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  pausa.onclick = cambiar;
  zoom.onclick = alternar;
  ir.onclick = irAPie;
  antes.onclick = () => saltar(-1);
  despues.onclick = () => saltar(1);
  linea.onpointerdown = detener;
  linea.oninput = () => {
    if (!abierto()) return;
    j.buscar(linea.valueAsNumber / 1000);
    presentar();
  };
  // Arrastrar directamente el paisaje deja la vista fija. Un toque
  // corto permite tener a la pardela en primer plano incluso en móvil.
  zona.onpointerdown = e => {
    if (!abierto() || toque || e.button !== 0) return;
    e.preventDefault();
    toque = { id: e.pointerId, x: e.clientX, y: e.clientY, inicial: j.fraccion, arrastre: false };
    zona.setPointerCapture(e.pointerId);
  };
  zona.onpointermove = e => {
    if (!toque || e.pointerId !== toque.id) return;
    const dx = e.clientX - toque.x;
    if (!toque.arrastre && Math.abs(dx) < 7) return;
    toque.arrastre = true;
    j.buscar(toque.inicial - dx / Math.max(1, marco.w * 0.79));
    presentar();
  };
  zona.onpointerup = e => {
    if (!toque || e.pointerId !== toque.id) return;
    if (!toque.arrastre && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 9) alternar();
    toque = undefined;
  };
  zona.onlostpointercapture = zona.onpointercancel = e => {
    if (toque?.id === e.pointerId) toque = undefined;
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      if ((k === 'ArrowLeft' || k === 'ArrowRight') && e.target === linea) return;
      if (k === 'KeyA' || k === 'ArrowLeft') saltar(-1);
      else if (k === 'KeyD' || k === 'ArrowRight') saltar(1);
      else if (k === 'Home' || k === 'End') {
        j.elegir(k === 'Home' ? 0 : ESCALAS.length - 1);
        presentar();
      } else if (e.repeat) return;
      else if (k === 'KeyP' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) cambiar();
      else if (k === 'KeyE') alternar();
      else if (k === 'KeyT') irAPie();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'resize',
    () => {
      toque = undefined;
      medir = true;
    },
    opts,
  );
  window.addEventListener('blur', detener, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) detener();
    },
    opts,
  );
  reducido.addEventListener('change', detener, opts);
  puerto.querySelector('canvas')?.addEventListener(
    'webglcontextrestored',
    () => {
      dibujar = true;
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
  presentar();
  const volver = mostrarDiorama(puerto, panel, pausa);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      w = Math.max(w, 1);
      h = Math.max(h, 1);
      if (!medir && !dibujar && w === ancho && h === alto && j.pausa) return;
      if (!j.pausa) {
        j.avanzar(dt);
        if (j.fin) sonido(false);
        presentar();
      }
      if (medir || w !== ancho || h !== alto) {
        medir = false;
        ancho = w;
        alto = h;
        marco = ventanaDiorama(zona, w, h);
      }
      modelo.pintar(j, dt, ancho, alto, marco, reducido.matches);
      renderer.render(mundo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
