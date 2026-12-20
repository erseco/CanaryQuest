/** Un insecto por encuentro. Al volver se empieza en la última huella,
 * sin guardar trayectorias ni tiempos de la partida anterior. */
export const CAMINERO = 'caminero-de-cuerda';
export const POR_PRADO = 3;
export const PICOTEOS = POR_PRADO * 3;

export function marcaPicoteos(valor: unknown) {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0 && valor < PICOTEOS ? valor : undefined;
}
