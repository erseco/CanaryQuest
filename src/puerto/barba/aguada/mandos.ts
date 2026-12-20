import type { Aguadas } from '../../../sistemas/Aguadas';
import type { montarAguada } from './maqueta';

const direcciones: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
};
export function mandosAguada(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  maqueta: Pick<ReturnType<typeof montarAguada>, 'tocar'>,
  actual: () => Aguadas,
  accion: () => void,
  pausar: () => void,
  guiar: () => void,
  reiniciar: () => void,
  cerrar: () => void,
  cambiar: () => void,
) {
  let tecla = '',
    espera = 0,
    dedo: number | undefined;
  function soltar() {
    tecla = '';
    dedo = undefined;
  }
  function avanzar(dt: number) {
    if (!tecla) return;
    espera -= dt;
    if (espera > 0) return;
    espera = 0.178;
    actual().mover(...direcciones[tecla]);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code,
        j = actual();
      if (direcciones[k]) {
        e.preventDefault();
        if (!e.repeat && j.activa && !j.guiada) {
          soltar();
          tecla = k;
          espera = 0.325;
          j.mover(...direcciones[k]);
          cambiar();
        }
        return;
      }
      if (e.repeat) {
        if (k === 'KeyE' || k === 'Space' || k === 'Enter') e.preventDefault();
        return;
      }
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyH') guiar();
      else if (k === 'KeyR') reiniciar();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (e.code === tecla) tecla = '';
    },
    { signal },
  );
  campo.onpointerdown = e => {
    if (!panel.open || !actual().activa || e.button !== 0 || dedo !== undefined || e.isPrimary === false) return;
    e.preventDefault();
    soltar();
    dedo = e.pointerId;
    campo.setPointerCapture(dedo);
  };
  campo.onpointerup = e => {
    if (dedo !== e.pointerId) return;
    soltar();
    const i = maqueta.tocar(e.clientX, e.clientY),
      j = actual();
    if (i === undefined || !j.activa) return;
    if (j.guiada && j.pista !== i) j.cambiarGuia();
    j.ir(i);
    cambiar();
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar, avanzar };
}
