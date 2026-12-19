import { SEBO } from '../../data/dialogos';
import type { Suelo, Rincon } from '../../data/pueblos';

/** El norte queda al fondo (-Z). La Laja abre al sur del caserío.
 * La escala se comprime en los dos diques y en las calles interiores. */
export const EMBARQUE = { x: 12.52, z: 8.29 },
  INICIO = { x: 12.836, z: 3.18 };
export const LAJA: Suelo = { r: [-19.5, 0, -2.241, 5.42], y: 0, y2: -0.6775 };
export const PASARELA: Suelo = { r: [-20, 12.453, -16.83, 13.547], y: 0, y2: -0.368, eje: 'x' };
export const TABLAS: Suelo = { r: [-16.83, 12.453, -5.42, 13.547], y: -0.368 };
export const SUELOS: Suelo[] = [
  { r: [-24.25, -18.54, 22.583, 0] },
  LAJA,
  { r: [-1.534, -0.41, 12.55, 1.99] }, // embarcaciones locales
  { r: [11.526, -0.41, 22.047, 13.21] },
  { r: [19.826, 12.573, 22.047, 23.583] },
  { r: [10.974, 21.686, 21.11, 23.583] }, // vuelta hasta la luz verde
  { r: [-23.099, -0.46, -20, 14.781] },
  PASARELA,
  TABLAS,
];

type Rect = [number, number, number, number];
/** Fachadas desde la esquina izquierda hasta la derecha. Z mira a la playa. */
export const MANZANAS: Rect[] = [
  [-26.6, -10.52, -19.364, -4.24],
  [-15.72, -9.538, -6.18, -4.734],
  [-2.832, -9.94, 4.145, -4.526],
  [7.785, -9.627, 13.741, -4.017],
  [14.101, -9.627, 19.41, -4.017],
  [-27.25, -20.47, -19.364, -13.328],
  [-15.72, -19.787, -9.73, -13.163],
  [-9.431, -20.262, -6.18, -13.163],
  [9.754, -20.31, 15.284, -12.79],
  [15.583, -21, 20.782, -12.79],
];
export const VALLAS: Rect[] = [
  ...MANZANAS.map(([x, z, a, b]): Rect => [x - 0.473, z - 0.338, a + 0.473, b + 0.714]),
  [-4.554, -27, 7.113, -17.741], // templo y explanada
  [14.195, 2.671, 19.273, 8.259], // lonja y cajones
  [15.879, 7.931, 18.922, 8.908],
  [-26.2, 6.711, -21.469, 11.456], // grúa del varadero
  [-17.461, 1.322, -13.036, 3.439],
  [-10.881, 1.83, -6.419, 4.017], // dos barquillas
  [-15.861, -4.654, -14.121, -3.679],
  [-3.067, -4.51, -1.019, -3.46],
  [-14.951, -4.674, -12.138, -3.067],
  [-10.481, -4.283, -7.31, -3.146], // bicicleta y macetas
  [7.725, -3.941, 13.667, -1.464], // terraza
  [-6.273, 12.189, -5.24, 12.77],
  [-20.544, 4.489, -19.219, 5.579], // noray
  [-26, 13.553, -22.253, 18], // morro de poniente
  [-20.47, 11.629, -19.514, 12.432],
  [-20.47, 13.568, -19.514, 14.367],
  [10.095, 21.118, 11.313, 22.904],
];
/** Texto, recorrido y carteles siguen la misma vuelta que los azulejos.
 * Las coordenadas de la segunda pareja centran el primer plano. */
const MOTIVOS = ['lonja', 'risco', 'carmen', 'jable', 'laja', 'pantalan'] as const;
export type Motivo = (typeof MOTIVOS)[number];
const PUNTOS = [
  [15.02, 8.973, 16.71, 1.193, 7.82, 0.38, -1.949],
  [11.788, 22.878, 11.889, 1.524, 23.76, -3.082, -2.279],
  [1.052, -15.705, 1.583, 2.562, -18.759, 0.249, -0.492],
  [-12.282, -2.371, -12.703, 0.866, -3.507, -0.452, 0.515],
  [-11.565, 3.017, -8.631, 0.044, 2.975, 0.639, -0.41],
  [-6.192, 13.158, -5.72, 0.353, 12.284, -1.853, 0.567],
];
export const RINCONES: Rincon[] = SEBO.paradas.map((texto, i) => {
  const [x, z, cx, y, cz, vista, segunda] = PUNTOS[i];
  return {
    ...texto,
    x,
    z,
    vista,
    cartel: i === 0 || i === 4,
    detalle: { tema: 'sebo', motivo: MOTIVOS[i], x: cx, y, z: cz, segunda },
  };
});
export function siguientePez(nombre: string) {
  return RINCONES[(RINCONES.findIndex(r => r.nombre === nombre) + 1) % RINCONES.length];
}
