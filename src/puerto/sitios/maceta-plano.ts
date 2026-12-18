import type { Suelo } from '../../data/pueblos';
import { franjas, type Punto } from './vasos-plano';

/** El vaso grande presenta su lado largo al oleaje. La Y central separa
 * los dos charcos menores del lado de tierra. Contornos propios, a escala
 * de la maqueta. Las cotas no son profundidades de baño reales. */
export const CHARCOS: Punto[][] = [
  [[-88.48, -0.75], [-87.74, -1.65], [-86.35, -2.01], [-85.25, -2.81],
    [-83.85, -3.27], [-80.41, -3.31], [-78.81, -3.01], [-77.54, -2.49],
    [-77.81, -1.16], [-76.86, 0.05], [-76.93, 1.75], [-77.71, 2.19],
    [-79.15, 2.06], [-81.6, 2.08], [-82.89, 2.55], [-83.66, 2.27],
    [-84.37, 1.88], [-87.82, 1.49], [-88.61, 0.89]],
  [[-88.91, 2.97], [-88.22, 2.23], [-87.63, 2.12], [-84.98, 2.47],
    [-83.81, 3.06], [-83.43, 4.1], [-84.38, 6.51], [-85.49, 7.7],
    [-87.07, 8.15], [-88.28, 7.77], [-88.96, 5.84]],
  [[-82.67, 4.02], [-81.64, 3.87], [-79.61, 3.91], [-78.65, 4.49],
    [-78.65, 5.75], [-79.6, 6.98], [-82.1, 7.19], [-83.28, 6.8], [-83.11, 5.37]],
];
export const ORILLA = 0.4, DESCANSO = 0.92, PASEO = 2.58, TERRAZA = 2.94;

export const SOLARIUM: Punto[] = [
  [-89.84, 0.58], [-89.08, -1.39], [-87.4, -2.27], [-85.57, -3.29], [-83.99, -3.67],
  [-80.4, -3.71], [-78.37, -3.34], [-76.41, -2.89], [-76.41, 4.6], [-73.96, 4.6],
  [-73.96, 8.81], [-85.87, 8.81], [-88.71, 8.45], [-89.7, 6.72],
];

export const SUELOS_MACETA: Suelo[] = [
  { r: [-87.7, 2.46, -76.68, 8.44], y: ORILLA },
  { r: [-78.1, 4.6, -74.11, 8.44], y: ORILLA },
  { r: [-76.4, 3.4, -74.11, 4.6], y: DESCANSO, y2: ORILLA },
  { r: [-76.4, -2.52, -71.55, 3.4], y: DESCANSO },
  { r: [-73.8, 3.4, -71.55, 11], y: DESCANSO, y2: PASEO },
  { r: [-87.25, 11, -67.85, 14.8], y: PASEO },
  { r: [-71.28, 4.45, -67.85, 11.08], y: PASEO },
  { r: [-67.85, 4.65, -62, 7.44], y: PASEO, y2: 0.4, eje: 'x' },
  { r: [-67.85, 10.77, -66.31, 12.38], y: PASEO, y2: TERRAZA, eje: 'x' },
  { r: [-66.31, 8.45, -62.16, 14.66], y: TERRAZA },
];
export const VALLAS_MACETA: Suelo['r'][] = [
  ...CHARCOS.flatMap(franjas),
  [-86.12, 10.96, -83.88, 11.9],
  [-81.12, 10.96, -78.88, 11.9],
  [-83.2, 10.96, -81.8, 11.94], // arriates entre los bancos
  [-78.22, 10.96, -77.06, 11.94],
  [-66.68, 8.4, -62.98, 10.68], // mesas y pies de las dos pérgolas
  [-66.68, 12.48, -62.98, 14.74],
  [-87.74, 7.8, -85.37, 8.5], // el parapeto alcanza también el margen de la losa
  [-76.64, -1.75, -76.16, 1.63], // escalas
];

/** Vaciar también bajo los bordes entre terrazas, donde el algoritmo
 * de terreno interpola con la cota más alta del paseo superior. */
export function rebajarMaceta(x: number, z: number, y: number) {
  if (x >= -91.5 && x <= -69.1 && z >= -5.7 && z <= 11.66) return Math.min(y, -1.32);
  // Al otro lado de la baranda la terraza queda sobre el camino al pozo.
  // Los triángulos del talud no pueden atajar de una cota a la otra.
  if (x > -69.1 && x < -59 && z > 1.1 && z < 9.71)
    return Math.min(y, 0.22 + Math.max(0, -62 - x) * ((PASEO - ORILLA) / 5.85));
  return y;
}
