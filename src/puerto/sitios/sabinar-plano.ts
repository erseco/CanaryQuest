import { paradaCercana } from '../alcance';
import type { Rincon, Suelo } from '../../data/pueblos';
import { SABINAR } from '../../data/dialogos';

/** El camino de La Dehesa llega del sur, deja el ensanche a la derecha
 * y pasa por los lados este y norte del cordón. Ningún suelo lo cruza. */
export const INICIO = { x: 7.473, z: 7.39 };
export const SALIDA = { x: 7.819, z: 28.41 };
export const ALTO = 2.04,
  PIE = 0.42,
  LOMA = 1.49;
export const CERCO = 5.34;
export const SUELOS: Suelo[] = [
  { r: [5.98, -8.84, 8.93, 12.62], y: ALTO },
  { r: [-6.73, -8.84, 8.93, -5.88], y: ALTO },
  { r: [-8.59, -12.65, -3.72, -6.57], y: ALTO },
  { r: [-18.72, -12.65, -8.59, -9.54], y: LOMA, y2: ALTO, eje: 'x' },
  { r: [-22.67, -13.8, -18.72, -7.86], y: LOMA },
  { r: [8.26, 6.45, 17.35, 12.62], y: ALTO },
  { r: [16.1, 3.8, 20.25, 9.1], y: ALTO },
  { r: [17.61, -2.14, 20.25, 4.35], y: ALTO },
  { r: [5.98, 12.62, 9.76, 25.81], y: ALTO, y2: PIE },
  { r: [5.15, 25.81, 10.06, 29.52], y: PIE },
];
export type Motivo = keyof typeof SABINAR;
const ver = (motivo: Motivo, x: number, z: number, a: number, b: number, c: number): Rincon => {
  const { nombre, texto, reverso } = SABINAR[motivo];
  return {
    x,
    z,
    nombre,
    texto,
    reverso,
    vista: 0,
    detalle: { tema: 'sabinar', motivo, x: a, y: b, z: c, segunda: Math.PI },
  };
};
export const PARADAS = [
  ver('sabina', 6.73, 4.87, -0.23, 3.8, 0.26),
  ver('cuerda', 6.93, -0.62, 5.34, 2.669, -0.62),
  ver('tocon', 1.567, -6.84, 1.072, 2.816, -1.89),
  ver('pastos', -5.824, -10.51, -7.42, 2.719, -14.53),
  ver('mar', -21.42, -10.238, -23.41, 2.287, -10.19),
  ver('ave', 12.23, 7.435, 12.41, 2.408, 4.785),
  ver('abrigo', 18.735, -1.147, 18.436, 4.151, -5.27),
];
export function siguienteSabina(x: number, z: number, actual?: string) {
  const i = actual
    ? PARADAS.findIndex(r => r.nombre === actual)
    : paradaCercana(PARADAS, x, z);
  const j =
    i >= 0 ? (i + 1) % PARADAS.length : x < -8 ? 4 : x < -1 ? 3 : z < -5 ? 2 : x > 16 ? 6 : x > 10 ? 5 : z < 2 ? 1 : 0;
  return SABINAR[PARADAS[j].detalle!.motivo as Motivo];
}
