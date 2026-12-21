import type { ElBajon } from '../../sistemas/ElBajon';
type Acciones = {
  accion: () => void;
  pausar: () => void;
  guia: () => void;
  volver: () => void;
  cerrar: () => void;
  maqueta: () => boolean;
  mover: (angulo: number) => void;
  leer: (x: number, y: number) => { x: number; y: number };
  cambiar: () => void;
};
export function conducir(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  j: Pick<ElBajon, 'mover' | 'ir' | 'pausa' | 'reducido' | 'ocupado' | 'hallazgo' | 'quieto'>,
  f: Acciones,
) {
  const teclas = new Set<string>();
  const direcciones: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
    ArrowUp: [0, 1],
    KeyW: [0, 1],
    ArrowDown: [0, -1],
    KeyS: [0, -1],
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
      if (e.repeat || j.hallazgo) return;
      dedo = undefined;
      if (j.quieto) {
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
  function dentro(e: PointerEvent) {
    const b = campo.getBoundingClientRect();
    return e.clientX >= b.left && e.clientX < b.left + b.width && e.clientY >= b.top && e.clientY < b.top + b.height;
  }
  campo.onpointerdown = e => {
    if (!panel.open || j.pausa || !e.isPrimary || e.button !== 0 || dedo !== undefined || (!f.maqueta() && j.ocupado))
      return;
    e.preventDefault();
    soltar();
    dedo = e.pointerId;
    campo.setPointerCapture(dedo);
    inicio = anterior = e.clientX;
    alto = e.clientY;
    giro = false;
  };
  campo.onpointermove = e => {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    if (!giro && Math.hypot(e.clientX - inicio, e.clientY - alto) < (e.pointerType === 'touch' ? 9 : 5)) return;
    giro = true;
    if (f.maqueta()) f.mover((e.clientX - anterior) * 0.0196);
    else if (dentro(e) && !j.hallazgo && !j.reducido) {
      j.ir(f.leer(e.clientX, e.clientY));
      f.cambiar();
    }
    anterior = e.clientX;
  };
  campo.onpointerup = e => {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    dedo = undefined;
    if (!dentro(e)) return;
    if (f.maqueta() || j.hallazgo) {
      if (!giro && Math.hypot(e.clientX - inicio, e.clientY - alto) < 14) f.accion();
      return;
    }
    j.ir(f.leer(e.clientX, e.clientY));
    f.cambiar();
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  // Al confirmar con otra mano, descartar el toque pendiente de la misma jugada.
  function soltarPuntero() {
    dedo = undefined;
  }
  return { soltar, soltarPuntero };
}
