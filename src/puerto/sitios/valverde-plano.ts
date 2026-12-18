import type { Suelo } from '../../data/pueblos';

/** El atrio es la cota cero. La calle Pérez Galdós bordea la plaza por
 * el este y salva de una vez los desniveles de la escalinata y del soportal.
 * El trazado se acorta y los cambios de dirección se hacen en rellanos. */
export const MEDIA = 0.74;
export const ALTA = 3.24;
export const PALMAS: [number, number, number][] = [
  [-7.089, 9.91, 4.294], [0.42, 10.11, 3.99],
  [-9.42, 3.81, 3.65], [12.87, 2.45, 4.08],
];

/** Cada cruce se apoya en una meseta de la calle principal. */
export const PRINCIPAL: Suelo[] = [
  { r: [-16, -24, -12.5, -20], y: -3.2, y2: -2.36 },
  { r: [-16, -20, -12.5, -17.5], y: -2.36 },
  { r: [-16, -17.5, -12.5, -4], y: -2.36, y2: 0 },
  { r: [-16, -4, -12.5, -1] }, // cruce frente al Cabildo
  { r: [-16, -1, -12.5, 6], y: 0, y2: 1.28 },
  { r: [-16, 6, -12.5, 8], y: 1.28 },
  { r: [-16, 8, -12.5, 10.1], y: 1.28, y2: 1.936 },
  { r: [-16, 10.1, -12.5, 12.1], y: 1.936 },
  { r: [-16, 12.1, -12.5, 14], y: 1.936, y2: 2.4 },
  { r: [-16, 14, -12.5, 17.5], y: 2.4 }, // cruce alto
  { r: [-16, 17.5, -12.5, 23], y: 2.4, y2: 3.4 },
  { r: [-16, 23, -12.5, 26], y: 3.4 },
];

export const CALLES: Suelo[] = [
  { r: [-12.5, -4, -6, -1] }, // calle de la iglesia
  { r: [-28, 14, -16, 17.5], y: 4.4, y2: 2.4, eje: 'x' }, // calle de las Quinteras
  { r: [-36, 12, -28, 17.5], y: 4.4 }, // plazoleta de las Quinteras
  { r: [-12.5, -20, -0.5, -17.5], y: -2.36 }, // calle baja
  { r: [-3, -17.5, -0.5, -9], y: -2.36, y2: 0 }, // callejón que sube a la plaza
  { r: [-12.5, 23, -5, 26], y: 3.4 }, // entrada del instituto
];

export const BALDOSAS: Suelo[] = [
  { r: [-6, -9, 2, 3] }, // atrio de la iglesia
  { r: [-5.47, 3, 1.94, 8.52] }, // plaza baja
  { r: [2, 0.6, 17, 3] }, // paseo del mirador, al pie de la iglesia
  { r: [-10.2, 3.28, -7.42, 8.52], y: MEDIA }, // terraza intermedia
  { r: [-10.37, 9.5, 2.26, 12.42], y: ALTA }, // ante la casa consistorial
  { r: [2.26, 9.5, 4.94, 12.42], y: ALTA },
];

export const ESCALINATAS: Suelo[] = [
  { r: [-12.5, 6, -10.2, 8], y: 1.28, y2: MEDIA, eje: 'x' }, // escalinata de la plaza
  { r: [-7.42, 4.76, -5.47, 6.87], y: MEDIA, y2: 0, eje: 'x' },
  { r: [-12.5, 10.1, -10.37, 12.1], y: 1.936, y2: ALTA, eje: 'x' },
];

export const PEREZ: Suelo =
  { r: [2.26, 3, 4.94, 9.5], y: 0, y2: ALTA }; // Pérez Galdós

export const SUELOS = [...PRINCIPAL, ...CALLES, ...BALDOSAS, ...ESCALINATAS, PEREZ];

export const VALLAS: Suelo['r'][] = [
  [-5.193, -8.095, -3.807, -6.705], [-0.047, -8.036, 1.247, -6.764], // laureles del atrio
  [-6, -6.87, -5.2, -5.09], // banco de la iglesia
  [-0.28, 4.67, 1.53, 6.48], // árbol inclinado
  [-2.27, 7.64, -0.15, 8.54], // banco rojo
  [-8.91, 7.01, -7.44, 8.54], // yucas del descanso
  [-5.48, 3.02, -5.13, 4.61], [-5.48, 7.05, -5.13, 8.56], // remates del muro
  [-31.8, 11.81, -28.912, 12.21], // escalera adosada de las Quinteras
  [1.791, 3.08, 2.426, 9.56], // medianera de la cuesta
  [1.32, -4.5, 2.1, -1.5], // saliente de la torre
  ...PALMAS.map(([x, z]): Suelo['r'] => [x - 0.54, z - 0.54, x + 0.54, z + 0.54]),
];
