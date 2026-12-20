import type { Timbre } from './ToqueDelPozo';
export type Pulso = Timbre | null;
export const TAMBOR_POZO = 'tambor-del-pozo';
export const VERSOS_POZO = 4;
/** La visita guarda únicamente versos ya contestados. Al recargar
 * se escucha de nuevo la llamada del verso pendiente. */
export function marcaCoplas(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < VERSOS_POZO ? n : undefined;
}

export const PULSOS_LIBRES = 8;
export function leerCompasPozo(valor: unknown): Pulso[] | undefined {
  if (!Array.isArray(valor) || !valor.length || valor.length > PULSOS_LIBRES) return;
  // El silencio explícito es parte de la música. Una nota inválida
  // no se descarta aisladamente porque desplazaría todas las demás.
  for (const p of valor) if (p !== null && p !== 'grave' && p !== 'abierto' && p !== 'seco') return;
  return valor.slice();
}
