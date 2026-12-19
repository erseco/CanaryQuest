import { JAMEOS } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';
import type { EstadoMision } from '../../sistemas/SaveManager';

/** Corte longitudinal del tubo. En la maqueta, +X apunta al Jameo Chico,
 * el más próximo al mar. La visita termina por el extremo de tierra. */
export const MISION = 'agua-de-los-jameos',
  REFLEJO = 'agua-jameos';
export const INICIO = { x: 21.67, z: 3.42 };
export const NIRA = { x: 18.352, z: 2.339 };
export const PIE = 1.36,
  JARDIN = 2.427;
export const ESCALERA = { ...JAMEOS.rastro, x: 26.77, z: 1.75 };
export const BAJADA: Suelo = { r: [9, 2.52, 14, 4.43], y: 0, y2: PIE, eje: 'x' };
export const SUBIDA: Suelo = { r: [-14, 2.52, -8, 4.43], y: JARDIN, y2: 0, eje: 'x' };
export const SUELOS: Suelo[] = [
  { r: [14.403, 0.109, 29.3, 5.46], y: PIE },
  { r: [14, 2.52, 14.721, 4.43], y: PIE },
  BAJADA,
  { r: [-8, 2.52, 9, 4.43] },
  SUBIDA,
  { r: [-14.721, 2.52, -14, 4.43], y: JARDIN },
  { r: [-31.11, -6.836, -14.403, 5.62], y: JARDIN },
  { r: [-32.931, -3.858, -30.33, 1.687], y: JARDIN },
];
export const VALLAS: [number, number, number, number][] = [
  [23.321, -6, 32, 1.252], // escalera de caracol
  [13, -5, 15.912, 1.724],
  [15.772, -5.549, 19.498, 0.706],
  [19.464, -5.549, 23.377, 0.37], // mesas y bancos
  [27.104, 3.423, 33, 7],
  [13.669, 4.764, 17.35, 6.42],
  [NIRA.x - 0.709, NIRA.z - 0.709, NIRA.x + 0.709, NIRA.z + 0.709],
  [-29.081, -5.586, -17.448, 3.124], // piscina y palmera
  [-17.448, -1.074, -13.996, 0.461], // cofre
  [-16.276, -8, -12.756, -3.488], // balcón
  [-33, -7.26, -29.97, -5.93],
  [-33, 4.235, -28.42, 6.22],
];
const VISTAS = [
  [23.31, 1.954, 25.813, 5.094, -2.015, -0.71, 0.42],
  [2.894, 3.01, 0.359, 1.812, -1.855, 0.466, 1.497],
  [-4.238, 3.029, -4.346, -0.442, 1.206, -0.596, 0.657],
  [-15.98, 1.388, -15.985, 3.194, -0.322, 0.623, -0.561],
  [-23.74, 4.368, -23.25, 3.583, -0.985, 0.39, -0.589],
  [-32.32, -1.369, -37.924, 3.341, -1.39, 1.861, 1.337],
];
export const MOTIVOS = ['chico', 'lago', 'jameito', 'cofre', 'piscina', 'auditorio'] as const;
export type Motivo = (typeof MOTIVOS)[number];
export const PARADAS: Rincon[] = JAMEOS.paradas.map((texto, i) => {
  const [x, z, cx, y, cz, vista, segunda] = VISTAS[i];
  return {
    ...texto,
    x,
    z,
    vista,
    llegar: i === 1 ? 'jameos-del-agua' : undefined,
    detalle: { tema: 'jameos', motivo: MOTIVOS[i], x: cx, y, z: cz, segunda },
  };
});
/** La guía no exige vaciar la mochila ni repetir el cofre del mapa de píxeles. */
export function destinoJameos(mision?: EstadoMision, nombre?: string) {
  const i = PARADAS.findIndex(r => r.nombre === nombre);
  if (i >= 0) return PARADAS[(i + 1) % PARADAS.length];
  if (!mision || mision.estado === 'pendiente' || !mision.paso) return;
  if (mision.estado === 'activa' && mision.paso === 1) return PARADAS[1];
  if (mision.estado === 'activa' && mision.paso === 2) return PARADAS[3];
  return PARADAS[0];
}
