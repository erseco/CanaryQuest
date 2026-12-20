import { paradaCercana } from '../alcance';
import { AZUL } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** Costa de El Golfo. Oeste a la izquierda, mar al norte. El desnivel y
 * las zetas de la escalera se acortan, se ensanchan los descansillos. */
export const INICIO = { x: 25.6, z: 26.42 };
export const SALIDA = { x: 29.16, z: 27.1 };
export const ALTO = 15.12,
  ORILLA = 0.34;
export const ANCHO = 1.18;
export const CODO: [number, number, number][] = [
  [19.67, ALTO, 24],
  [3, 10.72, 24],
  [3, 9.16, 17],
  [12, 6.76, 17],
  [12, 4.96, 10],
  [0, 1.6, 10],
  [0, ORILLA, 4.7],
];

/** El mismo arranque y el mismo final para las huellas, la pendiente,
 * barandas y peldaños. No se pisan dos rampas en un mismo descansillo. */
export const TRAMOS: Suelo[] = CODO.slice(1).map(([x, y, z], i) => {
  const [a, b, c] = CODO[i],
    w = ANCHO;
  if (x === a) return { r: [x - w, z + w, x + w, c - w], y, y2: b };
  return { r: [Math.min(a, x) + w, z - w, Math.max(a, x) - w, z + w], eje: 'x', y: x < a ? y : b, y2: x < a ? b : y };
});

export const PATINES = CODO.map(([x, y, z]): Suelo => ({ r: [x - ANCHO, z - ANCHO, x + ANCHO, z + ANCHO], y }));
export const TARIMAS: Suelo[] = [
  { r: [2.96, 2.1, 9.25, 5.91], y: ORILLA },
  { r: [3.43, -1.52, 6.69, 2.37], y: ORILLA },
];
export const SUELOS: Suelo[] = [
  ...TRAMOS,
  ...PATINES,
  ...TARIMAS,
  { r: [18.804, 21.76, 30.83, 29.12], y: ALTO },
  { r: [-12.89, 2.42, 3.8, 5.61], y: ORILLA },
  { r: [-13.63, -2.825, -11.33, 4.81], y: ORILLA },
  { r: [-21.22, 3.22, -12.52, 5.61], y: ORILLA },
];
export type Motivo = keyof typeof AZUL;
function ver(motivo: Motivo, x: number, z: number, foco: [number, number, number]): Rincon {
  const { nombre, texto, reverso } = AZUL[motivo];
  return {
    nombre,
    texto,
    reverso,
    x,
    z,
    vista: 0,
    detalle: { tema: 'azul', motivo, x: foco[0], y: foco[1], z: foco[2], segunda: Math.PI },
  };
}
export const PARADAS = [
  ver('polar', 22.37, 22.94, [22.37, 16.609, 20.28]),
  ver('vuelta', 3, 24, [3, 10.72, 24]),
  ver('roque', 12, 10, [14.26, 2.5, -5.7]),
  ver('tablas', 5.04, -0.487, [5.08, 1.27, -1.9]),
  ver('mimbres', -4.642, 3.25, [-5.48, -0.67, -2.62]),
  ver('varas', -12.51, -1.68, [-12.42, 1.09, -3.82]),
  ver('arco', -18.9, 4.19, [-20.788, 1.613, -2.37]),
];

export function siguienteAzul(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  const j =
    i >= 0 ? (i + 1) % PARADAS.length : z > 25 || x > 18 ? 0 : z > 19 ? 1 : z > 7 ? 2 : x > 0 ? 3 : x > -9 ? 4 : x > -15 ? 5 : 6;
  return AZUL[PARADAS[j].detalle!.motivo as Motivo];
}
