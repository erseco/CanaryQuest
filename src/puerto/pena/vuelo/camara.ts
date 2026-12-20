import * as T from 'three';
import type { PuntoAire, VueloCernicalo } from '../../../sistemas/VueloCernicalo';
const { min, max, sin, cos, hypot, PI, atan } = Math;
const { lerp, smoothstep: suave } = T.MathUtils;
export type Marco = { x: number; y: number; w: number; h: number };
export const RUMBO = -0.711;
const frente = sin(RUMBO),
  norte = cos(RUMBO);
export function cotaAire(s: number) {
  return 4.938 - 23.973 * suave(s, -4.711, 72.327) - 0.529 * suave(s, 68, 85);
}
/** Misma orientación que el llano de El Golfo. Conservar la derecha
 * del jugador al bajar y al remontar la costa. */
export function mundo(p: PuntoAire, v = new T.Vector3()) {
  return v.set(20.41 + p.s * frente + p.x * norte, cotaAire(p.s), -18.483 - p.s * norte + p.x * frente);
}
const vistas = [
  [-0.806, 0.573, 5.464],
  [-0.816, 0.552, 5.492],
  [0.063, 1.016, 8.379],
  [-1.071, 0.79, 8.162],
];
export const acercar = (j: VueloCernicalo) => (j.reducido ? Number(j.vista) : suave(j.tiempoVista, 0, 1.418));
export const saludo = (j: VueloCernicalo) => suave(j.presentacion, 0, 1);
export function ojo() {
  const camara = new T.PerspectiveCamera(55, 1, 0.083, 204);
  const foco = new T.Vector3(),
    v = new T.Vector3();
  const punto = new T.Vector2(),
    rayo = new T.Raycaster();
  let w = 1,
    h = 1;
  function colocar(j: VueloCernicalo, ancho: number, alto: number, m: Marco) {
    w = ancho;
    h = alto;
    const u = acercar(j),
      i = max(0, j.vistos - 1),
      vuelta = vistas[i];
    const a = lerp(RUMBO, vuelta[0], u);
    const baja = suave(j.s, 36, 68);
    const arranque = saludo(j);
    const frenar = j.freno * (1 - arranque);
    const inclinacion = lerp(
      0.491 + 0.192 * sin(PI * suave(j.s, -9, 80)) + 0.091 * baja + 0.424 * frenar - 0.163 * arranque,
      vuelta[1],
      u,
    );
    const k = min(m.w * 0.934, m.h * 1.615);
    const f = max(h * 0.383, min(0.806 * k, (1.27 - 0.267 * u) * m.h));
    const d =
      lerp(5.591 - 2.547 * arranque + 0.862 * frenar, vuelta[2], u) + max(0, f / max(1, 0.782 * m.w) - 1) * 2.693;
    const dy = lerp(0.148 - 0.127 * frenar - 0.106 * arranque, i < 2 ? 0.006 : -0.204, u) * m.h;
    const dx = (u * (i < 2 ? 0.169 : 0.015) + arranque * 0.101) * m.w;
    mundo(j, foco);
    camara.position.set(
      foco.x - d * sin(a) * cos(inclinacion),
      foco.y + d * sin(inclinacion),
      foco.z + d * cos(a) * cos(inclinacion),
    );
    camara.fov = (360 * atan((0.5 * alto) / f)) / PI;
    camara.lookAt(foco);
    camara.setViewOffset(ancho, alto, ancho * 0.5 - m.x - dx, alto * 0.5 - m.y - dy, ancho, alto);
    camara.updateMatrixWorld(true);
  }
  function proyectar(p: PuntoAire, desnivel = 0) {
    mundo(p, v);
    v.y += desnivel;
    v.project(camara);
    return { x: (1 + v.x) * w * 0.5, y: (1 - v.y) * h * 0.5, detras: v.z > 1 };
  }
  // El dedo apunta a una cota que va descendiendo junto al ave.
  // Se busca el cruce más cercano sobre la curva de vuelo.
  function tocar(j: VueloCernicalo, px: number, py: number) {
    const q = proyectar(j.meta, -0.614);
    if (!j.libre && !q.detras && hypot(q.x - px, q.y - py) < max(27, min(w, h) * 0.081)) return j.meta;
    rayo.setFromCamera(punto.set((px * 2) / w - 1, 1 - (py * 2) / h), camara);
    const { origin: o, direction: d } = rayo.ray;
    const s0 = (o.x - 20.41) * frente - (o.z + 18.483) * norte;
    const ds = d.x * frente - d.z * norte;
    let a = 0,
      b = 52;
    for (let i = 0; i < 18; i++) {
      const l = 0.5 * (a + b);
      if (o.y + l * d.y > cotaAire(s0 + l * ds) - 0.614) a = l;
      else b = l;
    }
    const l = min(26, b);
    return { s: s0 + l * ds, x: (o.x + l * d.x - 20.41) * norte + (o.z + l * d.z + 18.483) * frente };
  }
  return { camara, colocar, proyectar, tocar };
}

/** La flecha se queda en el borde de la zona libre de texto. */
export function indicar(p: { x: number; y: number; detras: boolean }, m: Marco) {
  const a = p.detras ? -1 : 1;
  const x = a * (p.x - m.x),
    y = a * (p.y - m.y);
  const k = max(Math.abs(x) / max(1, m.w * 0.5 - 23), Math.abs(y) / max(1, m.h * 0.5 - 24), p.detras ? 2 : 1);
  return { x: m.x + x / k, y: m.y + y / k, mostrar: k > 1, angulo: Math.atan2(y, x) };
}
