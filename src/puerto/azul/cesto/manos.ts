import type { Cesteria, Rumbo } from '../../../sistemas/Cesteria';
import type { Punto, Tiro } from './gestos';

const teclas: Record<string, Rumbo> = {
  ArrowUp: 0,
  KeyW: 0,
  ArrowRight: 1,
  KeyD: 1,
  ArrowDown: 2,
  KeyS: 2,
  ArrowLeft: 3,
  KeyA: 3,
};
const distancia = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
function parte(a: Punto, b: Punto, p: Punto) {
  const u = b.x - a.x,
    v = b.y - a.y;
  return Math.max(0, Math.min(1, ((p.x - a.x) * u + (p.y - a.y) * v) / (u * u + v * v || 1)));
}
/** Si el móvil agrupa varios movimientos el trazo aún atraviesa la flecha. */
function cruza(a: Punto, b: Punto, p: Punto, radio: number) {
  const u = parte(a, b, p);
  return Math.hypot(p.x - a.x - u * (b.x - a.x), p.y - a.y - u * (b.y - a.y)) <= radio;
}

export function manos(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  tiro: (n: number) => Tiro,
  actual: () => Cesteria,
  accion: () => void,
  pausar: () => void,
  ayudar: () => void,
  volver: () => void,
  cerrar: () => void,
  cambiar: () => void,
) {
  let dedo: number | undefined;
  let ultimo: Punto, comienzo: Punto, contacto: Punto;
  let usado = false,
    marca = 0;
  function soltar() {
    const id = dedo;
    dedo = undefined;
    actual().soltar();
    if (id !== undefined && campo.hasPointerCapture?.(id)) campo.releasePointerCapture(id);
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code,
        j = actual();
      if (k in teclas) {
        e.preventDefault();
        if (e.repeat && !j.fin) return;
        soltar();
        if (j.fin) j.girar(teclas[k] === 1 || teclas[k] === 2 ? 0.468 : -0.468);
        else j.pasar(teclas[k]);
        cambiar();
        return;
      }
      if (e.repeat) {
        if (k === 'KeyE' || k === 'Enter' || k === 'Space') e.preventDefault();
        return;
      }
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

  campo.onpointerdown = e => {
    if (!panel.open || e.button !== 0 || dedo !== undefined || e.isPrimary === false) return;
    const j = actual();
    if (!j.fin && !j.lista) return;
    e.preventDefault();
    dedo = e.pointerId;
    comienzo = ultimo = { x: e.clientX, y: e.clientY };
    usado = false;
    marca = j.paso;
    campo.setPointerCapture(dedo);
  };
  function mover(e: PointerEvent, levantar = false) {
    if (dedo !== e.pointerId || !panel.open) return;
    const j = actual(),
      p = { x: e.clientX, y: e.clientY };
    if (j.fin) {
      j.girar((p.x - ultimo.x) * 0.016);
      ultimo = p;
      return;
    }
    if (!j.lista || (!levantar && !usado && distancia(comienzo, p) < 5)) return;
    const { a, b, otra, radio } = tiro(j.paso);
    // Con poco alto, la punta de la vara entra en el botón de arriba
    // o de abajo. Al tirar de ella cuenta el sentido del gesto. Un toque
    // directo o una fila que enlaza varias flechas conserva todo el radio.
    const desdeVara = otra && !usado && distancia(comienzo, a) < distancia(comienzo, b)
      && distancia(comienzo, b) <= radio && distancia(comienzo, p) >= 5;
    const haciaMeta = !desdeVara || (p.y - comienzo.y) * Math.sign(b.y - otra.y) >= Math.min(5, Math.abs(b.y - comienzo.y));
    const cruzaMeta = haciaMeta && cruza(ultimo, p, b, radio);
    if (cruzaMeta && (!usado || distancia(contacto, p) > 0.29 * radio)) {
      // Un único movimiento puede empezar en una flecha y acabar en la
      // siguiente, incluso si el dispositivo omite los puntos intermedios.
      const fase = j.fase;
      usado = true;
      contacto = p;
      const enlazar = distancia(ultimo, b) <= radio && distancia(p, b) > radio;
      for (let i = 0; i < 2; i++) {
        j.pasar(j.guia);
        cambiar();
        if (fase !== j.fase || fase === 4 || (fase === 0 && j.paso % 4 === 0)) {
          soltar();
          break;
        }
        if (!enlazar || distancia(p, tiro(j.paso).b) > radio) break;
      }
    } else if (otra && levantar && marca === j.paso && distancia(p, otra) <= radio) {
      j.pasar(j.guia === 0 ? 2 : 0);
      cambiar();
    } else {
      const orientado = cruza(a, b, p, radio * 1.467);
      j.tensar(orientado ? parte(a, b, p) : 0);
    }
    ultimo = p;
  }
  campo.onpointermove = e => mover(e);
  campo.onpointerup = e => {
    if (dedo !== e.pointerId) return;
    mover(e, true);
    soltar();
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo) soltar();
  };
  return soltar;
}
