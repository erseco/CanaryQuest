import type * as T from 'three';
import { FOTOSUB as t } from '../data/dialogos';
import { ALTO_FOTO, Fotosub, LENTE, LENTES, type Foto } from '../sistemas/Fotosub';
import { escenaFotosub } from './fondoFotosub';
import { mostrarDiorama } from './diorama';
import './fotosub.css';

export function abrirFotosub(
  puerto: HTMLElement, fotos: Foto[],
  guardar: (fotos: Foto[], fin: boolean) => void, sonido: (fin: boolean) => void, inicial = -1,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama fotosub';
  panel.setAttribute('aria-labelledby', 'titulo-fotosub');
  panel.setAttribute('aria-describedby', 'guia-fotosub');
  panel.innerHTML = `<header><div><small></small><h2 id="titulo-fotosub"></h2></div>
    <div><button class="ritmo">${t.calmar}</button>
    <button class="salir">${t.cerrar}</button></div></header>
    <div class="visor" aria-hidden="true" title="${t.mover}">
      <div class="marco"><i></i><b></b></div>
    </div>
    <footer><p id="guia-fotosub" role="status"></p>
      <div class="mandos">
        <button class="menos"></button>
        <button class="principal" aria-keyshortcuts="E"></button>
        <button class="mas"></button>
        <button class="album">${t.album}</button>
        <button class="repetir" hidden>${t.repetir}</button>
      </div>
      <small>${t.tecla}</small>
    </footer>`;
  const [ritmo, salir, menos, accion, mas, album, repetir] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.visor')!;
  const marco = panel.querySelector<HTMLElement>('.marco')!, zoom = panel.querySelector('b')!;
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!, cuenta = panel.querySelector('small')!;
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  const fondo = escenaFotosub();
  let visor = new Fotosub(fotos, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let seleccion = visor.fotos[inicial] ? inicial : visor.completo ? 0 : -1;
  let gesto: { id: number; x: number; y: number; arrastrando: boolean } | undefined;
  let practica = false, medir = true, estado = '', falta = false, primera = true;
  let ancho = 0, alto = 0, cy = 0, tamano = 0, escala = 0, repintar = true;
  const abierto = () => panel.open && !abort.signal.aborted;
  function cerrar() {
    if (abort.signal.aborted) return;
    abort.abort();
    volver();
    fondo.destruir();
  }

  function sincronizar() {
    const { completo, lente, tranquilo } = visor;
    const foto = visor.fotos[seleccion], n = visor.fotos.length;
    const guia = visor.guia;
    const listo = guia === 'lista';
    const nuevo = `${seleccion}/${lente}/${tranquilo}/${n}/${guia}/${visor.objetivo}/${primera}/${falta}`;
    if (estado === nuevo) return;
    estado = nuevo;
    const ayuda = listo ? t.listo : falta ? t.fallo : primera ? t.movil : '';
    const texto = foto ? t.ficha[foto.especie] :
      [ayuda, t.pez[visor.objetivo!], t.guia[guia!]].filter(Boolean).join(' · ');
    if (pista.textContent !== texto) pista.textContent = texto;
    panel.classList.toggle('enfocado', !foto && listo);
    panel.classList.toggle('revision', !!foto);
    panel.classList.toggle('corregir', !foto && falta && !listo);
    titulo.textContent = foto ? t.pez[foto.especie] : t.nombre;
    const avance = foto ? t.foto(seleccion + 1, n) : t.cuenta(n);
    cuenta.textContent = completo && !practica ? t.guardado : `${practica ? t.practica : t.lugar} · ${avance}`;
    zoom.textContent = (LENTES[0] / LENTES[lente]).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + '×';
    ritmo.hidden = !!foto;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    ritmo.title = tranquilo ? t.nadar : t.pausa;
    accion.textContent = foto ? completo ? t.fin : t.seguir : t.disparar;
    menos.hidden = mas.hidden = !!foto && n < 2;
    menos.setAttribute('aria-disabled', String(!foto && lente === 0));
    mas.setAttribute('aria-disabled', String(!foto && lente === LENTES.length - 1));
    menos.textContent = foto ? '←' : '−';
    mas.textContent = foto ? '→' : '+';
    menos.setAttribute('aria-label', foto ? t.anterior : t.alejar);
    mas.setAttribute('aria-label', foto ? t.siguiente : t.acercar);
    repetir.hidden = !completo;
    album.hidden = !n || !!foto;
    medir = true;
  }
  function mover(dx: number, dv: number) {
    if (!abierto() || seleccion >= 0) return;
    primera = falta = false;
    visor.desplazar(dx, dv);
    repintar = true;
    sincronizar();
  }
  function cambiar(delta: number) {
    if (!abierto()) return;
    gesto = undefined;
    falta = primera = false;
    if (seleccion >= 0) seleccion = (seleccion + delta + visor.fotos.length) % visor.fotos.length;
    else visor.ampliar(delta);
    sincronizar();
  }
  function actuar() {
    if (!abierto()) return;
    gesto = undefined;
    falta = primera = false;
    if (seleccion >= 0) {
      if (visor.completo) return cerrar();
      seleccion = -1;
    } else if (visor.disparar()) {
      seleccion = visor.fotos.length - 1;
      if (!practica) guardar([...visor.fotos], visor.completo);
      sonido(visor.completo);
    } else falta = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  salir.onclick = cerrar;
  accion.onclick = actuar;
  menos.onclick = () => cambiar(-1);
  mas.onclick = () => cambiar(1);
  album.onclick = () => {
    if (!abierto() || !visor.fotos.length) return;
    gesto = undefined;
    seleccion = visor.fotos.length - 1;
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  repetir.onclick = () => {
    if (!abierto() || !visor.completo) return;
    visor = new Fotosub([], visor.tranquilo);
    seleccion = -1;
    primera = practica = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  };
  ritmo.onclick = () => {
    if (!abierto() || seleccion >= 0) return;
    gesto = undefined;
    visor.tranquilo = !visor.tranquilo;
    sincronizar();
  };
  panel.addEventListener('cancel', e => { e.preventDefault(); cerrar(); }, opts);
  panel.addEventListener('close', cerrar, opts);
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey || !abierto()) return;
    const paso = visor.paso;
    if (['KeyA', 'ArrowLeft', 'KeyD', 'ArrowRight'].includes(e.code)) {
      const lado = e.code === 'KeyA' || e.code === 'ArrowLeft' ? -1 : 1;
      if (seleccion >= 0) cambiar(lado);
      else mover(lado * paso, 0);
    } else if (['KeyW', 'ArrowUp', 'KeyS', 'ArrowDown'].includes(e.code))
      mover(0, e.code === 'KeyW' || e.code === 'ArrowUp' ? paso : -paso);
    else if (e.key === '+' || e.code === 'Equal' || e.code === 'NumpadAdd') cambiar(1);
    else if (e.key === '-' || e.code === 'Minus' || e.code === 'NumpadSubtract') cambiar(-1);
    else if (e.code === 'KeyE' || (e.code === 'Space' && e.target === accion)) {
      if (!e.repeat) actuar();
    } else return;
    e.preventDefault();
  }, opts);

  zona.onpointerdown = e => {
    if (!abierto() || gesto || seleccion >= 0 || !escala || e.button !== 0) return;
    e.preventDefault();
    zona.setPointerCapture(e.pointerId);
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastrando: false };
  };
  zona.onpointermove = e => {
    if (!gesto || e.pointerId !== gesto.id || !abierto()) return;
    const dx = gesto.x - e.clientX, dy = e.clientY - gesto.y;
    if (!gesto.arrastrando && Math.hypot(dx, dy) < 6) return;
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastrando: true };
    mover(dx / escala, dy / escala);
  };
  zona.onpointerup = e => {
    if (!gesto || e.pointerId !== gesto.id || !abierto()) return;
    if (!gesto.arrastrando) mover((e.clientX - ancho / 2) / escala, (cy - e.clientY) / escala);
    gesto = undefined;
  };
  zona.onlostpointercapture = zona.onpointercancel = e => {
    if (gesto?.id === e.pointerId) gesto = undefined;
  };
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { repintar = true; }, opts);
  window.addEventListener('resize', () => { medir = true; gesto = undefined; }, opts);
  window.addEventListener('blur', () => { gesto = undefined; }, opts);
  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const foto = visor.fotos[seleccion];
      // Al mirar una foto o detener el agua se conserva el último dibujo.
      // El desplazamiento puede cambiar sin que cambie el texto de la pista.
      if ((foto || visor.tranquilo) && !repintar && !medir && w === ancho && h === alto) return;
      if (!foto) visor.actualizar(dt);
      sincronizar();
      if (medir || w !== ancho || h !== alto) {
        if (w !== ancho || h !== alto) gesto = undefined;
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const rect = zona.getBoundingClientRect();
        const libre = rect.height || alto * 0.62;
        cy = (rect.height ? rect.top : alto * 0.15) + libre / 2;
        tamano = fondo.marco(ancho, libre);
        marco.style.left = `${ancho / 2 - rect.left}px`;
        marco.style.width = `${tamano}px`;
        marco.style.height = `${tamano * ALTO_FOTO}px`;
        medir = false;
      }
      const vista = foto ? { ...foto, lente: LENTE[foto.especie] } : visor;
      escala = fondo.pintar(vista, ancho, alto, cy, tamano);
      renderer.render(fondo.escena, fondo.camara);
      repintar = false;
    },
  };
}
