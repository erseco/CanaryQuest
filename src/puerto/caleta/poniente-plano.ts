import type { Suelo } from '../../data/pueblos';

/** z, dos cantos en x y altura de la losa. Al dibujar y al caminar se interpolan
 * exactamente los mismos perfiles. El este queda hacia el vaso grande. */
export type Seccion = [number, number, number, number];
export const ALTO = 0.94;
export const SUBIDA: Seccion[] = [
  [13.41, -12.1, -8.224, 0.1],
  [14.27, -11.72, -8.224, 0.315],
  [16.77, -11.069, -8.224, ALTO],
  [18.11, -10.538, -7.998, ALTO],
  [19.38, -10.03, -7.754, ALTO],
  [21.62, -9.026, -7.18, 0.1],
];
export const PUNTA: Seccion[] = [
  [22.7, -8.142, -6.376, 0.1],
  [23.38, -7.942, -6.176, 0.352],
  [27.24, -6.8, -5.034, 0.352],
];
export const SUMERGIDO: Seccion = [29.62, -6.096, -4.33, -0.994];
export function corte(a: Seccion, b: Seccion, u: number): Seccion {
  return a.map((v, i) => v + (b[i] - v) * u) as Seccion;
}
function pisadas(traza: Seccion[], izquierda: number, derecha: number) {
  const salida: Suelo[] = [];
  for (let i = 1; i < traza.length; i++) {
    const a = traza[i - 1],
      b = traza[i];
    const n = Math.ceil((b[0] - a[0]) / 0.59);
    for (let k = 0; k < n; k++) {
      const p = corte(a, b, k / n),
        q = corte(a, b, (k + 1) / n);
      salida.push({
        r: [Math.max(p[1], q[1]) + izquierda, p[0], Math.min(p[2], q[2]) - derecha, q[0]],
        eje: 'z',
        y: p[3],
        y2: q[3],
      });
    }
  }
  return salida;
}
export const PONIENTE: Suelo[] = [
  ...pisadas(SUBIDA, 0.421, 0.423),
  ...pisadas(PUNTA, 0.383, 0.226).map((s, i, v) => {
    if (i === v.length - 1) s.r[3] -= 0.091;
    return s;
  }),
  // Descansillo entre los dos peldaños de la punta y el final de la bajada.
  { r: [-8.52, 21.62, -4.272, 22.7], y: 0.1 },
];
