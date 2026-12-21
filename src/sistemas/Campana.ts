/** Se conserva el último remolino, amarre o lectura completa, nunca las
 * coordenadas de la nave, la deriva ni el ángulo fugaz del visor. */
export const CAMPANA_BAJON = 'campana-de-el-bajon';
export type Inmersion = { zona: number; paso: number; ecos: number };
export function leerInmersion(datos: unknown): Inmersion | undefined {
  if (!datos || typeof datos !== 'object') return;
  const { zona, paso, ecos } = datos as Inmersion;
  const entero = (n: number, tope: number) => Number.isInteger(n) && n >= 0 && n <= tope;
  if (!entero(zona, 2) || !entero(paso, zona + 2) || !entero(ecos, zona + 1)) return;
  if (ecos > 0 && paso !== zona + 2) return;
  if ((!zona && !paso) || (zona === 2 && ecos === 3)) return;
  return { zona, paso, ecos };
}
