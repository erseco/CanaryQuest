import { pasillo } from '../pasillos';
/** Fonda imaginaria del Pozo. Tras el zaguán quedan la mesa de naipes
 * y el baúl. El patio atraviesa la casa hasta la sala que mira al mar. */
export const POSTIGO = { x: 2.091, z: 10.032 };
export const NAIPES = { x: 3.162, z: -0.079, ancho: 1.858, fondo: 1.729, lado: -2.461, hasta: 1.838 };
export const RINCONES_FONDA = [
  { x: -1.933, z: 0.653, cx: -3.418, cz: 0.513 },
  { x: 1.647, z: 0.275, cx: NAIPES.x, cz: NAIPES.z },
  { x: -3.968, z: -3.979, cx: -5.597, cz: -4.431 },
  { x: -0.373, z: -6.237, cx: 0.184, cz: -7.579 },
  { x: 2.841, z: -5.371, cx: 2.96, cz: -6.862 },
  { x: 3.655, z: -3.583, cx: 5.041, cz: -4.383 },
] as const;
const franjas = [
  [-6.812, -5.557, -1.387, 1.517],
  [-5.557, -2.717, -4.126, 3.897],
  [-2.717, -1.632, -1.029, 1.029],
  [-1.632, 1.791, -2.157, 1.871],
  [1.791, 2.8, -1.017, 1.017],
];
export const { suelo: sueloFonda, ruta: rutaFonda } = pasillo(franjas, 0.848);
