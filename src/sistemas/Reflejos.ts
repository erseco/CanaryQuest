/** Se guarda el último reflejo que ya quedó fijo. Al cambiar de
 * observación la siguiente empieza con los tres segmentos sueltos. */
export const VISOR = 'visor-de-garafia';
export const POR_ESTRELLA = 3;
export const REFLEJOS = POR_ESTRELLA * 3;

export function marcaReflejos(valor: unknown) {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0 && valor < REFLEJOS ? valor : undefined;
}
