/** Fonda imaginaria del Pozo. Tras el zaguán quedan la mesa de naipes
 * y el baúl. El patio atraviesa la casa hasta la sala que mira al mar. */
type Punto = { x: number; z: number };
export const POSTIGO = { x: 2.091, z: 10.032 };
export const NAIPES = { x: 3.162, z: -0.079, ancho: 1.858, fondo: 1.729, lado: -2.461, hasta: 1.838 };
export const RINCONES_FONDA = [
  { x: -1.933, z: 0.653, cx: -3.418, cz: 0.513 },
  { x: 1.647, z: 0.275, cx: NAIPES.x, cz: NAIPES.z },
  { x: -3.968, z: -3.979, cx: -5.597, cz: -4.431 },
  { x: -0.373, z: -6.237, cx: 0.184, cz: -7.579 },
  { x: 2.841, z: -5.371, cx: 2.96, cz: -6.862 },
  { x: 3.655, z: -3.583, cx: 5.041, cz: -4.383 },
] as const;
const franjas = [
  [-6.812, -5.557, -1.387, 1.517],
  [-5.557, -2.717, -4.126, 3.897],
  [-2.717, -1.632, -1.029, 1.029],
  [-1.632, 1.791, -2.157, 1.871],
  [1.791, 2.8, -1.017, 1.017],
];
export function sueloFonda(x: number, z: number) {
  return franjas.some(([a, b, l, r]) => z >= a && z <= b && x >= l && x <= r);
}
// Si una jamba corta la diagonal, entrar en el vano antes de cruzarla.
// Todas las franjas se solapan a lo largo del corredor central.
export function rutaFonda(a: Punto, b: Punto): Punto[] {
  if (!sueloFonda(a.x, a.z) || !sueloFonda(b.x, b.z)) return [];
  if (a.z === b.z) return [b];
  const dx = (b.x - a.x) / (b.z - a.z);
  const lineal = franjas.every(([z0, z1, l, r]) => {
    const ini = Math.max(z0, Math.min(a.z, b.z)),
      fin = Math.min(z1, Math.max(a.z, b.z));
    if (fin <= ini) return true;
    const x0 = a.x + dx * (ini - a.z),
      x1 = a.x + dx * (fin - a.z);
    return Math.min(x0, x1) >= l - 1e-8 && Math.max(x0, x1) <= r + 1e-8;
  });
  if (lineal) return [b];
  const pasos: Punto[] = [];
  const eje = Math.max(-0.848, Math.min(0.848, (a.x + b.x) * 0.5));
  if (a.x !== eje) pasos.push({ x: eje, z: a.z });
  if (b.x !== eje) pasos.push({ x: eje, z: b.z });
  pasos.push(b);
  return pasos;
}
