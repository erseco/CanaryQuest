import { LUCES, sieteLuces, TEIDE_ID } from './AgujaTeide';
import { SOL } from './Galerias';
import type { Partida } from './SaveManager';

export const ENTRADA_TEIDE = 'entrada-teide',
  SOMBRA_TEIDE = 'guayota',
  ESPIRITU = 'espiritu-teide';
export const RAYOS = LUCES.length;
type Cuaderno = Pick<Partida, 'simbolos' | 'inventario' | 'misiones'>;

export function corazonAbierto(p: Pick<Cuaderno, 'simbolos' | 'inventario'>) {
  return sieteLuces(p.simbolos) && p.inventario.includes(SOL);
}
/** El disco se puede ganar antes de viajar a todas las islas. */
export function turnoTeide(p: Cuaderno) {
  if (!corazonAbierto(p)) return 'galerias';
  const m = p.misiones[TEIDE_ID];
  if (m?.estado === 'completada') return 'recuerdo';
  if (m?.estado === 'activa' && m.paso === 2) return 'amanecer';
  return 'guayota';
}
export function rayosGuardados(p: Cuaderno, n: unknown) {
  const m = p.misiones[TEIDE_ID];
  return typeof n === 'number' &&
    Number.isInteger(n) &&
    n > 0 &&
    n < RAYOS &&
    m?.estado === 'activa' &&
    m.paso === 1 &&
    corazonAbierto(p)
    ? n
    : 0;
}
