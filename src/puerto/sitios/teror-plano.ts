import { TEROR } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

export type Motivo = keyof typeof TEROR;

function parada(motivo: Motivo, x: number, z: number, foco?: [number, number, number]): Rincon {
  const base = { ...TEROR[motivo], x, z };
  if (!foco) return base;
  return { ...base, vista: 0, detalle: { tema: 'teror', motivo, x: foco[0], y: foco[1], z: foco[2], segunda: Math.PI } };
}

export const PARADAS: Rincon[] = [
  parada('plaza', 0, 7.5, [-7.302, 1.683, 3.573]),
  parada('basilica', -2, 1, [0, 4.109, 0.642]),
  parada('bronce', 0.644, 2.933, [0, 8.716, 0.764]),
  parada('amarilla', 8.5, 1, [8.3, 10.385, -1.7]),
  parada('teresa', 17.704, -1.623, [17.704, 1.43, -4.191]),
  parada('pinoTallado', 17.704, -9.315, [17.704, 2.124, -12.427]),
  parada('alpispa', 19.921, -3.115, [17.704, 0.991, -3.019]),
  parada('patronos', 20.794, 6.121, [12.4, 3.772, 6.01]),
  parada('calle', 24.16, 11.25, [24.837, 3.18, 8.45]),
  parada('telegrafo', 26.4, 12.57, [26.41, 3.104, 13.83]),
  parada('henriquez', 31.05, 9.735, [31.05, 3.812, 8.18]),
  parada('barberia', 32.16, 12.312, [31.87, 1.238, 13.64]),
  parada('chorizo', 36, 10, [36.85, 1.932, 8.48]),
  parada('hoyo', 50, 9.5),
  parada('agria', -38, 5),
  parada('aguas', -44, 10),
  parada('finca', 0, -43),
  parada('monte', -26, -38),
];

// Calle Real comprimida para el paseo. Conservar todo el recorrido de
// las partidas antiguas. La corta bocacalle de Herrería llega al portón.
export const CALLE: Suelo[] = [
  { r: [11.81, 9.5, 44.22, 13] },
  { r: [12.68, 9.4, 23.37, 13.62] },
  { r: [19.25, 3.54, 22.53, 10.31] },
  { r: [19.4, 8.874, 28.196, 13.161] },
  { r: [28.194, 8.874, 34.19, 13] },
  { r: [34.18, 9.253, 39.18, 13.161] },
  { r: [28.087, 8.581, 34.01, 10.147] },
  { r: [39.17, 9.39, 43.72, 13.341] },
];

// Dos entradas a la plaza, por la Torre Amarilla y por Herrería.
export const TERESA: Suelo[] = [
  { r: [10.513, -11.987, 23.349, 2.583] },
  { r: [6.902, -11.987, 10.891, -4.018] },
  { r: [19.25, 2.192, 22.53, 4.12] },
];

export const BORDES: Suelo['r'][] = [
  [43.715, 7.999, 44.231, 9.289], // esquina de El Hoyo
  [-9.954, 3.043, -8.046, 4.957],
  [8.046, 3.043, 9.954, 4.957],
  [-9.954, 9.543, -8.046, 11.457],
  [8.046, 9.543, 9.954, 11.457], // alcorques
  [-11.823, 0.265, -11.177, 0.936],
  [-11.823, 13.065, -11.177, 13.736],
  [11.177, 13.065, 11.823, 13.736],
  [-14.286, -31.286, -13.714, -30.714],
  [9.714, -31.286, 10.286, -30.714], // farolas
  [-8.079, 2.857, -6.54, 4.26], // la Cruz Verde del laurel
  [6.4, -0.347, 10.234, 0.313],
  [12.039, -2.825, 12.751, 2.918], // verja y pilastras
  [12.039, -12.514, 12.751, -7.737],
  [12.274, 2.278, 18.979, 3.312],
  [22.536, 2.238, 24.066, 3.286],
  [15.711, -6.184, 19.697, -2.198], // pilar y gradas
  [15.784, -12.611, 19.624, -10.548], // taza adosada
  [12.728, -10.355, 15.693, -9.118], // bancos
  [19.715, -10.355, 22.68, -9.118],
  [12.742, -1.543, 14.38, 0.095], // alcorques
  [21.063, -1.543, 22.701, 0.095],
  [12.716, -12.193, 14.934, -10.286],
  [20.474, -12.193, 22.692, -10.286],
  [-8.693, -30.139, -7.988, 0.238], // remate de la tapia del callejón
];
