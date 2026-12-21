/** La partida recuerda la última maniobra completada. Al acabar,
 * la pluma ya está en la mochila y la siguiente vuelta arranca en el mar. */
export const PLUMA_PLATA = 'pluma-de-plata';
export type EscalaVuelo = 1 | 2 | 3;
export function leerVuelo(valor: unknown): EscalaVuelo | undefined {
  return valor === 1 || valor === 2 || valor === 3 ? valor : undefined;
}
