import type { Punto } from '../../data/charcos';
import { ejeSendero } from '../sitios/sendero-plano';
export const MAR = -25.571;

// Curva de El Golfo vista desde La Peña, con la lejanía comprimida.
// De la punta de La Dehesa a Salmor, cada sección da x, z, anchura
// del llano antes de los escarpes y desnivel hasta la crestería.
export const perfiles = [
  [-108, -95, 7, 9],
  [-91, -95, 8, 13],
  [-81, -93, 13, 16],
  [-68, -91, 19, 23],
  [-57, -89, 25, 26],
  [-45, -86, 32, 28],
  [-36, -82, 35, 30],
  [-31, -76, 39, 33],
  [-27.3, -68, 38, 34],
  [-24.4, -59.47, 35, 34],
  [-20.67, -55.97, 32, 32],
  [-15.46, -49.814, 28, 30],
  [-7.91, -45.14, 22, 28],
  [0.95, -40.235, 15, 28],
  [11.342, -35.463, 11, 26],
  [22.87, -31.228, 7, 22],
  [38.44, -28.443, 5, 21],
  [49.678, -25.94, 4, 19],
  [59.173, -22.39, 4, 19],
  [76.481, -13.7, 3, 18],
  [89.457, -8.63, 2, 16],
  [109.183, -3.562, 2, 17],
];
export function seccion(t: number) {
  const i = Math.min(perfiles.length - 2, Math.max(0, Math.floor(t)));
  return perfiles[i].map((a, j) => a + (perfiles[i + 1][j] - a) * (t - i));
}

export const ESCALA_MACETA = 0.421;
export const HOTEL = { x: -23.319, z: -63.262 };
export const MACETA = { x: -34.432, z: -82.117 };
export const ORILLA = MAR + 1.863;
export type Punto3 = [number, number, number];
/** El lado largo del vaso grande mira al norte del golfo.
 * Los tres vasos y el solárium conservan la planta del lugar a pie. */
export function enMaceta([x, z]: Punto, h = 0): Punto3 {
  const a = (x + 82.757) * ESCALA_MACETA,
    b = (z - 2.441) * ESCALA_MACETA;
  return [MACETA.x + 0.6 * a - 0.8 * b, ORILLA + h, MACETA.z + 0.8 * a + 0.6 * b];
}

/** Repartir el sendero por el tramo de costa entre las dos visitas.
 * Los salientes de madera y los dos techos siguen sus puntos reales
 * en la ruta jugable aunque se acorten las distancias. */
export function enCamino(x: number, z: number, y: number): Punto3 {
  const [u, v] = seccion(6.853 + (x + 62) * 0.01896);
  const a = 0.748 + (z - 2) * 0.184;
  return [u - 0.737 * a, MAR + 1.774 + (y - 0.4) * 0.213, v + 0.676 * a];
}
export function paseo(x: number, lado = 0): Punto3 {
  const p = ejeSendero(x);
  return enCamino(x, p.z + lado, p.y);
}
