/** Se guarda el último relieve iluminado, nunca la posición en pleno salto. */
export const VENTANA_DE_LAVA = 'ventana-de-lava';
export const RELIEVES = ['lapa', 'burgado', 'erizo'] as const;
export type Relieve = (typeof RELIEVES)[number];
export function leerRelieve(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < RELIEVES.length ? n : undefined;
}
