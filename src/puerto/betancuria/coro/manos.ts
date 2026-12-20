import type { VozBarro } from '../../../sistemas/VozBarro';
import type { mesa } from './mesa';

const cambios: Record<string, number> = {
  ArrowDown: -1,
  ArrowLeft: -1,
  KeyS: -1,
  KeyA: -1,
  ArrowRight: 1,
  ArrowUp: 1,
  KeyD: 1,
  KeyW: 1,
};
type Banco = Pick<ReturnType<typeof mesa>, 'marco' | 'enPajaro' | 'vaso'>;

export function moverArena(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  quitar: HTMLButtonElement,
  mas: HTMLButtonElement,
  j: VozBarro,
  banco: Banco,
  pintar: () => void,
  actuar: () => void,
  pausa: () => void,
  ayuda: () => void,
  repetir: () => void,
  cerrar: () => void,
) {
  let dedo: number | undefined,
    nodo: HTMLElement | undefined,
    tecla = '';
  let repetirArena = 0,
    espera = 0;
  let inicio = 0,
    primero = 0,
    x = 0,
    distancia = 0;
  function soltar() {
    const id = dedo,
      el = nodo;
    nodo = dedo = undefined;
    repetirArena = espera = 0;
    tecla = '';
    if (id !== undefined && el?.hasPointerCapture?.(id)) el.releasePointerCapture(id);
  }
  const capturar = (e: PointerEvent, p: HTMLElement) => {
    e.preventDefault();
    dedo = e.pointerId;
    nodo = p;
    p.setPointerCapture(dedo);
  };
  function mover(signo: number) {
    j.mover(signo);
    pintar();
    if (j.coincide) repetirArena = 0;
  }
  function pulsar(signo: number) {
    espera = 0.287;
    repetirArena = signo;
    mover(signo);
  }
  function permitido(e: PointerEvent) {
    return panel.open && !j.pausa && dedo === undefined && !tecla && e.button === 0 && e.isPrimary !== false;
  }
  for (const [b, d] of [
    [mas, 1],
    [quitar, -1],
  ] as const) {
    b.onpointerdown = e => {
      if (!j.afinando || !permitido(e)) return;
      capturar(e, b);
      pulsar(d);
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        e => {
          if (e.pointerId === dedo && b === nodo) soltar();
        };
    b.onclick = e => {
      if (!e.detail && panel.open && j.afinando && !j.pausa && !tecla && dedo === undefined) mover(d);
    };
  }
  function teclas(e: KeyboardEvent) {
    if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.code,
      activar = k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || e.key === 'Enter' || e.key === ' ';
    if (activar && e.repeat) {
      e.preventDefault();
      return;
    }
    if (k in cambios) {
      e.preventDefault();
      if (!tecla && !e.repeat && dedo === undefined && !j.pausa && j.afinando) {
        tecla = k;
        pulsar(cambios[k]);
      }
      return;
    }
    if (/^(Digit|Numpad)[123]$/.test(k)) {
      e.preventDefault();
      if (!e.repeat && dedo === undefined && !tecla) {
        j.tocar(Number(k.at(-1)) - 1);
        pintar();
      }
      return;
    }
    if (
      ['KeyE', 'KeyR', 'KeyP', 'KeyG', 'KeyH', 'Escape'].includes(k) ||
      (activar && !(e.target instanceof HTMLButtonElement))
    ) {
      e.preventDefault();
      if (e.repeat) return;
      soltar();
      if (k === 'Escape') cerrar();
      else if (k === 'KeyR') repetir();
      else if (k === 'KeyH') ayuda();
      else if (k === 'KeyP') pausa();
      else if (k === 'KeyG' && j.afinando) {
        j.escuchar();
        pintar();
      } else if (k !== 'KeyG') actuar();
    }
  }
  window.addEventListener('keydown', teclas, { signal });
  window.addEventListener(
    'keyup',
    e => {
      if (e.code === tecla) soltar();
    },
    { signal },
  );
  campo.onpointerdown = e => {
    if (e.target !== campo || !permitido(e) || j.cantando) return;
    capturar(e, campo);
    primero = j.arena;
    x = e.clientX;
    inicio = e.clientY;
    distancia = 0;
  };
  function deslizar(e: PointerEvent, fin: boolean) {
    if (!panel.open || j.pausa || dedo !== e.pointerId || nodo !== campo) return;
    const dy = inicio - e.clientY;
    distancia = Math.max(distancia, Math.hypot(e.clientX - x, dy));
    if (!j.afinando) {
      if (fin && distancia < 18) j.tocar(banco.vaso(e.clientX, e.clientY));
    } else if (distancia >= 5) {
      const n = primero + dy / Math.max(131, banco.marco().k * 1.973);
      j.ajustar(n);
    } else if (fin) {
      if (banco.enPajaro(x, inicio)) j.escuchar();
      else if (Math.abs(x - banco.marco().x) < 0.683 * banco.marco().k) actuar();
      else j.mover(inicio < banco.marco().y ? 1 : -1);
    }
    pintar();
  }
  campo.onpointermove = e => deslizar(e, false);
  campo.onpointerup = e => {
    if (e.pointerId !== dedo || nodo !== campo) return;
    deslizar(e, true);
    soltar();
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo && nodo === campo) soltar();
  };
  return {
    soltar,
    actualizar(dt: number) {
      if (repetirArena && j.afinando && !j.pausa) {
        espera -= dt;
        if (espera <= 0) {
          mover(repetirArena);
          espera += 0.067;
        }
      }
    },
  };
}
