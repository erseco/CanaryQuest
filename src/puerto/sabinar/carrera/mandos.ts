import type { Caminero } from '../../../sistemas/Caminero';
import type { paisajeCaminero } from './maqueta';

const direcciones: Record<string, [number, number]> = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
};

export function mandos(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  actual: () => Caminero,
  vista: () => ReturnType<typeof paisajeCaminero>,
  accion: () => void,
  pausar: () => void,
  ayudar: () => void,
  volver: () => void,
  cerrar: () => void,
) {
  const teclas = new Set<string>();
  let dedo: { id: number; x: number; y: number; arrastra: boolean; salto: boolean } | undefined;
  let breve: { tiempo: number; x: number; z: number } | undefined;
  function soltar() {
    const id = dedo?.id;
    dedo = breve = undefined;
    if (id !== undefined && campo.hasPointerCapture?.(id)) campo.releasePointerCapture?.(id);
    teclas.clear();
    actual().soltar();
  }
  function caminar() {
    let x = 0,
      z = 0;
    for (const k of teclas) {
      x += direcciones[k][0];
      z += direcciones[k][1];
    }
    const d = vista().direccion(Math.sign(x), Math.sign(z));
    actual().caminar(d.x, d.z);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code,
        j = actual();
      if (direcciones[k]) {
        e.preventDefault();
        if (!e.repeat && !j.guia && j.activa) {
          if (dedo) soltar();
          breve = teclas.size ? undefined : { tiempo: j.t, ...j.ave };
          teclas.add(k);
          caminar();
        }
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyH') ayudar();
      else if (k === 'KeyR') volver();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (!teclas.delete(e.code)) return;
      caminar();
      const j = actual();
      if (!teclas.size && breve && j.libre && !j.guia && j.t - breve.tiempo < 0.068) {
        const u = vista().direccion(...direcciones[e.code]);
        j.tocar(breve.x + u.x * 0.358, breve.z + u.z * 0.358);
      }
      breve = undefined;
    },
    { signal },
  );
  function apuntar(e: PointerEvent) {
    const j = actual(),
      p = vista().apuntar(j, e.clientX, e.clientY);
    j.tocar(p.x, p.z, p.cerca);
  }
  campo.onpointerdown = e => {
    const j = actual();
    if (!panel.open || !j.libre || dedo || e.button !== 0) return;
    e.preventDefault();
    if (j.guia) {
      accion();
      return;
    }
    const q = vista().apuntar(j, e.clientX, e.clientY);
    const salto = (q.cerca && j.aTiro) || (j.tropiezo > 0.138 && q.cerca);
    soltar();
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastra: false, salto };
    campo.setPointerCapture(e.pointerId);
    if (salto) accion();
    else if (j.oculto && j.cerca && q.cerca) j.soltar();
    else apuntar(e);
  };
  campo.onpointermove = e => {
    if (!dedo || e.pointerId !== dedo.id || dedo.salto) return;
    dedo.arrastra ||= Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) >= 6;
    if (dedo.arrastra) apuntar(e);
  };
  campo.onpointerup = e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    const { arrastra, salto } = dedo;
    dedo = undefined;
    if (salto) return;
    const j = actual();
    // En un gesto rápido la última posición puede llegar directamente
    // en pointerup. También cuenta si termina dentro del aro.
    if (!arrastra) {
      if (j.libre && j.aTiro && vista().apuntar(j, e.clientX, e.clientY).cerca) accion();
      return;
    }
    // Soltar durante un arrastre sobre una roca pide el mismo salto
    // que E. Conservar hasta entonces el rumbo al otro lado del muro.
    if (j.libre && (j.aTiro || j.tropiezo > 0.088)) accion();
    j.soltar();
  };
  campo.onlostpointercapture = campo.onpointercancel = e => {
    if (e.pointerId === dedo?.id) soltar();
  };
  return soltar;
}
