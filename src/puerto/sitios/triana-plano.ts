import { JARDIN, PALMAS_TELMO, PARQUE, VALLAS_TELMO } from './san-telmo-plano';
import { TRIANA } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** El eje −z va desde el Guiniguada hacia San Telmo. Se acortan las manzanas
 * entre las paradas y se da anchura al acceso desde Triana a la plaza de Stagno. */
export const LINEA = 5.08;
export const TEATRO = { x: 19.8, z: 22.65 };
export const ROSA = { x: 0, z: -30.4 };
export const SOMBREROS = { x: -LINEA - 0.17, z: 4.12 };
export const ESQUINA = 6.55;
const anchos = [7.3, 6.98, 7.52, 6.54];
export const PORTALES = TRIANA.portales.map((portal, i) => ({
  ...portal,
  numero: 76 + 2 * i,
  ancho: anchos[i],
  alto: [8.44, 9.17, 8.67, 8.82][i],
  x: LINEA,
  z: ESQUINA - anchos.slice(0, i).reduce((a, b) => a + b, 0) - anchos[i] / 2,
}));

export const PALMERAS: [number, number, number][] = [[11.134, 25.466, 7.175], [28.13, 25.368, 7.696], ...PALMAS_TELMO];
export const BANCOS = [
  [-3.299, -17.937],
  [3.295, -11.89],
  [-3.299, -4.432],
  [3.295, 12.008],
  [-3.299, 20.233],
];
export const PLANTAS = [
  [-3.372, -24.056],
  [3.364, -22.971],
  [-3.372, -10.475],
  [3.364, -0.81],
  [-3.372, 8.925],
  [3.364, 18.866],
  [-3.372, 27.788],
  [10.913, 29.872],
  [28.495, 30.477],
];
export const PASEO: Suelo[] = [
  { r: [-4.231, -37.486, 4.231, 33.66] },
  JARDIN,
  { r: [4.1, 7.218, 15.062, 10.196] }, // Munguía
  { r: [4.1, 23.431, 29.476, 33.66] }, // salida al teatro
];
export const VALLAS: Suelo['r'][] = [
  ...VALLAS_TELMO,
  ...PALMERAS.slice(0, 2).map(([x, z]): Suelo['r'] => [x - 1.397, z - 1.012, x + 1.397, z + 1.012]),
  ...[12.98, 25.342].map((x): Suelo['r'] => [x - 1.81, 31.85, x + 1.81, 33.149]),
  ...BANCOS.map(([x, z]): Suelo['r'] => [x - 0.533, z - 1.446, x + 0.533, z + 1.446]),
  ...PLANTAS.map(([x, z]): Suelo['r'] => [x - 0.749, z - 0.749, x + 0.749, z + 0.749]),
];

export type Motivo =
  | 'diademas'
  | 'herraduras'
  | 'mensula'
  | 'bulbos'
  | 'stagno'
  | 'rosa'
  | 'mostrador'
  | 'mayor'
  | 'conchas'
  | 'musica'
  | 'azulejos'
  | 'palomas';

export const PARADAS: Rincon[] = [
  {
    ...TRIANA.calle,
    x: -0.068,
    z: 7.837,
    vista: 0,
    detalle: { tema: 'triana', x: 0, z: 7.837, y: 0, motivo: 'mayor', segunda: Math.PI },
  },
  ...PORTALES.map((p, i): Rincon => ({
    nombre: p.nombre,
    texto: p.texto,
    reverso: p.reverso,
    x: 2.141,
    z: p.z,
    vista: 0,
    detalle: {
      tema: 'triana',
      x: p.x,
      y: p.alto,
      z: p.z,
      motivo: (['mensula', 'herraduras', 'diademas', 'bulbos'] as const)[i],
      segunda: Math.PI,
    },
  })),
  {
    ...TRIANA.comercios,
    x: -2.743,
    z: SOMBREROS.z,
    vista: 0,
    detalle: { tema: 'triana', ...SOMBREROS, y: 0, motivo: 'mostrador', segunda: Math.PI },
  },
  ...PARQUE,
  { ...TRIANA.rosa, ...ROSA, vista: 0, detalle: { tema: 'triana', ...ROSA, y: 0, motivo: 'rosa', segunda: Math.PI } },
  {
    ...TRIANA.teatro,
    x: TEATRO.x,
    z: TEATRO.z + 3.89,
    vista: 0,
    cartel: true,
    detalle: { tema: 'triana', ...TEATRO, y: 0, motivo: 'stagno', segunda: Math.PI },
  },
];
