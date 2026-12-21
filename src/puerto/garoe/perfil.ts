import * as T from 'three';
import { cota, PIE, SUELOS, TARIMA, TIL } from '../sitios/garoe-plano';

const { sin, cos, min, max, abs, hypot } = Math;
const r = T.MathUtils.smoothstep;
export const PILAS = [
  { x: 20.349, z: -3.799, a: 1.877, b: 1.653 },
  { x: 24.414, z: -5.761, a: 1.495, b: 1.412 },
];
export function borde(x: number, z: number) {
  let d = Infinity;
  for (const {
    r: [a, b, c, e],
  } of SUELOS)
    d = min(d, max(0, a - x, x - c) ** 2 + max(0, b - z, z - e) ** 2);
  return Math.sqrt(d);
}
export function cuenco(x: number, z: number) {
  let d = Infinity;
  for (const p of PILAS) d = min(d, hypot((x - p.x) / p.a, (z - p.z) / p.b));
  return d;
}

/** Cota de la tierra. Las tarimas descansan sobre durmientes y el centro
 * de cada alberca se excava en la ladera por debajo de la lámina de agua. */
export function tierra(x: number, z: number, d = borde(x, z)) {
  const vaguada = r(hypot((x - TIL.x) * 0.91, z - TIL.z), 5.87, 6.827);
  const patio = (1 - r(x, -22.78, -21.89)) * r(x, -27.582, -26.994) * r(z, -0.74, -0.155);
  const repisa = r(x, 17.42, 18.272) * (1 - r(z, -5.572, -4.536));
  const tarima = r(z, 3.396, 3.728) * r(x, 5.51, 7.74);
  const vacio = cuenco(x, z);
  const bajo = 1 - r(vacio, 0.773, 1.448);
  const paso = cota(x, z) - 0.151 * max(patio, tarima, repisa);
  const hueco = PIE - 0.176 - 0.657 * (1 - r(vacio, 0.641, 1.233));
  const ladera =
    1.028 * sin(x * 0.195 + z * 0.213) +
    0.687 * cos(z * 0.178 - x * 0.13) +
    0.529 * cos(x * 0.548 + z * 0.329) +
    0.18 * sin(z * 1.257 + cos(x * 0.81));
  const pieTil = TARIMA - 0.162 - 0.078 * r(hypot(x - TIL.x, z - TIL.z), 0.43, 2.095) + ladera * 0.071;
  const lomo = 7.787 + 1.603 * sin(x * 0.137 + z * 0.17) + 2.249 * cos(z * 0.143 - x * 0.062) + ladera;
  const sur = r(z - 0.23 * x, 1.68, 13.553) * r(x, -25.23, -4.12);
  const corte = 0.77 * r(x, -25, -14) * (1 - r(x, 1.84, 8.64)) * r(z + 0.432 * x, -11.99, -8.618);
  const norte = r(-z + 0.156 * x, 15.46, 43.72);
  const calle = 1 - r(x, -28.687, -16.523);
  const alto =
    lomo +
    sur * 3.884 +
    calle * 2.087 -
    0.179 * max(0, x + 6.34) -
    6.354 * (1 - sur) * (1 - calle) +
    norte * (10.32 + 2.228 * sin(z * 0.264) + 0.135 * x) +
    r(x, 32, 63) * 6.37;
  // El camino corta el talud en la orilla alta y se abre al barranco por el norte.
  const curva = -10.96 + 0.429 * max(0, -x - 1.618) + 0.046 * max(0, x - 3);
  const meseta = (9.628 - 0.064 * (x + 15) + ladera + 0.598 * sin(z * 0.381 + x * 0.133)) * (1 - r(x, 3.98, 9.23));
  const monteSur = 9.684 + 1.516 * sin(x * 0.563 + z * 0.373) + ladera * 0.83;
  const pared = max(
    meseta * r(z, curva + 0.843, curva + 2.736),
    monteSur * r(z + 0.528 * x, 9.118, 13.853) * r(x, -4.28, 5.61),
  );
  const bajoTil = r(hypot((x - TIL.x) * 0.956, z - TIL.z), 5.353, 6.418);
  const falda = r(d, 0.808, 5.619 - corte * 3.743);
  const roca = (0.123 * sin(z * 2.67 + x * 0.971) + 0.264 * cos(x * 1.395 - z * 0.649)) * r(d, 0.71, 2.527);
  const monte = paso * (1 - falda) + (max(alto, pared) + roca) * falda;
  const peso = (1 - vaguada) * (1 - bajoTil) * r(z, 3.114, 4.228) * r(d, 0.532, 1.308);
  const v = monte * (1 - peso) + pieTil * peso;
  return v * (1 - bajo) + hueco * bajo;
}

function eje(este: boolean) {
  const e = [
    -126, -94, -81, -69, -60, -54, -49, -45, -42, -39, -37, -35, 35, 37, 39, 42, 45, 49, 54, 60, 69, 81, 94, 126,
  ];
  const cerca = este
    ? [-27.582, -26.994, -22.78, -21.89, -21.426, -1.94, 3.48, 4.62, 17.42, 18.272]
    : [-0.74, -0.668, -0.155, 3.376, 3.728];
  for (let i = -65; i <= 65; i++) {
    const u = i * 0.52;
    if (!cerca.some(a => abs(a - u) < 0.163) && (este || abs(u) < 17.9 || !(i % 3))) e.push(u);
  }
  return e.concat(cerca).sort((a, b) => a - b);
}
export const este = eje(true),
  sur = eje(false);
function alto(e: number[], x: number) {
  let a = 0,
    b = e.length - 1;
  while (a + 1 < b) {
    const m = (a + b) >> 1;
    if (e[m] < x) a = m;
    else b = m;
  }
  return b;
}
const ys = new Map<number, number>();
export function alturaVertice(i: number, j: number) {
  const k = i + j * este.length;
  if (!ys.has(k)) ys.set(k, tierra(este[i], sur[j]));
  return ys.get(k)!;
}
/** Misma diagonal que la malla, también donde el pasto ya queda lejos. */
export function suelo(x: number, z: number) {
  const i = alto(este, x),
    j = alto(sur, z),
    u = (x - este[i - 1]) / (este[i] - este[i - 1]),
    v = (z - sur[j - 1]) / (sur[j] - sur[j - 1]);
  return u + v <= 1
    ? alturaVertice(i - 1, j - 1) * (1 - u - v) + alturaVertice(i, j - 1) * u + alturaVertice(i - 1, j) * v
    : alturaVertice(i, j) * (u + v - 1) + alturaVertice(i, j - 1) * (1 - v) + alturaVertice(i - 1, j) * (1 - u);
}
