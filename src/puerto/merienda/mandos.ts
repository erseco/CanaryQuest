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
export function equilibrar(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  j: Merienda,
  m: Mandos,
) {
  let dedo: number | undefined;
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
    const id = dedo;
    dedo = undefined;
    teclas.clear();
    j.soltar();
    if (id !== undefined && campo.hasPointerCapture?.(id)) campo.releasePointerCapture?.(id);
  }
  function mostrar() {
    const lado = j.andando || (j.guia && j.fase === 'listo') ? j.corregir : 0;
    for (const [i, b] of lados.entries()) {
      b.hidden = j.pausa || j.enMeta;
      b.classList.toggle('avisa', lado === (i ? 1 : -1));
      b.classList.toggle('baja', Math.sign(j.ladoActivo) === (i ? 1 : -1));
    }
  }
  function empujar(x: number) {
    const f = (x - caja.left) / Math.max(1, caja.width) - 0.5;
    j.apoyar(Math.sign(f) * Math.min(1, Math.max(0, (Math.abs(f) - 0.025) * 4.56)));
  }
  campo.onpointerdown = e => {
    if (!panel.open || dedo !== undefined || j.pausa || e.button !== 0 || j.enMeta) return;
    e.preventDefault();
    soltar();
    dedo = e.pointerId;
    caja = campo.getBoundingClientRect();
    campo.setPointerCapture(dedo);
    if (j.guia || e.target === lados[0] || e.target === lados[1])
      j.apoyar(e.clientX < caja.left + caja.width * 0.5 ? -1 : 1);
    else empujar(e.clientX);
    m.actualizar();
  };
  campo.onpointermove = e => {
    if (e.pointerId === dedo && !j.guia && !j.pausa && !j.enMeta) {
      empujar(e.clientX);
      m.actualizar();
    }
  };
  campo.onpointerup = e => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
    if (campo.hasPointerCapture?.(e.pointerId)) campo.releasePointerCapture?.(e.pointerId);
    j.apoyar(0);
    m.actualizar();
  };
  campo.onlostpointercapture = campo.onpointercancel = e => {
    if (e.pointerId === dedo) {
      soltar();
      m.actualizar();
    }
  };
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
