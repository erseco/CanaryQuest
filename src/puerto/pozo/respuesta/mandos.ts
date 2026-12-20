import type { Timbre } from '../../../sistemas/ToqueDelPozo';
type Mandos = {
  salir: () => void;
  tocar: (zona?: Timbre) => void;
  raton: (x: number, y: number) => void;
  pausar: () => void;
  ayudar: () => void;
  repetir: () => void;
  aire: () => void;
  elegir: (d: number) => void;
};
/** Se usa el comienzo del toque. Al soltar ya podría haber llegado
 * otro pulso, sobre todo con dos notas seguidas. */
export function manos(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  m: Mandos,
) {
  const teclas: Record<string, () => void> = {
    KeyE: () => m.tocar(),
    KeyH: m.ayudar,
    KeyP: m.pausar,
    KeyR: m.repetir,
    KeyD: m.aire,
    Escape: m.salir,
    ArrowLeft: () => m.elegir(-1),
    ArrowRight: () => m.elegir(1),
    Digit1: () => m.tocar('grave'),
    Digit2: () => m.tocar('abierto'),
    Digit3: () => m.tocar('seco'),
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const accion =
        e.code === 'Space' && (e.target === principal || !(e.target instanceof HTMLButtonElement))
          ? teclas.KeyE
          : teclas[e.code];
      if (!accion) return;
      e.preventDefault();
      if (!e.repeat) accion();
    },
    { signal },
  );
  campo.onpointerdown = e => {
    if (!panel.open || e.button !== 0 || e.isPrimary === false) return;
    e.preventDefault();
    m.raton(e.clientX, e.clientY);
  };
  // Los botones nativos conservan su click de teclado y tecnologías
  // de apoyo. El click que sigue a un puntero ya atendido se descarta.
  principal.onpointerdown = e => {
    if (!panel.open || e.button !== 0 || e.isPrimary === false) return;
    e.preventDefault();
    m.tocar();
  };
  principal.onclick = e => {
    if (!e.detail) m.tocar();
  };
}
