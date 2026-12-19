const dir: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
};

interface Mando {
  jugando: boolean;
  soltar(): void;
  mover(x: number, z: number): void;
}
interface Acciones {
  panel: HTMLDialogElement;
  campo: HTMLElement;
  control: AbortController;
  partida: () => Mando;
  activo: () => boolean;
  tocar: (x: number, y: number) => void;
  cambiar: () => void;
  cerrar: () => void;
  pausar: () => void;
  accion: () => void;
  volver: () => void;
  ayudar: () => void;
}
/** La misma mano y el mismo botón llevan el disco desde la marea a Guayota. */
export function mandosDelDisco({
  panel,
  campo,
  control,
  partida,
  activo,
  tocar,
  cambiar,
  cerrar,
  pausar,
  accion,
  volver,
  ayudar,
}: Acciones) {
  const opts = { signal: control.signal },
    teclas = new Set<string>();
  const abierto = () => panel.open && !control.signal.aborted;
  let dedo: { id: number; x: number; y: number; arrastre: boolean } | undefined;

  function soltar() {
    dedo = undefined;
    teclas.clear();
    partida().soltar();
    cambiar();
  }

  function teclado() {
    let x = 0,
      z = 0;
    for (const k of teclas) {
      x += dir[k][0];
      z += dir[k][1];
    }
    partida().mover(Math.sign(x), Math.sign(z));
    cambiar();
  }

  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.altKey || e.ctrlKey) return;
      const k = e.code;
      if (dir[k]) {
        e.preventDefault();
        if (!e.repeat && partida().jugando) {
          dedo = undefined;
          teclas.add(k);
          teclado();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'Escape') cerrar();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyR') volver();
      else if (k === 'KeyH' && partida().jugando) ayudar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code)) teclado();
    },
    opts,
  );
  campo.onpointerdown = e => {
    if (!partida().jugando || e.button !== 0 || dedo || !activo()) return;
    e.preventDefault();
    soltar();
    dedo = { x: e.clientX, y: e.clientY, id: e.pointerId, arrastre: false };
    campo.setPointerCapture(e.pointerId);
  };
  campo.onpointermove = e => {
    if (dedo?.id !== e.pointerId || !partida().jugando) return;
    const dx = e.clientX - dedo.x,
      dz = e.clientY - dedo.y;
    if (Math.hypot(dx, dz) > 10) dedo.arrastre = true;
    if (dedo.arrastre) partida().mover(dx / 26, dz / 26);
    cambiar();
  };
  campo.onpointerup = e => {
    if (dedo?.id !== e.pointerId) return;
    const breve = !dedo.arrastre;
    soltar();
    if (partida().jugando && breve) tocar(e.clientX, e.clientY);
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) soltar();
  };

  return soltar;
}
