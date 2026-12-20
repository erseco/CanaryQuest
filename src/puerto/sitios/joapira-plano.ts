import { JOAPIRA } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** El eje largo del templo apunta al NNO. En la maqueta lo hacemos
 * coincidir con -Z. Se acortan el tramo detrás de la iglesia y la ladera. */
export const INICIO = { x: 5.42, z: 8.53 };
export const SALIDA = { x: 11.037, z: 10.384 };
export const FUENTE = { x: 7.287, z: -0.793 };
export const TERRERO = { x: 7.3, z: -17.73 };
export const TORRE = { x: -25.4, z: -31.42 };
export const GIRO = 3.6,
  CIMA = 9.6;
export const SUBIDA: Suelo[] = [
  { r: [-23.6, -13.14, -15.6, -10.66], eje: 'x', y: GIRO, y2: 0 },
  { r: [-26.64, -25.9, -24.16, -13.6], y: CIMA, y2: GIRO },
];

export const SUELOS: Suelo[] = [
  { r: [0.63, -10.71, 12.88, 12.55] },
  { r: [-15.58, 11.65, 10.43, 14.18] },
  { r: [-15.469, -13.72, -12.63, 13.63] },
  { r: [-15.469, -13.72, 0.798, -10.26] },
  { r: [0.63, -11.88, 2.158, -9.6] },
  // La abertura meridional de la grada da paso al centro del terrero.
  { r: [5.93, -16.55, 8.67, -9] },
  ...Array.from({ length: 12 }, (_, i): Suelo => {
    const x0 = -3.6 + i * 0.6,
      x1 = x0 + 0.6,
      d = Math.sqrt(3.84 ** 2 - Math.max(x0 * x0, x1 * x1));
    return { r: [TERRERO.x + x0, TERRERO.z - d, TERRERO.x + x1, TERRERO.z + d] };
  }),
  { r: [-15.6, -13.14, -14.921, -10.66] },
  ...SUBIDA,
  { r: [-26.818, -13.285, -23.786, -10.61], y: GIRO },
  { r: [-26.64, -13.6, -24.16, -12.1], y: GIRO },
  { r: [-25.68, -13.14, -23.6, -10.66], y: GIRO },
  { r: [-30.01, -35.89, -20.79, -26.17], y: CIMA },
  { r: [-26.64, -27.14, -24.16, -25.9], y: CIMA },
];
export const VALLAS: Suelo['r'][] = [
  [-28.16, -34.17, -22.64, -28.66],
  [-23.196, -36, -20.777, -35.371],
  [5.23, -2.85, 9.34, 1.26],
  [2.77, 3.66, 4.52, 5.48],
  [2.54, -8.77, 4.56, -6.64],
  [10.26, -8.05, 12.17, -6.16],
  [11.77, -4.76, 13.4, -1.7],
  [11.77, 2.14, 13.4, 5.26],
];
export type Motivo = keyof typeof JOAPIRA;
function parada(motivo: Motivo, x: number, z: number, foco: [number, number, number]): Rincon {
  return {
    ...JOAPIRA[motivo],
    x,
    z,
    vista: 0,
    detalle: { tema: 'joapira', motivo, x: foco[0], y: foco[1], z: foco[2], segunda: Math.PI },
  };
}
export const PARADAS: Rincon[] = [
  parada('portada', -6, 13.398, [-6, 4.194, 11.2]),
  parada('manantial', 7.29, 1.982, [FUENTE.x, 1.12, FUENTE.z]),
  parada('costado', 1.68, 3.895, [0, 1.672, 3.895]),
  parada('arena', TERRERO.x, -16.06, [TERRERO.x, 0.03, TERRERO.z]),
  parada('falda', -25.024, -11.725, [-25.4, GIRO, -11.9]),
  parada('esquinas', -25.4, -27.431, [TORRE.x, CIMA + 4.21, TORRE.z]),
  parada('golfo', -21.715, -35.177, [-21.45, CIMA, -35.58]),
];
