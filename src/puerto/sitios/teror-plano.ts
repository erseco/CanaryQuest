import { TEROR } from '../../data/dialogos';
import { delante, MESAS, MOSTRADORES } from '../teror/mercado-plano';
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
  parada('alameda', 11.287, -17.453, [12.4, 1.4, -21.47]),
  ...MESAS.map(id => {
    const p = delante(id, 0, 2.347);
    const foco = delante(id, 0, 0.617);
    return parada(id, p.x, p.z, [foco.x, 1.286, foco.z]);
  }),
  parada('episcopal', 14.353, -21.47, [17.552, 3.601, -21.47]),
  parada('cruzSiglo', 25.296, -26.112, [25.296, 2.798, -27.918]),
  parada('esfera', 28.622, -21.47, [30.724, 2.62, -21.47]),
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

/** El paso posterior comunica las dos cotas. La escalera coincide
 * con una rampa continua. El jardín y el corredor comparten solera. */
export const ALAMEDA: Suelo[] = [
  { r: [6.902, -29.326, 11.421, -10.98] },
  { r: [11.017, -29.326, 15.048, -13.534] },
  { r: [15.01, -29.326, 17.114, -24.149] },
  { r: [15.01, -18.791, 17.114, -13.534] },
  { r: [15.048, -23.104, 17.556, -19.836], y: 0, y2: 0.8, eje: 'x' },
  { r: [17.556, -22.507, 20.412, -20.433], y: 0.8 },
  { r: [19.955, -27.746, 30.344, -15.194], y: 0.8 },
  { r: [-6.839, -30.164, -4.117, -24.747], y: 2.5 },
  { r: [-4.117, -29.154, 6.902, -24.747], y: 2.5, y2: 0, eje: 'x' },
];

export const BORDES: Suelo['r'][] = [
  ...MOSTRADORES,
  [-4.267, -29.769, -3.68, -29.224], // remate de las dos albardillas
  [6.589, -24.666, 7.157, -24.16],
  [6.589, -29.708, 7.157, -29.213],
  [16.849, -23.154, 17.598, -22.571], // jambas del portón
  [16.849, -20.369, 17.598, -19.786],
  [14.877, -24.171, 17.461, -23.112], // farolas y escalinata
  [14.877, -19.828, 17.461, -18.769],
  [13.988, -17.512, 15.646, -15.854], // naranjos
  [13.988, -27.086, 15.646, -25.428],
  [20.917, -25.347, 24.361, -22.604], // parterres
  [26.247, -25.347, 29.223, -22.604],
  [20.917, -20.336, 24.361, -17.593],
  [26.247, -20.336, 29.223, -17.593],
  ...[20.461, 23.897, 26.695, 29.957].flatMap(x =>
    [-26.018, -16.922].map(z => [x - 0.314, z - 0.314, x + 0.314, z + 0.314] as Suelo['r']),
  ),
  [24.51, -28.346, 26.091, -27.298], // peana de la cruz
  [29.858, -22.859, 30.721, -20.081], // soporte del reloj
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
