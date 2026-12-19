import type { Suelo } from '../../data/pueblos';

/** El eje X sigue la Travesía del Pino hacia el nordeste, el Z baja
 * hacia el sureste. Las calles se acortan conservando los dos accesos
 * desde El Mentidero hasta el cruce al pie de San Antonio Abad. */
export const PLAZA = 6.61, ESCALA = 4.13, ATRIO = 0.61, CURVA = 2.438;
export const TORRE = { x: 8.84, z: 43.12, y: ATRIO };
export const PUERTA = { x: 16.48, z: 43.12 };
export const LLEGADA = { x: 0.643, z: 1.316 };
export const MIRADOR = { x: -14.26, z: 39.57 };
export const LIBROS = { x: -3.73, z: 11.66 };
export const CUBIERTAS = [-3.619, 4.51];
export const ALCORQUES = [[-6.187,4.981], [0.348,4.992], [8.674,4.922], [6.648,11.114]];

export const TRAVESIA: Suelo = { r: [-22.8,-4.01,27.3,3.98], y: PLAZA };
export const CHAFLAN: Suelo = { r: [-7,3.98,10.12,12.35], y: PLAZA };
export const LA_PAZ: Suelo[] = [
  { r: [10.12,3.98,14.58,17.74], y: PLAZA, y2: ESCALA },
  { r: [10.12,17.74,14.58,21.32], y: ESCALA },
  { r: [10.12,21.32,14.58,34.66], y: ESCALA, y2: ATRIO },
];
export const CHAMORRO: Suelo[] = [
  { r: [-11.44,3.98,-7,17.74], y: PLAZA, y2: ESCALA },
  { r: [-11.44,17.74,-0.919,21.32], y: ESCALA },
  { r: [-5.14,21.32,-0.919,34.66], y: ESCALA, y2: ATRIO },
];
// Un paso entre las huertas deja ver el mar en la mitad de la bajada.
export const PASO: Suelo = { r: [-0.919,17.74,10.12,21.32], y: ESCALA };
export const CARRETERA: Suelo[] = [
  { r: [-22.8,3.98,-16.43,33], y: PLAZA, y2: CURVA },
  { r: [-22.8,33,-17.09,44.67], y: CURVA },
  { r: [-29.7,39.14,-22.8,44.67], y: CURVA },
];
export const PRETIL: Suelo = { r: [-17.09,33,-12.1,44.67], y: CURVA };
export const SAN_ANTON: Suelo = { r: [-12.1,34.66,-5.14,39.6], y: CURVA, y2: ATRIO, eje: 'x' };
export const CRUCE: Suelo = { r: [-5.14,34.66,31.9,39.6], y: ATRIO };
export const TEMPLO: Suelo[] = [
  { r: [6.28,39.6,16.48,47.26], y: ATRIO },
  { r: [6.28,47.26,31.9,51.58], y: ATRIO },
  { r: [30.59,39.6,31.9,47.26], y: ATRIO },
];
export const SUELOS = [TRAVESIA, CHAFLAN, ...LA_PAZ, ...CHAMORRO, PASO, ...CARRETERA,
  PRETIL, SAN_ANTON, CRUCE, ...TEMPLO];

type Rect = [number, number, number, number];
export const VALLAS: Rect[] = [
  [-22,-4.16,27.34,-3.636], // umbrales y postigos de la Travesía
  [-11.66,4,-11.143,19.86], [14.271,4,14.597,30.228],
  [9.702,12.41,10.321,17.509], [9.72,21.352,10.235,28.988],
  [-1.079,21.497,-0.43,29.571], [-5.37,25.094,-4.944,32.563],
  [15.731,39.688,16.528,47.253], // la cantería del pórtico sobresale hacia el atrio
  [26.906,46.94,30.659,47.527], // sacristía
  [-7.119,4.146,-6.762,12.46], [9.867,4.146,10.257,12.46], // laterales sobre las dos cuestas
  [-7.027,11.822,10.12,12.58], [-6.88,10.947,-2.208,12.35], // biblioteca
  [-1.987,11.092,4.809,12.2], // banco y pared de la plaza
  ...ALCORQUES.map(([x,z]): Rect => [x - 0.703, z - 0.704, x + 0.703, z + 0.704]),
  ...CUBIERTAS.map((x): Rect => [x - 1.896, 4.398, x + 1.896, 5.318]),
  [9.861,-4.02,11.383,-2.256], [7.624,-4.02,9.122,-2.262], // mesas de la esquina
  [-4.94,-2.697,-4.369,-2.129], [6.062,-2.716,6.557,-2.166],
  [9.604,2.196,10.717,2.776], [-6.746,2.181,-6.116,2.767],
  [6.48,41.151,7.828,45.086], [9.85,41.151,12.211,45.101], // arco y escalera
  [12.79,46.725,15.872,47.644], // banco junto al atrio
  [6.133,50.974,31.97,51.647], // pretil del atrio
  [-13.381,36.054,-11.771,44.684], [-17.088,44.12,-12.048,44.68],
  [-15.871,37.161,-15.217,37.809], [-15.871,41.335,-15.217,41.989],
  [-17.104,33.511,-15.937,34.705], [-17.104,42.383,-15.937,43.602],
];
