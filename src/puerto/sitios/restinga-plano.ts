import type { Suelo } from '../../data/pueblos';

/** El paseo ocupa la coronación del dique. Las escaleras de la maqueta
 * quedan separadas de la calzada para que solo se pueda entrar por el pie. */
export const CORONA = 2.44;
export const ESCALERAS = [-22, 34];
export const ALTO = [-16, 28];
export const EJE = 30.55;
export const PASOS = 16;
export const DIQUE: Suelo[] = [
  { r: [-26.5, 26.3, 36.5, 28.7] },
  { r: [-25.54, 28.6, ESCALERAS[0], 31.18] },
  { r: [ESCALERAS[1], 28.6, 36.5, 31.18] },
  { r: [ESCALERAS[0], 29.92, ALTO[0], 31.18], eje: 'x', y: 0, y2: CORONA },
  { r: [ALTO[0], 29.92, ALTO[1], 31.18], y: CORONA },
  { r: [ALTO[1], 29.92, ESCALERAS[1], 31.18], eje: 'x', y: CORONA, y2: 0 },
];
export const BALIZA = { x: -25.42, z: 27.5 };
export const FAROLAS = [-19.45, -5.7, 9.5, 24.7];
