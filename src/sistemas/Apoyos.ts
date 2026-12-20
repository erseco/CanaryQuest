export const BANDERIN = 'banderin-de-joapira';

/** Huellas de un ejercicio cooperativo, no puntuación de una luchada.
 * El eje X va hacia la derecha de la pantalla y Z hacia la grada abierta. */
export const SERIES: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  [
    [1.87, 0.11],
    [0.065, -1.89],
    [-1.85, 0.137],
    [0, 1.67],
  ],
  [
    [-1.54, -0.715],
    [1.68, -0.613],
    [0.179, 1.594],
    [-1.592, 0.094],
    [0.65, -1.578],
  ],
  [
    [0.964, 1.359],
    [-1.321, -0.963],
    [1.55, -0.481],
    [-1.337, 1.062],
    [-0.182, -1.569],
    [0.188, 0.286],
  ],
];

export function marcaDeBrega(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < TOTAL ? n : undefined;
}
export const TOTAL = SERIES.reduce((s, pasos) => s + pasos.length, 0);
