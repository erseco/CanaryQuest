/** Se guarda un tramo cuando ha pasado hasta el último pez del banco. */
export const MOVIL_CALMAS = 'movil-de-las-calmas';
export const TRAMOS_CALMAS = 3;
export function tramoGueldes(dato: unknown) {
  return typeof dato === 'number' && Number.isInteger(dato) && dato > 0 && dato < TRAMOS_CALMAS ? dato : undefined;
}
