/** Zonas de sombra en el fondo del lago. Los recorridos están inventados.
 * Guardar la última piedra y las diatomeas comidas, nunca el tiempo
 * ni la posición transitoria durante el impulso. */
export type Sitio = { x: number; z: number };
export type Poza = {
  inicio: Sitio;
  salida: Sitio;
  comida: Sitio[];
  rocas: [x: number, z: number, r: number][];
  claros: [x: number, z: number, r: number, dx: number, dz: number, ritmo: number][];
};
export const FICHA = 'lamina-del-jameito';
export const BORDE_X = 4.687,
  BORDE_Z = 3.246,
  RADIO = 0.249;
export const POZAS: Poza[] = [
  {
    inicio: { x: -4.029, z: 2.477 },
    salida: { x: 4.052, z: -2.468 },
    comida: [
      { x: -3.498, z: -2.29 },
      { x: 2.633, z: 2.258 },
    ],
    rocas: [
      [-3.411, 0.034, 0.947],
      [-1.458, -2.841, 0.728],
      [-0.012, 2.909, 0.647],
      [0.948, -1.489, 0.761],
      [2.375, -0.191, 0.623],
      [4.63, 1.261, 0.542],
    ],
    claros: [[-0.672, -0.22, 0.912, 0.211, 1.746, 1.054]],
  },
  {
    inicio: { x: 4.031, z: -2.381 },
    salida: { x: -4.068, z: 2.474 },
    comida: [
      { x: -3.807, z: -2.292 },
      { x: 3.819, z: 2.332 },
      { x: 0.238, z: -0.128 },
    ],
    rocas: [
      [-4.452, -0.112, 0.728],
      [-2.533, 1.013, 0.716],
      [-1.625, -1.051, 0.543],
      [0.245, -2.293, 0.724],
      [0.513, 2.048, 0.736],
      [2.347, -0.766, 0.677],
      [3.923, 0.428, 0.534],
    ],
    claros: [
      [-2.738, -0.99, 0.742, 0.331, 1.977, 0.984],
      [2.254, 1.275, 0.784, 1.731, 0.212, 1.538],
    ],
  },
  {
    inicio: { x: -4.079, z: -2.459 },
    salida: { x: 4.113, z: 2.431 },
    comida: [
      { x: -4.115, z: 2.544 },
      { x: -1.043, z: -0.351 },
      { x: 1.425, z: 2.571 },
      { x: 3.898, z: -2.493 },
    ],
    rocas: [
      [-4.372, -0.364, 0.468],
      [-2.675, -1.116, 0.722],
      [-2.766, 1.843, 0.658],
      [-0.722, 1.311, 0.548],
      [0.032, -2.656, 0.741],
      [0.799, -0.285, 0.547],
      [2.618, 0.458, 0.781],
      [2.626, -1.131, 0.494],
      [4.537, 0.155, 0.487],
    ],
    claros: [
      [-2.18, 0.387, 0.826, 1.787, 0.306, 1.261],
      [1.246, -1.616, 0.842, 2.216, 0.196, 0.988],
      [0.036, 2.408, 0.677, 0.125, 1.551, 1.751],
    ],
  },
];
export type Huella = { poza: number; comidas: number[] };
export function recuperarHuella(dato: unknown): Huella | undefined {
  if (!dato || typeof dato !== 'object') return;
  const { poza, comidas } = dato as Huella;
  if (
    !Number.isInteger(poza) ||
    poza < 0 ||
    poza >= POZAS.length ||
    !Array.isArray(comidas) ||
    comidas.length > POZAS[poza].comida.length
  )
    return;
  if (
    comidas.some(n => !Number.isInteger(n) || n < 0 || n >= POZAS[poza].comida.length) ||
    new Set(comidas).size !== comidas.length
  )
    return;
  return { poza, comidas: [...comidas] };
}
