import { TEROR } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

export type Motivo = keyof typeof TEROR;

function parada(motivo: Motivo, x: number, z: number, foco?: [number, number, number]): Rincon {
  const base = { ...TEROR[motivo], x, z };
  if (!foco) return base;
  return { ...base, vista: 0, detalle: { tema: 'teror', motivo, x: foco[0], y: foco[1], z: foco[2], segunda: Math.PI } };
}

export const PARADAS: Rincon[] = [
  parada('plaza', 0, 7.5),
  parada('basilica', -2, 1),
  parada('amarilla', 8.5, 1),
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

export const BORDES: Suelo['r'][] = [
  [-9.954, 3.043, -8.046, 4.957],
  [8.046, 3.043, 9.954, 4.957],
  [-9.954, 9.543, -8.046, 11.457],
  [8.046, 9.543, 9.954, 11.457], // alcorques
  [-11.823, 0.265, -11.177, 0.936],
  [11.177, 0.265, 11.823, 0.936],
  [-11.823, 13.065, -11.177, 13.736],
  [11.177, 13.065, 11.823, 13.736],
  [-14.286, -31.286, -13.714, -30.714],
  [9.714, -31.286, 10.286, -30.714], // farolas
  [6.4, -0.347, 10.234, 0.313],
  [11.584, -0.231, 12.41, 3.309],
  [-8.693, -30.139, -7.988, 0.238], // remate de la tapia del callejón
];
