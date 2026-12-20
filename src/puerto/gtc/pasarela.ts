/** Pasarela de visita. El origen se alinea con la puerta exterior.
 * El mirador da al foso. El centro de giro está 13,5 m más allá. */
export const ACCESO_GTC = { x: 10.97, z: -38 };
export const EJE_GTC = { x: 0, y: 6.115, z: -13.54 };
export const MANDO_GTC = { x: 5.669, z: -0.854, ancho: 2.488, fondo: 1.923, lado: -4.425, hasta: 0.404 };
export const VISTAS_GTC = [
  { x: -0.787, z: -1.913, cx: -2.727, cz: -13.42 },
  { x: -3.899, z: -1.892, cx: 0.075, cz: -13.54 },
  { x: -5.637, z: 0.706, cx: -2.015, cz: -6.321 },
  { x: 3.806, z: -1.899, cx: 9.667, cz: -12.421 },
  { x: 0.491, z: -1.916, cx: 3.651, cz: 3.574 },
  { x: 5.457, z: 0.683, cx: 5.476, cz: -0.884 },
] as const;
type Punto = { x: number; z: number };
const limite = 4.069,
  paso = 0.404;
export function sueloGtc(x: number, z: number) {
  return z >= -1.98 && z <= 2.8 && Math.abs(x) <= (z < paso ? limite : 6.907);
}
export function rutaGtc(a: Punto, b: Punto): Punto[] {
  if (!sueloGtc(a.x, a.z) || !sueloGtc(b.x, b.z)) return [];
  if (Math.min(a.z, b.z) >= paso || Math.max(Math.abs(a.x), Math.abs(b.x)) <= limite) return [b];
  // Bordear el pupitre por el pasillo que comunica los dos laterales.
  const x = a.z < paso ? a.x : b.x;
  return [{ x, z: 0.548 }, b];
}
