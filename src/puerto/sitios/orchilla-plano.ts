import type { Suelo } from '../../data/pueblos';

/** El faro se asoma al oeste. Las distancias por el malpaís se acortan
 * más que los edificios. Cada recodo tiene su rellano antes de la rampa. */
export const LLEGADA = { x: -8.61, z: 1.84 };
export const MIRADA_INICIAL = { angulo: -0.329, distancia: 30.34 };
export const EJE_LINTERNA = 11.116;
export const HUECO = { centro: 2.348, radio: 0.673 };
export const TORRE = { x: -4.76, z: -9.19, y: 5.52 };
export const HITO = { x: -30.5, z: -31.5, y: 3.15 };
export const LAJIAL = { x: 25.425, z: 0.37, y: 4.261 };
export const MUELLE = { x: 47.8, z: 12.2, y: 0.46 };
const explanada: Suelo = { r: [-10.3, -20.6, 12, 2.4], y: TORRE.y };
const meridiano: Suelo[] = [
  { r: [-7.5, -24, -4.8, -20.6], y: 5.91, y2: TORRE.y },
  { r: [-7.5, -26.5, -4.8, -24], y: 5.91 },
  { r: [-17.2, -26.5, -7.5, -24], y: 5, y2: 5.91, eje: 'x' },
  { r: [-19.8, -26.5, -17.2, -24], y: 5 },
  { r: [-19.8, -30, -17.2, -26.5], y: 4.5, y2: 5 },
  { r: [-19.8, -32.4, -17.2, -30], y: 4.5 },
  { r: [-26.5, -32.4, -19.8, -30], y: HITO.y, y2: 4.5, eje: 'x' },
  { r: [-34.6, -35.3, -26.5, -27.1], y: HITO.y },
];

export const PISTA: Suelo[] = [
  { r: [12, -2.3, 17.6, 1.2], y: TORRE.y, y2: 4.76, eje: 'x' },
  { r: [17.6, -2.3, 21, 1.2], y: 4.76 },
  { r: [17.6, 1.2, 21, 4], y: 4.76, y2: 4.28 },
  { r: [17.6, 4, 21, 7.3], y: 4.28 },
  { r: [21, 4, 33, 7.3], y: 4.28, y2: 2.48, eje: 'x' },
  { r: [33, 4, 36.3, 7.3], y: 2.48 },
  { r: [33, 0.5, 36.3, 4], y: 2.22, y2: 2.48 },
  { r: [33, -2.8, 36.3, 0.5], y: 2.22 },
  { r: [36.3, -2.8, 43, 0.5], y: 2.22, y2: 1.18, eje: 'x' },
  { r: [43, -4, 52.8, 3.14], y: 1.18 },
  { r: [46.2, 3.14, 49.4, 8.6], y: 1.18, y2: MUELLE.y },
  { r: [44.8, 8.6, 50.8, 15.8], y: MUELLE.y },
];

export const SUELOS = [explanada, ...meridiano, ...PISTA];
export const VALLAS: [number, number, number, number][] = [
  [-3.4, -18.07, 2.65, -0.94], // casas de los torreros
  [-6.73, -11.22, -3.2, -7.16], // basa cuadrada de la torre
  [2.4, -7.79, 9.29, -0.93], // verja y dependencia al final del patio
  [5.1, -16.66, 9.34, -11.69], // cubierta del aljibe
  [-31.54, -32.87, -29.46, -30.13], // meridiano
  [45.7, -3.91, 51.54, -1.15], // sombrajo
  [43, 0.187, 45.785, 3.356], // barca varada
  [46.51, 11.84, 48.13, 12.77], // salvavidas
];
