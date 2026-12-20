import type { Brega } from '../../../sistemas/Brega';
import type { montarBrega } from './maqueta';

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
export function mandosBrega(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  modelo: Pick<ReturnType<typeof montarBrega>, 'tocar'>,
  actual: () => Brega,
  accion: () => void,
  pausar: () => void,
  ayudar: () => void,
  volver: () => void,
  cerrar: () => void,
) {
  const teclas = new Set<string>();
  let dedo: { id: number; x: number; y: number; paso: number; arrastre: boolean } | undefined;
  let breve: { inicio: number; x: number; z: number } | undefined;
  function soltar() {
    dedo = breve = undefined;
    teclas.clear();
    actual().soltar();
  }
  function mover() {
    let x = 0,
      z = 0;
    for (const k of teclas) {
      x += direcciones[k][0];
      z += direcciones[k][1];
    }
    actual().caminar(Math.sign(x), Math.sign(z));
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      const j = actual();
      if (direcciones[k]) {
        e.preventDefault();
        if (!e.repeat && !j.guiada && j.activa && !j.ayuda) {
          dedo = undefined;
          if (!j.juega) j.accion();
          breve = teclas.size ? undefined : { inicio: j.t, ...j.pareja };
          teclas.add(k);
          mover();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyH') ayudar();
      else if (k === 'KeyR') volver();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (!teclas.delete(e.code)) return;
      const j = actual();
      mover();
      // Con un teclado lento también cuenta una pulsación entre fotogramas.
      if (breve && !teclas.size && j.libre && !j.guiada && j.t - breve.inicio < 0.072) {
        const [x, z] = direcciones[e.code];
        j.tocar(breve.x + 0.381 * x, breve.z + 0.381 * z);
      }
      breve = undefined;
    },
    { signal },
  );
  campo.onpointerdown = e => {
    const j = actual();
    if (!panel.open || !j.activa || j.ayuda || dedo !== undefined || e.button !== 0) return;
    e.preventDefault();
    if (!j.juega || j.guiada) {
      accion();
      return;
    }
    soltar();
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, paso: j.paso, arrastre: false };
    campo.setPointerCapture(dedo.id);
    modelo.tocar(j, e.clientX, e.clientY);
  };
  campo.onpointermove = e => {
    if (!dedo || e.pointerId !== dedo.id || dedo.paso !== actual().paso) return;
    // Un pequeño temblor al pulsar no convierte un toque en arrastre.
    dedo.arrastre ||= Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) >= 6;
    if (dedo.arrastre) modelo.tocar(actual(), e.clientX, e.clientY);
  };
  campo.onpointerup = e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    const { paso, arrastre } = dedo;
    dedo = undefined;
    const j = actual();
    if (paso === j.paso && j.libre && !j.guiada && (arrastre || j.cerca)) j.accion();
  };
  campo.onlostpointercapture = campo.onpointercancel = e => {
    if (dedo?.id !== e.pointerId) return;
    soltar();
  };
  return soltar;
}
