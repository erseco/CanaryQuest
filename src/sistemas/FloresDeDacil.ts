/** Se conservan las vueltas enteras, los moldes llenos y los dulces
 * que ya salieron del horno. No hay un reloj en marcha al cargar. */
export const CAJA_DACIL = 'caja-de-quesadillas';
export const POR_TANDA = 3;
export const TAREA_DACIL = 3 * POR_TANDA;
export function marcaHornada(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < TAREA_DACIL ? n : undefined;
}
