import { VEGUETA } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

type Rect = Suelo['r'];
export const PALMERAS: [number, number, number][] = [
  // Las dos hileras de la plaza, a lo largo de sus lados mayores.
  ...[-11.2, -7.6, -4, -0.4, 3.2, 6.8, 10.4].flatMap((x, i): [number, number, number][] => [
    [x, 1.9, 6.6 + (i % 3) * 0.5],
    [x + 0.3, 10.3, 7.3 - (i % 2) * 0.6],
  ]),
  [4.4, -6.4, 4.4], // patio del Palacio Episcopal
  [26.4, 13.6, 4.8], // patio de los Naranjos
];
export const BANCOS = [
  [-5.8, 2.3, 1],
  [1.4, 2.3, 1],
  [8.6, 2.3, 1],
  [-9.1, 9.9, -1],
  [-1.9, 9.9, -1],
  [5.3, 9.9, -1],
];
export const FAROLES = [
  [-9.4, 1.5],
  [-2.2, 1.5],
  [5, 1.5],
  [-5.5, 10.7],
  [1.7, 10.7],
  [8.9, 10.7],
  [-13.7, 1.5],
  [-13.7, 10.7],
  [16.9, -0.6],
  [16.9, 12.8],
  [-36.3, 7.6],
  [-28.6, 18.4],
  [34.2, 2.1],
  [44.4, 8.4],
];
export const JARDIN = [
  [-35.6, 9.4, 3.2, 2.3],
  [-35.6, 16.8, 3.3, 2.2],
  [-29.4, 8.4, 2.957, 1.9],
];
export const PILARES = Array.from({ length: 10 }, (_, i) => 1.15 + i * 1.1);

// Dejar las losas hasta la pared y separar al viajero del vuelo de
// las ventanas. En las esquinas queda un paso común entre las dos calles.
export const VALLAS: Rect[] = [
  [12.126, 0.94, 13.846, 5.041],
  [12.126, 7.159, 13.846, 11.26], // perros
  [39.516, 4.516, 41.484, 6.484],
  [-34.013, 11.487, -30.987, 14.513], // fuentes
  ...PALMERAS.slice(0, -2).map(([x, z]): Rect => [x - 0.486, z - 0.487, x + 0.498, z + 0.487]),
  ...BANCOS.map(([x, z]): Rect => [x - 0.972, z - 0.487, x + 0.972, z + 0.487]),
  ...FAROLES.map(([x, z]): Rect => [x - 0.32, z - 0.32, x + 0.32, z + 0.32]),
  ...JARDIN.map(([x, z]): Rect => [x - 0.449, z - 0.449, x + 0.449, z + 0.449]),
  ...PILARES.map((z): Rect => [-17.536, z - 0.317, -16.824, z + 0.317]),
  // Fachadas de la calle Doramas y laterales de las Casas Consistoriales.
  [-28.426, -3, 13.481, -0.991],
  [-27.676, -1.591, -26.534, 1.16],
  [13.113, -3.593, 17.74, -2.548],
  [-28.435, 0.563, -16.703, 1.425],
  [-19.45, 1.08, -18.136, 11.41],
  [-28.435, 10.775, -16.703, 11.631],
  // Castillo y la plazoleta del Espíritu Santo.
  [-28.543, 13.66, 13.462, 14.526],
  [-37.5, 6.5, -27.888, 7.455],
  [-37.5, 7, -36.544, 19],
  [-37.5, 18.479, -27.875, 19.5],
  [-28.411, 13.72, -27.939, 19.406],
  [-28.45, 7, -27.754, 11.635],
  // Calle del Espíritu Santo y vuelta al Pilar Nuevo.
  [13.019, 17.014, 38.666, 18.42],
  [17.236, 14.42, 34.945, 15.383],
  [34.194, 9.313, 34.995, 15.26],
  [37.57, 8.698, 38.909, 17.7],
  [33.3, 1.016, 45.679, 2.033],
  [44.55, 1.392, 45.609, 9.426],
  [37.578, 8.551, 45.064, 9.569],
  [33.013, 1.457, 34.021, 9.502],
];

export type Motivo = keyof typeof VEGUETA;

function parada(motivo: Motivo, x: number, z: number, fachada: number, y: number, linea: number): Rincon {
  return {
    ...VEGUETA[motivo],
    x,
    z,
    vista: 0,
    detalle: { tema: 'vegueta', motivo, x: fachada, y, z: linea, segunda: Math.PI },
  };
}

export const PARADAS: Rincon[] = [
  parada('plaza', -0.23, 6.097, 0.12, 0.17, 6.1),
  parada('canes', 12.157, 6.1, 12.993, 0.75, 3.124),
  parada('catedral', 16.191, 6.1, 18.424, 6.6, 6.1),
  parada('palacio', 6, -0.5, 6, 2.1, -1.6),
  parada('regente', -7.25, -0.5, -7.25, 2.61, -1.6),
  parada('arcos', -15.164, 6.1, -17, 3.946, 6.1),
  parada('castillo', -0.359, 12.572, -0.3, 1.926, 14.2),
  parada('naranjos', 25.507, 16.187, 25.5, 2.347, 15),
  parada('pilar', 41.948, 5.46, 40.5, 0.82, 5.5),
  parada('fuente', -30.4, 15.4, -32.5, 2.08, 13),
  parada('colon', 40, 2.755, 40, 2.93, 1.5),
];
