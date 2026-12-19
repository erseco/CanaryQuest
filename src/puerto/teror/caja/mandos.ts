import { DOMINGO as t } from '../../../data/dialogos';
import type { Domingo } from '../../../sistemas/Domingo';

interface Botones {
  panel: HTMLDialogElement;
  campo: HTMLElement;
  control: AbortController;
  jugador: () => Domingo;
  toque: (x: number, y: number) => void;
  accion: () => void;
  cerrar: () => void;
  pausar: () => void;
  ayudar: () => void;
  volver: () => void;
}
const direcciones: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };

export function mandosDelDomingo({
  panel,
  campo,
  control,
  jugador,
  toque,
  accion,
  cerrar,
  pausar,
  ayudar,
  volver,
}: Botones) {
  const teclas = new Map<string, number>();
  const opts = { signal: control.signal };
  const limpiar: (() => void)[] = [];
  const grupo = document.createElement('div');
  grupo.className = 'rumbo';
  panel.querySelector('.mandos')!.prepend(grupo);
  const pulsar = () => {
    let x = 0;
    for (const d of teclas.values()) x += d;
    jugador().mover(x);
  };
  let dedo: number | undefined;
  let pulsacion: { id: number; t: number; x: number } | undefined;
  function soltar() {
    dedo = pulsacion = undefined;
    teclas.clear();
    jugador().soltar();
    for (const quitar of limpiar) quitar();
  }
  function direccion(d: number) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', d < 0 ? t.izquierda : t.derecha);
    b.setAttribute('aria-keyshortcuts', d < 0 ? 'ArrowLeft A' : 'ArrowRight D');
    b.textContent = d < 0 ? t.izq : t.der;
    let id: number | undefined;
    limpiar.push(() => {
      id = undefined;
      b.classList.remove('pisado');
    });
    b.onpointerdown = e => {
      if (!jugador().jugando || jugador().guia || e.button !== 0 || id !== undefined) return;
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      id = e.pointerId;
      pulsacion = teclas.size ? undefined : { id, t: jugador().t, x: jugador().x };
      teclas.set(String(id), d);
      b.classList.add('pisado');
      pulsar();
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        e => {
          if (e.pointerId !== id) return;
          const cambiado = teclas.delete(String(id));
          b.classList.remove('pisado');
          id = undefined;
          if (!cambiado) return;
          pulsar();
          // Incluso un toque que empieza y acaba entre dos fotogramas da un paso.
          const j = jugador();
          if (e.type === 'pointerup' && pulsacion?.id === e.pointerId && !teclas.size && j.t - pulsacion.t < 0.075) {
            j.ir(pulsacion.x + d * 0.39);
          }
          pulsacion = undefined;
        };
    // Un lector de pantalla puede activar el botón sin un puntero.
    b.onclick = e => {
      if (e.detail === 0) jugador().ir(jugador().x + d * 0.694);
    };
    grupo.append(b);
  }
  direccion(-1);
  direccion(1);

  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      if (direcciones[k]) {
        e.preventDefault();
        if (!e.repeat && jugador().jugando && !jugador().guia) {
          dedo = pulsacion = undefined;
          teclas.set(k, direcciones[k]);
          pulsar();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || k === 'KeyW' || k === 'ArrowUp' || (k === 'Space' && !(e.target instanceof HTMLButtonElement)))
        accion();
      else if (k === 'Escape') cerrar();
      else if (k === 'KeyH') ayudar();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyR') volver();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code)) pulsar();
    },
    opts,
  );

  campo.onpointerdown = e => {
    if (!jugador().jugando || dedo !== undefined || e.button !== 0) return;
    e.preventDefault();
    soltar();
    dedo = e.pointerId;
    campo.setPointerCapture(e.pointerId);
    if (jugador().guia) accion();
    else toque(e.clientX, e.clientY);
  };
  campo.onpointerup = e => {
    if (dedo === e.pointerId) dedo = undefined;
  };
  campo.onlostpointercapture = campo.onpointercancel = e => {
    if (e.pointerId === dedo) soltar();
  };
  return { soltar, grupo };
}
