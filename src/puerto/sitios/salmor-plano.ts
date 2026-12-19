import { GOLFO } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** El desvío nace entre el parterre y la baranda de la ensenada.
 * El segundo sendero termina en el cantil. Los roques quedan en el mar. */
export const MIRA = 1.105,
  PUNTA = 1.856;
export const SALMOR = { x: 101.22, z: 10.36 };
export const CANTIL = { x: 113.31, z: 7.437 };
export const CHICO = { x: 101.977, z: -35.87 };
export const GRANDE = { x: 119.074, z: -33.584 };

export const CALLE: Suelo[] = [
  { r: [85.94, 17.4, 88.4, 20.68], y: 0.4 },
  { r: [88.4, 17.4, 95.4, 20.68], y: 0.4, y2: MIRA, eje: 'x' },
];
export const GRAVA: Suelo[] = [
  { r: [95.4, 16.3, 103.75, 20.68], y: MIRA },
  { r: [96.6, 11.3, 107.2, 17.66], y: MIRA },
  { r: [98.66, 9.17, 105.13, 11.5], y: MIRA },
];
export const GIRO: Suelo[] = [
  { r: [107.2, 11.33, 110.85, 14.01], y: MIRA, y2: PUNTA, eje: 'x' },
  { r: [110.85, 8.52, 114.03, 14.01], y: PUNTA },
  { r: [112, 6.9, 114.9, 8.65], y: PUNTA },
];
export const SUELOS = [...CALLE, ...GRAVA, ...GIRO];
export const VALLAS: Suelo['r'][] = [
  [97.52, 10.96, 98.53, 13.94], // banco al oeste
  [103.294, 15.48, 104.49, 17.92], // respaldo al lado del camino de losas
  [99.92, 16.99, 102.642, 17.69], // cuerda hasta el paso
];

export const PARADAS: Rincon[] = [
  {
    ...GOLFO.paradaSalmor,
    x: 91.52,
    z: 18.43,
    vista: 1.041,
    detalle: { tema: 'ensenada', x: 80.35, z: 5.644, y: 2.387, segunda: 1.041 },
  },
  { ...GOLFO.salmor, ...SALMOR, vista: 0, cartel: true, detalle: { tema: 'salmor', ...SALMOR, y: MIRA, segunda: Math.PI / 2 } },
  { ...GOLFO.cantadal, ...CANTIL, vista: -1.52, detalle: { tema: 'cantadal', ...CANTIL, y: PUNTA, segunda: -0.202 } },
];
