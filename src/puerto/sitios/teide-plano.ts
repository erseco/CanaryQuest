import { AGUJA, TEIDE } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** El eje +z desciende hacia la estación base. La cornisa gana anchura
 * para el paseo. Cada rampa enlaza dos rellanos con la misma cota. */
export const INICIO = { x: 4.63, z: 2.41 };
export const CIMA = { x: -12.619, z: -34.656, y: 13.6 };
export const CRATER = { x: -68.18, z: -21.61, y: -12.413 };
export const MIRADOR = { x: 15.543, z: -24.261, y: 1.482 };
export const OESTE = { x: -28.893, z: -17.037, y: -0.632 };
export const CENTRAL = { x: -2.897, z: -0.116 };
export const SUELOS: Suelo[] = [
  { r: [2.13, -3.2, 10, 8.48] },
  { r: [-9.2, -8, 10, -3.2] },
  { r: [7.12, -15, 9.992, -8], y: 0.817, y2: 0, eje: 'z' },
  { r: [7.12, -18.136, 16.912, -15], y: 0.817 },
  { r: [14.071, -22.413, 16.912, -18.136], y: MIRADOR.y, y2: 0.817, eje: 'z' },
  { r: [12.662, -26.173, 18.375, -22.413], y: MIRADOR.y },
  { r: [-17.421, -8, -9.2, -4.926], y: -1.227, y2: 0, eje: 'x' },
  { r: [-21.011, -8, -17.421, -4.926], y: -1.227 },
  { r: [-21.011, -14.303, -17.618, -8], y: OESTE.y, y2: -1.227, eje: 'z' },
  { r: [-26.142, -17.562, -17.618, -14.303], y: OESTE.y },
  { r: [-31.227, -19.019, -26.142, -14.303], y: OESTE.y },
];
export const VALLAS: [number, number, number, number][] = [];
export const MOTIVOS = ['funicular', 'ucanca', 'pilon', 'fortaleza', 'negra', 'viejo', 'aguja'] as const;
export type Motivo = (typeof MOTIVOS)[number];
const VISTAS = [
  [3.582, 4.818, -3.147, 2.088, 2.834, 0.827, -0.76],
  [8.072, 7.179, -5.09, -26.325, 72.152, -0.17, 0.82],
  [0.617, -6.741, CIMA.x, CIMA.y - 3.758, CIMA.z, 0.337, -0.57],
  [MIRADOR.x, MIRADOR.z, 42.57, -13.21, -57.714, -0.516, 1.08],
  [-19.212, -10.492, -23.196, -0.685, -10.577, 0.722, -0.845],
  [OESTE.x, OESTE.z, CRATER.x, CRATER.y, CRATER.z, 1.44, 0.317],
];
export const PARADAS: Rincon[] = TEIDE.paradas.map((datos, i) => {
  const [x, z, cx, y, cz, vista, segunda] = VISTAS[i];
  return { ...datos, x, z, vista, detalle: { x: cx, y, z: cz, tema: 'rambleta', motivo: MOTIVOS[i], segunda } };
});
export const MESA = { x: -5.862, z: -9.621, y: 1.168 };
export const BRUJULA: Rincon = {
  nombre: AGUJA.nombre,
  texto: AGUJA.texto,
  reverso: AGUJA.reverso,
  x: MESA.x,
  z: -7.289,
  vista: -0.222,
  detalle: { ...MESA, tema: 'rambleta', motivo: 'aguja', segunda: 1.286 },
};
export function siguienteTeide(nombre?: string) {
  return PARADAS[(PARADAS.findIndex(r => r.nombre === nombre) + 1) % PARADAS.length];
}
export function losa(p: Suelo, x: number, z: number) {
  const [x0, z0, x1, z1] = p.r;
  const k = p.eje === 'x' ? (x - x0) / (x1 - x0) : (z - z0) / (z1 - z0);
  return (p.y ?? 0) + ((p.y2 ?? p.y ?? 0) - (p.y ?? 0)) * Math.min(1, Math.max(0, k));
}
/** Distancia al borde más cercano y altura de la piedra que lo sostiene. */
export function senda(x: number, z: number) {
  let d = Infinity,
    y = 0;
  for (const p of SUELOS) {
    const [x0, z0, x1, z1] = p.r;
    const dx = Math.max(0, x0 - x, x - x1),
      dz = Math.max(0, z0 - z, z - z1);
    const a = dx * dx + dz * dz;
    if (a < d) {
      d = a;
      y = losa(p, x, z);
    }
  }
  return { d: Math.sqrt(d), y };
}
