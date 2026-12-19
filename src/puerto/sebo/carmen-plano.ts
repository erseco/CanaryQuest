type Punto = { x: number; z: number };
export const FILAS = [-2.67, -1.749, -0.828, 0.093, 1.014];
export const BANCOS = { x: 2.156, z: -0.828, ancho: 2.076, fondo: 4.331, lado: -1.118, hasta: 1.666 };
export const UMBRAL_CARMEN = { x: 1.592, z: -17.421 };
export const PIEZAS_CARMEN = [
  { x: -2.821, z: -3.961, cx: -2.674, cy: 1.541, cz: -5.568 },
  { x: -0.43, z: -3.98, cx: 0, cy: 0.935, cz: -5.871 },
  { x: 0.327, z: -4.053, cx: 0, cy: 2.498, cz: -7.741 },
  { x: 3.029, z: -3.937, cx: 3.095, cy: 1.292, cz: -5.641 },
] as const;
const delante = -3.332,
  detras = BANCOS.hasta;
const pasillo = (x: number) => (Math.abs(x) <= 0.79 ? 0 : Math.abs(x) >= 3.52 ? Math.sign(x) : undefined);
const cruce = (z: number) => z <= delante || z >= detras;
export function sueloCarmen(x: number, z: number) {
  return Math.abs(x) <= 4.164 && z >= -4.379 && z <= 2.8 && (cruce(z) || pasillo(x) !== undefined);
}

/** Los bancos dejan tres pasillos comunicados por ambos extremos.
 * En un cruce se puede cambiar de pasillo, nunca saltar sobre una fila. */
export function rutaCarmen(a: Punto, b: Punto): Punto[] {
  if (!sueloCarmen(a.x, a.z) || !sueloCarmen(b.x, b.z)) return [];
  const p = pasillo(a.x),
    q = pasillo(b.x);
  if ((p !== undefined && p === q) || Math.max(a.z, b.z) <= delante || Math.min(a.z, b.z) >= detras) return [b];
  if (cruce(a.z) && q !== undefined) return [{ x: b.x, z: a.z }, b];
  if (cruce(b.z) && p !== undefined) return [{ x: a.x, z: b.z }, b];
  if (cruce(a.z) && cruce(b.z)) return [{ x: 0, z: a.z }, { x: 0, z: b.z }, b];
  const z = a.z + b.z < delante + detras ? -3.816 : 2.06;
  return [{ x: a.x, z }, { x: b.x, z }, b];
}
