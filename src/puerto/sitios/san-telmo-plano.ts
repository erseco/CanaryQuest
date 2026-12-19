import { TELMO } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** El parque se abre al este de la calle. Desde la ermita se ve el
 * quiosco modernista al noroeste y el de la música entre los ficus. */
export const CAFE = { x: -3.336, z: -56.522 };
export const MUSICA = { x: 11.676, z: -49.811 };
export const PUERTA = { x: 8.699, z: -36.236 };
export const BANCO = { x: 2.912, z: -42.992 };
export const JARDIN: Suelo = { r: [-9.875, -63.23, 28.214, -36.933] };
export const FICUS = [
  [-8.23, -39.55, 1],
  [-8.32, -49.133, 1.04],
  [5.16, -60.44, 0.971],
  [19.644, -40.06, 1.062],
  [24.533, -56.24, 1.18],
  [25.865, -45.946, 0.91],
];
export const PALMAS_TELMO: [number, number, number][] = [
  [1.932, -64.23, 7.757],
  [-9.64, -64.7, 7.391],
  [12.564, -63.01, 8.15],
  [18.691, -60.928, 7.281],
  [23.194, -38.462, 7.625],
];
export const MESAS = [
  [-5.825, -51.547],
  [-2.534, -51.117],
  [1.317, -55.752],
  [1.482, -59.29],
];
export const BANCOS_TELMO = [BANCO, { x: 18.436, z: -45.17 }, { x: 7.726, z: -57.389 }, { x: 20.81, z: -54.575 }];
export const VALLAS_TELMO: Suelo['r'][] = [
  [CAFE.x - 3.816, CAFE.z - 3.818, CAFE.x + 3.838, CAFE.z + 3.83],
  [MUSICA.x - 3.624, MUSICA.z - 3.625, MUSICA.x + 3.621, MUSICA.z + 3.625],
  ...FICUS.map(([x, z]): Suelo['r'] => [x - 1.566, z - 1.466, x + 1.566, z + 1.466]),
  ...PALMAS_TELMO.map(([x, z]): Suelo['r'] => [x - 0.727, z - 0.727, x + 0.727, z + 0.727]),
  ...MESAS.map(([x, z]): Suelo['r'] => [x - 1.406, z - 0.955, x + 1.406, z + 0.955]),
  ...BANCOS_TELMO.map(({ x, z }): Suelo['r'] => [x - 0.545, z - 1.612, x + 0.545, z + 1.612]),
];

export const PARQUE: Rincon[] = [
  {
    ...TELMO.ermita,
    x: PUERTA.x,
    z: PUERTA.z - 2.833,
    vista: 0,
    detalle: { tema: 'triana', motivo: 'conchas', ...PUERTA, y: 0, segunda: Math.PI },
  },
  {
    ...TELMO.palomas,
    x: BANCO.x - 1.208,
    z: BANCO.z + 0.172,
    vista: 0,
    detalle: { tema: 'triana', motivo: 'palomas', ...BANCO, y: 0, segunda: Math.PI },
  },
  {
    ...TELMO.musica,
    x: MUSICA.x,
    z: MUSICA.z + 4.223,
    vista: 0,
    detalle: { tema: 'triana', motivo: 'musica', ...MUSICA, y: 0, segunda: Math.PI },
  },
  {
    ...TELMO.cafe,
    x: CAFE.x,
    z: CAFE.z + 7.128,
    cartel: true,
    vista: 0,
    detalle: { tema: 'triana', motivo: 'azulejos', ...CAFE, y: 0, segunda: Math.PI },
  },
];
