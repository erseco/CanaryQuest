import type { Rincon, Suelo } from '../../data/pueblos';
import { GAROE } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

export const INICIO = { x: -28.743, z: -0.667 };
export const SALIDA = { x: -29.731, z: 16.7 };
export const PATIO = 7.925,
  CURVA = 4.658,
  PIE = 1.42,
  TARIMA = 2.875;
export const TIL = { x: 12.36, z: 8.35 };

/** Desde el patio se bordea la loma en dirección ENE y se gira al SE.
 * En el fondo, las gradas del sur suben al til y el ramal NE lleva a las albercas. */
export type Punto = [number, number];
export const BAJADA: Punto[] = [
  [-23.8, -1.89],
  [-21.45, -2.423],
  [-18.631, -3.645],
  [-14.241, -6.29],
  [-8.355, -8.51],
  [-3.61, -10.43],
  [-0.941, -11.077],
  [1.729, -11.274],
  [3.58, -10.916],
  [5.41, -9.491],
  [8.082, -6.21],
  [10.327, -3.137],
  [11.051, -1.661],
];
export const RAMAL: Punto[] = [
  [10.803, -2.477],
  [13.62, -2.937],
  [15.917, -4.245],
  [18.256, -6.892],
  [21.803, -8.32],
  [24.211, -9.398],
];
const tramo = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export function cota(x: number, z: number) {
  if (x < 1.37) return PATIO + (CURVA - PATIO) * tramo(x, -21.426, -1.94);
  const diagonal = (x - 3.63 + z + 11.342) * Math.SQRT1_2;
  return (
    CURVA +
    (PIE - CURVA) * tramo(diagonal, 1.61, 9.12) * tramo(x, 1.37, 3.25) +
    (TARIMA - PIE) * tramo(z, -0.668, 3.376)
  );
}

function banda(puntos: Punto[], radio: number) {
  const losas: Suelo[] = [];
  for (let i = 1; i < puntos.length; i++) {
    const [x, z] = puntos[i - 1],
      [u, v] = puntos[i],
      n = Math.ceil(Math.max(Math.abs(x - u), Math.abs(z - v)) / 0.724);
    for (let j = 0; j < n; j++) {
      const a = x + ((u - x) * j) / n,
        b = z + ((v - z) * j) / n;
      losas.push({ r: [a - radio, b - radio, a + radio, b + radio] });
    }
  }
  return losas;
}
export const SUELOS: Suelo[] = [
  { r: [-31.437, -2.947, -28.217, 17.92] },
  { r: [-29.573, -3.12, -23.134, 1.24] },
  { r: [-26.507, -0.193, -23.317, 6.239] },
  ...banda(BAJADA, 1.13),
  { r: [9.895, -3.44, 12.19, 4.35] },
  { r: [7.94, 3.74, 14.971, 6.133] },
  { r: [8.232, 5.821, 10.786, 10.119] },
  ...banda(RAMAL, 1.01),
  { r: [18.4, -9.348, 21.926, -5.719] },
  { r: [21.672, -10.376, 25.9, -7.664] },
];
export type Motivo = keyof typeof GAROE;
const ver = (motivo: Motivo, x: number, z: number, a: number, b: number, c: number): Rincon => {
  const { nombre, texto, reverso } = GAROE[motivo];
  return {
    x,
    z,
    nombre,
    texto,
    reverso,
    vista: 0,
    detalle: { tema: 'garoe', motivo, x: a, y: b, z: c, segunda: Math.PI },
  };
};
export const PARADAS = [
  ver('centro', -25.151, 2.77, -24.347, 9.385, 4.459),
  ver('lomas', -11.649, -7.318, -11.94, 7.067, -9.264),
  ver('herrerillo', 0.528, -11.107, 0.495, 5.481, -13.213),
  ver('bocas', 11.045, -1.587, 13.964, 1.842, -0.38),
  ver('arbol', 12.649, 4.768, TIL.x, 5.892, TIL.z),
  ver('hoja', 9.57, 8.392, 10.374, 5.274, 7.433),
  ver('agua', 19.948, -6.676, 20.36, 1.151, -3.67),
  ver('rana', 23.986, -8.137, 24.345, 1.21, -6.17),
  ver('vuelta', 25.127, -9.983, 23.134, 2.342, -10.953),
];
export function siguienteGaroe(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  const j =
    i >= 0
      ? (i + 1) % PARADAS.length
      : x < -22.6
        ? 0
        : x < -10.735
          ? 1
          : x < 2.16
            ? 2
            : x > 22.19
              ? z < -9.83
                ? 8
                : 7
              : x > 14.83 && z < 0
                ? 6
                : z > 6.15
                  ? 5
                  : z > 0.931
                    ? 4
                    : 3;
  return GAROE[PARADAS[j].detalle!.motivo as Motivo];
}
