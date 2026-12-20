import type { PuntoAire, VueloCernicalo } from '../../../sistemas/VueloCernicalo';

const flechas: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowDown: [0, -1],
  ArrowUp: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  KeyS: [0, -1],
  KeyW: [0, 1],
};
type Mandos = {
  salir: () => void;
  accion: () => void;
  pausa: () => void;
  ayuda: () => void;
  repetir: () => void;
  destino: (x: number, y: number) => PuntoAire;
  girar?: (x: number, y: number) => void;
};

export function dirigirAve(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  j: VueloCernicalo,
  acciones: Mandos,
) {
  const teclas = new Set<string>();
  let dedo: { id: number; x: number; y: number; u: number; v: number; movido: boolean } | undefined;
  const { girar } = acciones;
  let x = 0,
    s = 0;
  function soltar() {
    x = s = 0;
    teclas.clear();
    const id = dedo?.id;
    dedo = undefined;
    if (id !== undefined && campo.hasPointerCapture?.(id)) campo.releasePointerCapture?.(id);
    j.soltar();
  }
  function arrastrar(d: { x: number; y: number; u: number; v: number }) {
    j.dirigir((d.u - d.x) / 54, (d.y - d.v) / 54);
  }
  function orientar() {
    x = s = 0;
    for (const k of teclas) {
      x += flechas[k][0];
      s += flechas[k][1];
    }
    if (!girar) j.dirigir(x, s);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      if (flechas[k]) {
        e.preventDefault();
        if (e.repeat || j.pausa || (!girar && (j.vista || j.guia))) return;
        if (dedo) soltar();
        if (girar && j.reducido) {
          const [u, v] = flechas[k];
          girar(u * 0.323, -v * 0.161);
        } else {
          teclas.add(k);
          orientar();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) acciones.accion();
      else if (k === 'KeyH') acciones.ayuda();
      else if (k === 'KeyP') acciones.pausa();
      else if (k === 'KeyR') acciones.repetir();
      else if (k === 'Escape') acciones.salir();
      else return;
      e.preventDefault();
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

  campo.onpointerdown = e => {
    if (!panel.open || dedo || j.pausa || e.button !== 0) return;
    e.preventDefault();
    soltar();
    if (!girar && (j.guia || j.vista)) {
      acciones.accion();
      return;
    }
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, u: e.clientX, v: e.clientY, movido: false };
    campo.setPointerCapture(e.pointerId);
  };
  function mover(e: PointerEvent) {
    const d = dedo;
    if (!d || e.pointerId !== d.id || j.pausa) return;
    const dx = e.clientX - d.x,
      dy = d.y - e.clientY;
    if (!d.movido && Math.hypot(dx, dy) < 7) return;
    d.movido = true;
    if (girar) girar((e.clientX - d.u) * 0.013, (e.clientY - d.v) * 0.008);
    d.u = e.clientX;
    d.v = e.clientY;
    if (!girar) arrastrar(d);
  }
  campo.onpointermove = mover;
  campo.onpointerup = e => {
    if (e.pointerId !== dedo?.id) return;
    mover(e);
    const toque = !dedo.movido;
    soltar();
    if (!toque) return;
    if (girar) acciones.accion();
    else {
      const p = acciones.destino(e.clientX, e.clientY);
      j.tocar(p.x, p.s);
    }
  };
  campo.onlostpointercapture = campo.onpointercancel = e => {
    if (e.pointerId === dedo?.id) soltar();
  };
  return {
    soltar,
    maniobrar() {
      // La cola detiene el viaje a un punto. Las órdenes que se siguen
      // manteniendo con el dedo o el teclado se aplican al nuevo régimen.
      j.accion();
      if (dedo?.movido) arrastrar(dedo);
      else if (teclas.size) orientar();
    },
    rotar(dt: number) {
      if (girar && !j.pausa && !j.reducido && (x || s)) girar(x * 2.174 * dt, -s * 1.294 * dt);
    },
  };
}
