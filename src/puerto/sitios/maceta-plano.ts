import type { Suelo } from '../../data/pueblos';
import { franjas, huecosDeVasos, type Punto } from './vasos-plano';

import { CHARCOS } from '../../data/charcos';

export { CHARCOS };

export const ORILLA = 0.4, DESCANSO = 0.92, PASEO = 2.58, TERRAZA = 2.94;

export const BORDES = [ORILLA, ORILLA, ORILLA];
export const huecoMaceta = huecosDeVasos(CHARCOS, BORDES);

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
