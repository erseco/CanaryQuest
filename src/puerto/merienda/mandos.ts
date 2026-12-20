import type { Merienda } from '../../sistemas/Merienda';
import { MERIENDA as t } from '../../data/dialogos';
type Mandos = {
  accion: () => void;
  guia: () => void;
  repetir: () => void;
  salir: () => void;
  pausa: () => void;
  actualizar: () => void;
};

/** En el tramo rápido se puede deslizar el dedo de un lado al otro.
 * Por pasos solo la presión inicial da una orden, incluso al arrastrar. */
export function equilibrar(panel: HTMLDialogElement, campo: HTMLElement, signal: AbortSignal, j: Merienda, m: Mandos) {
  let dedo: number | undefined;
  // En tiempo real manda el último pulgar que tocó el campo.
  const apoyos = new Map<number, number>();
  let caja: DOMRect;
  const teclas = new Map<string, number>();
  const lados = [-1, 1].map(s => {
    const b = document.createElement('button');
    b.className = s < 0 ? 'babor' : 'estribor';
    b.setAttribute('aria-label', s < 0 ? t.izquierda : t.derecha);
    b.setAttribute('aria-keyshortcuts', s < 0 ? 'ArrowLeft' : 'ArrowRight');
    b.textContent = s < 0 ? '←' : '→';
    campo.append(b);
    b.onclick = e => {
      if (e.detail || !panel.open || j.pausa || j.enMeta) return;
      soltar();
      j.apoyar(s);
      j.apoyar(0);
      m.actualizar();
    };
    return b;
  });
  function soltar() {
    dedo = undefined;
    teclas.clear();
    j.soltar();
    for (const id of apoyos.keys()) if (campo.hasPointerCapture?.(id)) campo.releasePointerCapture(id);
    apoyos.clear();
  }
  function mostrar() {
    const lado = j.andando || (j.guia && j.fase === 'listo') ? j.corregir : 0;
    for (const [i, b] of lados.entries()) {
      b.hidden = j.pausa || j.enMeta;
      b.classList.toggle('avisa', lado === (i ? 1 : -1));
      b.classList.toggle('baja', Math.sign(j.ladoActivo) === (i ? 1 : -1));
    }
  }
  function fuerza(x: number) {
    const f = (x - caja.left) / Math.max(1, caja.width) - 0.5;
    return Math.sign(f) * Math.min(1, Math.max(0, (Math.abs(f) - 0.025) * 4.56));
  }
  campo.onpointerdown = e => {
    if (!panel.open || j.pausa || e.button !== 0 || j.enMeta || (j.guia && dedo !== undefined)) return;
    e.preventDefault();
    if (dedo === undefined) soltar();
    dedo = e.pointerId;
    caja = campo.getBoundingClientRect();
    campo.setPointerCapture(dedo);
    const valor =
      j.guia || e.target === lados[0] || e.target === lados[1]
        ? e.clientX < caja.left + caja.width * 0.5
          ? -1
          : 1
        : fuerza(e.clientX);
    apoyos.set(dedo, valor);
    j.apoyar(valor);
    m.actualizar();
  };
  campo.onpointermove = e => {
    if (!apoyos.has(e.pointerId) || j.guia || j.pausa || j.enMeta) return;
    const valor = fuerza(e.clientX);
    apoyos.set(e.pointerId, valor);
    if (e.pointerId === dedo) {
      j.apoyar(valor);
      m.actualizar();
    }
  };
  function levantar(id: number, cancelado = false) {
    if (!apoyos.delete(id)) return;
    if (campo.hasPointerCapture?.(id)) campo.releasePointerCapture(id);
    if (id !== dedo) return;
    dedo = [...apoyos.keys()].at(-1);
    if (cancelado) j.soltar();
    j.apoyar(dedo === undefined ? 0 : apoyos.get(dedo)!);
    m.actualizar();
  }
  campo.onpointerup = e => levantar(e.pointerId);
  campo.onlostpointercapture = campo.onpointercancel = e => levantar(e.pointerId, true);
  const direccion = (c: string) =>
    c === 'ArrowLeft' || c === 'KeyA' ? -1 : c === 'ArrowRight' || c === 'KeyD' ? 1 : 0;
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const c = e.code,
        s = direccion(c);
      if (s) {
        e.preventDefault();
        if (j.enMeta || j.pausa || e.repeat) return;
        if (dedo !== undefined) soltar();
        teclas.set(c, s);
        j.apoyar(s);
        m.actualizar();
        return;
      }
      if (e.repeat) return;
      if (c === 'KeyE' || (c === 'Space' && !(e.target instanceof HTMLButtonElement))) m.accion();
      else if (c === 'KeyH') m.guia();
      else if (c === 'KeyP') m.pausa();
      else if (c === 'KeyR') m.repetir();
      else if (c === 'Escape') m.salir();
      else return;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (!teclas.delete(e.code) || j.guia || j.enMeta || j.pausa) return;
      j.apoyar([...teclas.values()].at(-1) ?? 0);
      m.actualizar();
    },
    { signal },
  );
  return { soltar, mostrar };
}
