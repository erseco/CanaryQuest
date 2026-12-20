import { bocas, type BancoDeGueldes } from '../../../sistemas/BancoDeGueldes';
type Acciones = {
  accion: () => void;
  pausar: () => void;
  guia: () => void;
  volver: () => void;
  cerrar: () => void;
  sonar: (k: number) => void;
  pez: (x: number) => number | undefined;
  libre: () => boolean;
  punto: (x: number, y: number) => { x: number; s: number };
};

export function timon(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  principal: HTMLButtonElement,
  signal: AbortSignal,
  j: BancoDeGueldes,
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
    ultimo: number | undefined,
    desfase = 0;
  function soltar() {
    dedo = undefined;
    ultimo = undefined;
    desfase = 0;
    teclas.clear();
    j.soltar();
  }
  function orientar() {
    let x = 0,
      y = 0;
    for (const tecla of teclas) {
      const [a, b] = direcciones[tecla];
      x += a;
      y += b;
    }
    j.rumbo(x, y);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const codigo = e.code;
      if (f.libre() && /^(Digit|Numpad)[1-5]$/.test(codigo)) {
        e.preventDefault();
        if (!e.repeat && !j.pausa) f.sonar(Number(codigo.slice(-1)) - 1);
        return;
      }
      const accion =
        codigo === 'Space' && (e.target === principal || !(e.target instanceof HTMLButtonElement))
          ? f.accion
          : ordenes[codigo];
      if (accion) {
        e.preventDefault();
        if (!e.repeat) accion();
        return;
      }
      if (!direcciones[codigo] || j.pausa || f.libre()) return;
      e.preventDefault();
      if (j.guia || j.final || e.repeat) return;
      if (j.parte === 'lista') f.accion();
      if (!j.nadando) return;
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

  function tocarPez(x: number) {
    const n = f.pez(x);
    if (n !== undefined && n !== ultimo) f.sonar(n);
    ultimo = n;
  }
  campo.onpointerdown = e => {
    if (!panel.open || j.pausa || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    if (!f.libre() && (j.guia || j.final || j.parte === 'respiro')) {
      f.accion();
      return;
    }
    dedo = e.pointerId;
    campo.setPointerCapture(dedo);
    ultimo = undefined;
    if (f.libre()) {
      tocarPez(e.clientX);
      return;
    }
    if (!j.nadando) f.accion();
    const p = f.punto(e.clientX, e.clientY);
    desfase = 0;
    // Con dos aros se puede guiar cualquiera de las mitades.
    const canal = j.siguiente;
    const cerca = bocas(canal).find(x => Math.abs(p.x - x) < 0.817);
    if (cerca !== undefined && Math.abs(j.distancia - p.s) < 0.977) desfase = p.x - canal.x;
    else if (Math.abs(p.s) < 1.164 && j.abrir && Math.abs(Math.abs(p.x - j.x) - j.hueco) < 0.611)
      desfase = Math.sign(p.x - j.x) * j.hueco;
    j.apuntar(p.x - desfase);
  };
  function mover(e: PointerEvent) {
    if (e.pointerId !== dedo || j.pausa || !panel.open) return;
    if (f.libre()) tocarPez(e.clientX);
    else j.apuntar(f.punto(e.clientX, e.clientY).x - desfase);
  }
  campo.onpointermove = mover;
  campo.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    mover(e);
    dedo = undefined;
    ultimo = undefined;
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar };
}
