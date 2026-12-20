import type { EstrellaGuia } from '../../../sistemas/EstrellaGuia';
import type { pupitre } from './maqueta';

const teclas: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
};
const { hypot, sign } = Math;
export function mandos(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  actual: () => EstrellaGuia,
  mesa: () => ReturnType<typeof pupitre>,
  girar: (x: number, y: number) => void,
  accion: () => void,
  pausar: () => void,
  ayudar: () => void,
  reintentar: () => void,
  cerrar: () => void,
) {
  const pulsadas = new Set<string>();
  let dedo: { id: number; x: number; y: number; relativo: boolean; inicioX: number; inicioY: number } | undefined;
  let breve: { t: number; x: number; y: number } | undefined;
  function soltar() {
    const id = dedo?.id;
    dedo = breve = undefined;
    if (id !== undefined && campo.hasPointerCapture?.(id)) campo.releasePointerCapture?.(id);
    pulsadas.clear();
    actual().soltar();
  }
  function direccion() {
    let x = 0,
      y = 0;
    for (const k of pulsadas) {
      x += teclas[k][0];
      y += teclas[k][1];
    }
    return { x: sign(x), y: sign(y) };
  }
  function pulsar() {
    const d = direccion();
    actual().inclinar(d.x, d.y);
  }
  function rotar(dt: number) {
    const j = actual();
    if (j.pausa || !j.completo || j.reducido || !pulsadas.size) return;
    const d = direccion();
    girar(d.x * dt * 1.686, d.y * dt * 1.686);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code,
        j = actual();
      if (teclas[k]) {
        e.preventDefault();
        if (e.repeat || j.pausa || (!j.completo && (!j.libre || j.guia))) return;
        if (dedo) soltar();
        if (j.completo && j.reducido) {
          const [x, y] = teclas[k];
          girar((x * Math.PI) / 6, (y * Math.PI) / 6);
          return;
        }
        breve = pulsadas.size ? undefined : { t: j.t, ...j.punto };
        pulsadas.add(k);
        pulsar();
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyR') reintentar();
      else if (k === 'KeyH') ayudar();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (!pulsadas.delete(e.code)) return;
      pulsar();
      const j = actual();
      if (!pulsadas.size && breve && j.t - breve.t < 0.064) {
        const [x, y] = teclas[e.code];
        if (j.completo) girar(x * 0.154, y * 0.154);
        else j.tocar(breve.x + x * 0.083, breve.y + y * 0.083);
      }
      breve = undefined;
    },
    { signal },
  );
  function mover(e: PointerEvent) {
    const j = actual();
    if (!dedo || dedo.id !== e.pointerId || j.pausa) return;
    const q = mesa().apuntar(e.clientX, e.clientY);
    const dx = q.x - dedo.x,
      dy = q.y - dedo.y;
    if (j.completo) {
      girar(dx * 1.714, dy * 1.714);
      dedo.x = q.x;
      dedo.y = q.y;
    } else if (dedo.relativo) j.tocar(dedo.inicioX + dx, dedo.inicioY + dy);
    else j.tocar(q.x, q.y);
  }
  campo.onpointerdown = e => {
    const j = actual();
    if (!panel.open || j.pausa || j.fijando || dedo || e.button !== 0) return;
    e.preventDefault();
    if (j.guia && !j.completo) {
      accion();
      return;
    }
    soltar();
    const q = mesa().apuntar(e.clientX, e.clientY);
    dedo = { id: e.pointerId, x: q.x, y: q.y, relativo: hypot(q.x, q.y) > 1.129, inicioX: j.punto.x, inicioY: j.punto.y };
    campo.setPointerCapture(e.pointerId);
    mover(e);
  };
  campo.onpointermove = mover;
  campo.onpointerup = e => {
    if (e.pointerId !== dedo?.id) return;
    mover(e);
    dedo = undefined;
  };
  campo.onlostpointercapture = campo.onpointercancel = e => {
    if (e.pointerId === dedo?.id) soltar();
  };
  return { soltar, rotar };
}
