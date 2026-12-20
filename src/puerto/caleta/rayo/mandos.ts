import { RUMBOS, type Celda, type RayoDeLaCaleta } from '../../../sistemas/RayoDeLaCaleta';
import type { Marco } from './camara';
type Funciones = {
  accion: () => void;
  pausar: () => void;
  guia: () => void;
  volver: () => void;
  cerrar: () => void;
  marco: () => Marco;
  leer: (x: number, y: number) => Celda | undefined;
  actualizar: () => void;
};
export function controles(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  j: RayoDeLaCaleta,
  f: Funciones,
) {
  const teclas = new Set<string>();
  const direcciones: Record<string, number> = {
    ArrowRight: 0,
    KeyD: 0,
    ArrowUp: 1,
    KeyW: 1,
    ArrowLeft: 2,
    KeyA: 2,
    ArrowDown: 3,
    KeyS: 3,
  };
  const ordenes: Record<string, () => void> = {
    KeyP: f.pausar,
    KeyH: f.guia,
    KeyR: f.volver,
    KeyE: f.accion,
    Escape: f.cerrar,
  };
  let dedo: number | undefined,
    antes = j.etapa;
  function soltar() {
    teclas.clear();
    j.soltar();
    if (dedo !== undefined && campo.hasPointerCapture(dedo)) campo.releasePointerCapture(dedo);
    dedo = undefined;
  }
  function orientar() {
    const k = [...teclas].at(-1);
    j.andar(k ? RUMBOS[direcciones[k]] : undefined);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const codigo = e.code;
      const orden =
        codigo === 'Space' && (e.target === principal || !(e.target instanceof HTMLButtonElement))
          ? f.accion
          : ordenes[codigo];
      if (orden) {
        e.preventDefault();
        if (!e.repeat) orden();
        return;
      }
      const i = direcciones[codigo];
      if (i === undefined || j.pausa) return;
      if (e.target === panel.querySelector('input[type="range"]')) return;
      e.preventDefault();
      const s = i < 2 ? 1 : -1;
      if (j.etapa === 'ventana') {
        if (!e.repeat) j.cambiar(s);
      } else if (j.etapa === 'relieve') j.alumbrar(j.lampara + s * 0.39);
      else if (!e.repeat) {
        teclas.add(codigo);
        orientar();
      }
      f.actualizar();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code)) orientar();
    },
    { signal },
  );
  function mover(e: PointerEvent) {
    if (e.pointerId !== dedo || j.pausa || !panel.open || j.etapa !== antes || j.jugando) return;
    const m = f.marco();
    const u = Math.min(1, Math.max(0, 0.5 + (e.clientX - m.x) / Math.max(1, Math.min(m.w, 1.42 * m.h))));
    if (j.etapa === 'ventana') j.epoca(2 * u, true);
    else j.alumbrar((u - 0.5) * 3.668);
    f.actualizar();
  }
  campo.onpointerdown = e => {
    if (!panel.open || j.pausa || !e.isPrimary || e.button !== 0 || dedo !== undefined) return;
    e.preventDefault();
    dedo = e.pointerId;
    antes = j.etapa;
    campo.setPointerCapture(dedo);
    mover(e);
  };
  campo.onpointermove = mover;
  campo.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    if (j.jugando && j.etapa === antes && !j.pausa && panel.open) {
      const casilla = f.leer(e.clientX, e.clientY);
      if (casilla) j.tocar(casilla);
      f.actualizar();
    } else mover(e);
    dedo = undefined;
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar };
}
