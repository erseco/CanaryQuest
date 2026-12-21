/** Se guarda el último cambio de estrato, sin serializar las animaciones. */
export const NUBE = 'nube-de-ventejis';
export const ESTRATOS = 3;
export function etapaGuardada(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < ESTRATOS ? n : undefined;
}
