import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
type Acciones = {
  accion: () => void;
  pausar: () => void;
  guia: () => void;
  volver: () => void;
  cerrar: () => void;
  maqueta: () => boolean;
  mover: (angulo: number) => void;
  leer: (x: number) => number;
};
export function remos(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  j: LanchaCaletera,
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
    contacto = 0,
    giro = false;
  function soltar() {
    dedo = undefined;
    teclas.clear();
    j.soltar();
  }
  function orientar() {
    let x = 0,
      remar = false,
      freno = false;
    for (const tecla of teclas) {
      const [a, b] = direcciones[tecla];
      x += a;
      if (b > 0) remar = true;
      if (b < 0) freno = true;
    }
    j.navegar(x, remar, freno);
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
      if (j.guia || e.repeat || (j.fase !== 'remar' && j.fase !== 'muelle')) return;
      dedo = undefined;
      teclas.add(codigo);
      orientar();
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
    if (!f.maqueta()) {
      if (j.fase === 'izar' || j.fase === 'lanzar') return;
      if (j.guia || j.final || j.fase === 'apuntar' || j.fase === 'descanso') {
        f.accion();
        return;
      }
    }
    teclas.clear();
    dedo = e.pointerId;
    campo.setPointerCapture(dedo);
    inicio = anterior = e.clientX;
    contacto = j.t;
    giro = false;
    if (!f.maqueta()) j.apuntar(f.leer(anterior));
  };
  campo.onpointermove = e => {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    if (f.maqueta()) {
      if (!giro && Math.abs(e.clientX - inicio) < 4) return;
      giro = true;
      f.mover((e.clientX - anterior) * 0.028);
    } else {
      if (Math.abs(e.clientX - inicio) > 8) giro = true;
      j.apuntar(f.leer(e.clientX));
    }
    anterior = e.clientX;
  };
  campo.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
    if (f.maqueta()) {
      if (!giro && Math.abs(e.clientX - inicio) < 4) f.accion();
    } else j.soltar(!giro && j.t - contacto < 0.264 && Math.abs(e.clientX - inicio) <= 8);
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar };
}
