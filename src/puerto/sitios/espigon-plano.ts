import { ESPIGON, GRAJA } from '../../data/dialogos';
import type { Suelo, Rincon } from '../../data/pueblos';

/** El Espigón queda a unos 315 m al este y 291 al sur del Roque.
 * La maqueta del observatorio mira al oeste. El norte es +x y el este +z.
 * Las mesetas de giro conservan la cota de los dos tramos que unen. */
export const ESPOLON: Suelo[] = [
  { r: [-0.622, 2.52, 1.822, 4.247], y: 1.5 },
  { r: [-1.262, 3.717, 2.28, 7.352], y: 1.5 },
  { r: [-4.934, 4.657, -1.262, 7.352], y: 0.371, y2: 1.5, eje: 'x' },
  { r: [-7.717, 4.657, -4.934, 8.627], y: 0.371 },
  { r: [-7.717, 8.627, -5.052, 11.419], y: 0.371, y2: -0.537, eje: 'z' },
  { r: [-10.42, 11.419, -5.052, 14.18], y: -0.537 },
  { r: [-13.963, 11.419, -10.42, 14.18], y: -1.59, y2: -0.537, eje: 'x' },
  { r: [-16.642, 11.419, -13.963, 14.18], y: -1.59 },
  { r: [-16.642, 14.18, -14.034, 15.977], y: -1.59, y2: -0.83, eje: 'z' },
  { r: [-18.177, 15.977, -14.034, 19.53], y: -0.83 },
];
export const VISTAS = [
  // Mirador, atril, vistas primera y segunda.
  [0.508, 5.846, 1.5, 0.436, 8.066, 2.662, 1.982],
  [-6.276, 6.664, 0.371, -6.173, 3.946, -1.756, -1.198],
  [-8.698, 12.681, -0.537, -8.836, 10.732, -2.337, 0.474],
  [-16.146, 17.512, -0.83, -18.899, 17.816, 1.351, -0.739],
];
export const MIRADORES: Rincon[] = VISTAS.map(([x, z, y, , , vista, segunda], i) => ({
  ...ESPIGON.paradas[i],
  x,
  z,
  vista,
  detalle: { tema: 'espigon-roque', x, y, z, segunda },
}));

/** Remate de piedra donde la graja apoya las patas. */
export const PERCHA = { x: -19.116, y: 0.233, z: 19.397 };
export const GRAJA_DEL_ROQUE: Rincon = {
  ...GRAJA,
  x: -17.128,
  z: 18.954,
  vista: 3.827,
  detalle: { ...PERCHA, tema: 'graja', segunda: 2.631 },
};


/** La graja es un desvío al final de la ruta. Desde ella también se vuelve a la cumbre. */
export function siguienteMirador(nombre: string) {
  if (nombre === ESPIGON.cumbre) return MIRADORES[0].nombre;
  const i = MIRADORES.findIndex(p => p.nombre === nombre);
  return i < 0 ? ESPIGON.cumbre : MIRADORES[i + 1]?.nombre ?? ESPIGON.cumbre;
}
