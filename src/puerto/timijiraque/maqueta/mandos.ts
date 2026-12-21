import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
type Acciones = {
  accion: () => void;
  pausar: () => void;
  guia: () => void;
  volver: () => void;
  cerrar: () => void;
  maqueta: () => boolean;
  mover: (angulo: number) => void;
  leer: (x: number, z: number) => { x: number; z: number };
  cambiar: () => void;
};
type Marco = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;
export function sobreLaMesa(
  x: number,
  y: number,
  fin: Pick<PointerEvent, 'clientX' | 'clientY' | 'pointerType'>,
  m: Marco,
) {
  const u = fin.clientX,
    v = fin.clientY;
  if (Math.hypot(u - x, v - y) > (fin.pointerType === 'touch' ? 14 : 7)) return false;
  return u >= m.left && v >= m.top && u < m.left + m.width && v < m.top + m.height;
}
export function conducir(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  j: AguaQueSube,
  f: Acciones,
) {
  const teclas = new Set<string>();
  const direcciones: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
  };
  const ordenes: Record<string, () => void> = {
    KeyP: f.pausar,
    KeyH: f.guia,
    KeyR: f.volver,
    KeyE: f.accion,
    Escape: f.cerrar,
  };
  let dedo: number | undefined,
    anterior = 0,
    inicio = 0,
    alto = 0,
    giro = false;
  function soltar() {
    dedo = undefined;
    teclas.clear();
    j.mover(0, 0);
  }
  function orientar() {
    let x = 0,
      z = 0;
    for (const tecla of teclas) {
      const [a, b] = direcciones[tecla];
      x += a;
      z += b;
    }
    j.mover(x, z);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const codigo = e.code;
      const accion =
        codigo === 'Space' && (e.target === principal || !(e.target instanceof HTMLButtonElement))
          ? f.accion
          : ordenes[codigo];
      if (accion) {
        e.preventDefault();
        if (!e.repeat) accion();
        return;
      }
      if (!direcciones[codigo] || j.pausa) return;
      e.preventDefault();
      if (f.maqueta()) {
        const [signo] = direcciones[codigo];
        if (signo && (!j.reducido || !e.repeat)) f.mover(signo * 0.271);
        return;
      }
      if (e.repeat || j.final) return;
      dedo = undefined;
      if (j.quieto || j.golpes === 2) {
        j.mover(...direcciones[codigo]);
        f.cambiar();
        return;
      }
      teclas.add(codigo);
      orientar();
      f.cambiar();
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
    if (!panel.open || j.pausa || !e.isPrimary || e.button !== 0 || dedo !== undefined) return;
    e.preventDefault();
    if (!f.maqueta() && !j.libre && !j.final) return;
    soltar();
    dedo = e.pointerId;
    campo.setPointerCapture(dedo);
    inicio = anterior = e.clientX;
    alto = e.clientY;
    giro = false;
  };
  campo.onpointermove = e => {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    if (!f.maqueta()) {
      if (!giro && !sobreLaMesa(inicio, alto, e, campo.getBoundingClientRect())) giro = true;
      return;
    }
    if (!giro && Math.abs(e.clientX - inicio) < 4) return;
    giro = true;
    f.mover((e.clientX - anterior) * 0.028);
    anterior = e.clientX;
  };
  campo.onpointerup = e => {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    dedo = undefined;
    if (giro || !sobreLaMesa(inicio, alto, e, campo.getBoundingClientRect())) return;
    if (f.maqueta()) {
      if (Math.abs(e.clientX - inicio) < 4) f.accion();
    } else if (j.final) f.accion();
    else {
      j.tocar(f.leer(e.clientX, e.clientY));
      f.cambiar();
    }
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar };
}
