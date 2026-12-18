import type { WebGLRenderer } from 'three';
import { CARGA_JUEGO as t } from '../data/dialogos';
import './cargarJuego.css';

export interface Diorama {
  panel: HTMLDialogElement;
  cerrar(): void;
  actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number): void;
}

/** Ocupa el turno del juego mientras llegan su código y sus estilos.
 * El viaje o el cierre invalidan la respuesta aunque la descarga continúe. */
export function cargarJuego<M>(signal: AbortSignal, cargar: () => Promise<M>, abrir: (modulo: M) => void) {
  const panel = document.createElement('dialog');
  panel.className = 'carga-juego';
  panel.setAttribute('aria-labelledby', 'mensaje-carga-juego');
  panel.innerHTML = `<p id="mensaje-carga-juego" role="status"></p>
    <button hidden>${t.reintentar}</button><button autofocus>${t.volver}</button>`;
  const [reintentar, volver] = panel.querySelectorAll('button');
  const estado = panel.querySelector('p')!;
  const origen = document.activeElement;
  const control = new AbortController();
  const opts = { signal: control.signal };
  function cerrar() {
    if (control.signal.aborted) return;
    control.abort();
    panel.close();
    panel.remove();
    if (origen instanceof HTMLElement && origen.isConnected && !signal.aborted) origen.focus({ preventScroll: true });
  }
  const vigente = () => panel.open && !signal.aborted && !control.signal.aborted;
  async function preparar() {
    if (!vigente() || panel.getAttribute('aria-busy') === 'true') return;
    reintentar.hidden = true;
    estado.textContent = t.abriendo;
    panel.setAttribute('aria-busy', 'true');
    volver.focus({ preventScroll: true });
    let modulo: M;
    try {
      modulo = await cargar();
    } catch {
      if (!vigente()) return;
      panel.setAttribute('aria-busy', 'false');
      estado.textContent = t.error;
      reintentar.hidden = false;
      reintentar.focus({ preventScroll: true });
      return;
    }
    if (!vigente()) return;
    cerrar();
    if (!signal.aborted) abrir(modulo);
  }
  volver.onclick = cerrar;
  reintentar.onclick = () => void preparar();
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  panel.onclose = cerrar;
  window.addEventListener('keydown', e => {
    if (!vigente() || e.code !== 'Escape') return;
    e.preventDefault();
    cerrar();
  }, opts);
  signal.addEventListener('abort', cerrar, opts);
  if (!signal.aborted) {
    document.body.append(panel);
    panel.showModal();
    void preparar();
  } else cerrar();
  return panel;
}
