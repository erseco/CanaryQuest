import type * as T from 'three';
import { COLECCION as t, CORREO } from '../../data/dialogos';
import { PASO, PIEZAS, Postal, type PiezaNaval, type VistaNaval } from '../../sistemas/Postal';
import { mostrarDiorama } from '../diorama';
import { visorNaval } from './visor';
import './juego.css';

export function abrirColeccion(
  puerto: HTMLElement, sellos: PiezaNaval[], guardar: (hechos: PiezaNaval[], fin: boolean) => void,
  sonido: (fin: boolean) => void, alTelegrafo: () => void, seleccion?: PiezaNaval,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama coleccion';
  panel.setAttribute('aria-labelledby', 'titulo-coleccion');
  panel.setAttribute('aria-describedby', 'pista-coleccion');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-coleccion"></h2></div>
    <button class="salir">${t.cerrar}</button></header>
    <div class="piezas" role="group" aria-label="${t.piezas}">
      ${PIEZAS.map(id => `<button data-pieza="${id}">${t.corta[id]}</button>`).join('')}
    </div>
    <div class="vitrina" aria-hidden="true"></div>
    <footer><p id="pista-coleccion" role="status"></p>
      <div class="mandos">
        <button class="izq" aria-keyshortcuts="ArrowLeft A" aria-label="${t.izquierda}">←</button>
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="der" aria-keyshortcuts="ArrowRight D" aria-label="${t.derecha}">→</button>
      </div>
      <button class="embarcar" hidden>${CORREO.jugar}</button>
      <small>${t.ayuda}</small>
    </footer>`;
  const salir = panel.querySelector<HTMLButtonElement>('.salir')!;
  const embarcar = panel.querySelector<HTMLButtonElement>('.embarcar')!;
  const piezas = panel.querySelectorAll<HTMLButtonElement>('.piezas button');
  const [izq, accion, der] = panel.querySelectorAll<HTMLButtonElement>('.mandos button');
  const zona = panel.querySelector<HTMLElement>('.vitrina')!;
  const cuenta = panel.querySelector('small')!, pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const j = new Postal(sellos, seleccion);
  const modelo = visorNaval();
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let dedo: { id: number; x: number; y: number; circular: boolean } | undefined;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '';

  function cerrar() {
    if (!abierto()) return;
    control.abort();
    dedo = undefined;
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { vista, encontrada, completa, alineada, girando } = j;
    const texto = vista === 'postal' || encontrada ? t.nota[vista] : alineada ? t.listo : t.busca[vista];
    const orden = vista === 'postal' ? t.salir : encontrada ? completa ? t.abrir : t.proxima
      : girando ? t.girando : alineada ? t.sellar : j.falta < 0 ? t.alinearIzq : t.alinearDer;
    const nuevo = vista + orden;
    if (nuevo === estado) return;
    estado = nuevo;
    if (titulo.textContent !== t.nombre[vista]) titulo.textContent = t.nombre[vista];
    if (pista.textContent !== texto) pista.textContent = texto;
    if (cuenta.textContent !== t.cuenta(j.sellos.length)) {
      cuenta.textContent = t.cuenta(j.sellos.length);
      piezas.forEach((boton, i) => {
        const id = PIEZAS[i], sello = j.sellos.includes(id);
        boton.textContent = (sello ? '✓ ' : '') + t.corta[id];
        boton.setAttribute('aria-label', t.corta[id] + (sello ? ' · ' + t.sellada : ''));
      });
    }
    piezas.forEach((boton, i) => boton.setAttribute('aria-pressed', String(vista === PIEZAS[i])));
    embarcar.hidden = vista !== 'telegrafo' || !encontrada;
    izq.hidden = der.hidden = vista === 'postal';
    panel.classList.toggle('postal', vista === 'postal');
    panel.classList.toggle('alineada', !encontrada && alineada && vista !== 'postal');
    accion.setAttribute('aria-disabled', String(!encontrada && girando));
    accion.textContent = orden;
    medir = dibujar = true;
  }
  function actuar(orden: number | 'accion' | VistaNaval) {
    if (!abierto()) return;
    dedo = undefined;
    if (typeof orden === 'number') j.girar(orden * PASO);
    else if (orden !== 'accion') j.elegir(orden);
    else if (j.vista === 'postal') return cerrar();
    else if (j.encontrada) j.elegir(j.siguiente);
    else if (j.sellar()) {
      guardar([...j.sellos], j.completa);
      sonido(j.completa);
    } else j.acercar();
    if (reducido.matches) j.avanzar(0, true);
    dibujar = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  piezas.forEach((boton, i) => { boton.onclick = () => actuar(PIEZAS[i]); });
  accion.onclick = () => actuar('accion');
  izq.onclick = () => actuar(-1);
  der.onclick = () => actuar(1);
  embarcar.onclick = () => {
    if (!abierto() || embarcar.hidden) return;
    cerrar();
    alTelegrafo();
  };
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      cerrar();
      return;
    }
    const orden = e.code === 'KeyA' || e.code === 'ArrowLeft' ? -1
      : e.code === 'KeyD' || e.code === 'ArrowRight' ? 1
      : e.code === 'KeyE' || (e.code === 'Space' && e.target === accion) ? 'accion' : undefined;
    if (orden === undefined) return;
    e.preventDefault();
    if (!e.repeat) actuar(orden);
  }, opts);

  const radio = () => Math.min(ventana.w, ventana.h);
  const distancia = (x: number, y: number) => Math.hypot(x - ventana.x, y - ventana.y);
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo || j.vista === 'postal') return;
    e.preventDefault();
    // Se puede empujar la caja por el borde o arrastrar por el centro.
    const circular = j.vista === 'brujula' && distancia(e.clientX, e.clientY) > radio() * 0.131;
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, circular };
    zona.setPointerCapture(e.pointerId);
  };
  function mover(e: PointerEvent) {
    if (!abierto() || !dedo || e.pointerId !== dedo.id) return;
    const x = e.clientX, y = e.clientY;
    if (x === dedo.x && y === dedo.y) return;
    if (dedo.circular && distancia(x, y) < radio() * 0.086) dedo.circular = false;
    const angulo = dedo.circular
      ? Math.atan2(dedo.y - ventana.y, dedo.x - ventana.x) - Math.atan2(y - ventana.y, x - ventana.x)
      : (x - dedo.x) * Math.PI * 1.86 / radio();
    j.arrastrar(angulo);
    dedo.x = x;
    dedo.y = y;
    dibujar = true;
    sincronizar();
  }
  zona.onpointermove = mover;
  zona.onpointerup = e => {
    if (!abierto() || dedo?.id !== e.pointerId) return;
    mover(e);
    dedo = undefined;
    if (j.alineada) j.girar(0);
    if (reducido.matches) j.avanzar(0, true);
    dibujar = true;
    sincronizar();
  };
  zona.onpointercancel = zona.onlostpointercapture = e => { if (dedo?.id === e.pointerId) dedo = undefined; };
  window.addEventListener('blur', () => { dedo = undefined; }, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) dedo = undefined; }, opts);
  window.addEventListener('resize', () => { dedo = undefined; medir = true; }, opts);
  reducido.addEventListener('change', () => { dibujar = true; }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto() || (!medir && !dibujar && !j.girando && ancho === w && alto === h)) return;
      j.avanzar(dt, reducido.matches);
      sincronizar();
      if (medir || ancho !== w || alto !== h) {
        if (w !== ancho || h !== alto) dedo = undefined;
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const libre = zona.getBoundingClientRect();
        ventana = libre.width && libre.height ? {
          x: libre.left + libre.width / 2, y: libre.top + libre.height / 2,
          w: libre.width, h: libre.height,
        } : { x: ancho / 2, y: alto * 0.46, w: ancho * 0.94, h: alto * 0.58 };
        medir = false;
      }
      dibujar = modelo.pintar(j, dt, ancho, alto, ventana, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
    },
  };
}
