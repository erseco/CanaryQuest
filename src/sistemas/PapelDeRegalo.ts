/** El papel que envolvía la caja se pliega al entregar la merienda. */
export const PARDELA_PAPEL = 'pardela-de-papel';
export const TRAMOS_MERIENDA = 3;
export function marcaMerienda(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < TRAMOS_MERIENDA ? n : undefined;
}
