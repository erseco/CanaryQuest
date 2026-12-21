import type { GotaDeNiebla } from '../../../sistemas/GotaDeNiebla';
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
export function conducir(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  j: GotaDeNiebla,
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
    j.soltar();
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
      if (e.repeat || !j.enMarcha) return;
      if (j.guia) {
        j.mover(...direcciones[codigo]);
        f.cambiar();
        return;
      }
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
      if (j.fase === 'poro') return;
      if (j.guia || j.final || j.fase === 'llegada') {
        f.accion();
        return;
      }
    }
    teclas.clear();
    dedo = e.pointerId;
    campo.setPointerCapture(dedo);
    inicio = anterior = e.clientX;
    alto = e.clientY;
    giro = false;
    if (!f.maqueta()) j.apuntar(f.leer(anterior, alto));
  };
  campo.onpointermove = e => {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    if (f.maqueta()) {
      if (!giro && Math.abs(e.clientX - inicio) < 4) return;
      giro = true;
      f.mover((e.clientX - anterior) * 0.028);
    } else {
      if (Math.hypot(e.clientX - inicio, e.clientY - alto) > 8) giro = true;
      j.apuntar(f.leer(e.clientX, e.clientY));
    }
    anterior = e.clientX;
  };
  campo.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
    if (f.maqueta()) {
      if (!giro && Math.abs(e.clientX - inicio) < 4) f.accion();
    } else if (giro) j.soltar();
    else j.apuntar(f.leer(e.clientX, e.clientY));
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar };
}
