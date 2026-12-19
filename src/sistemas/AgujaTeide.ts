import type { IslaId } from '../data/islas';
import type { Pueblo } from '../data/pueblos';
import type { Partida } from './SaveManager';
import { MISIONES } from '../data/misiones';

export const TEIDE_ID = 'mazmorra-del-teide';
export const LUCES = [
  { isla: 'el-hierro', lugar: 'el-julan', mision: 'petroglifos-julan' },
  { isla: 'la-palma', lugar: 'roque-de-los-muchachos', mision: 'lente-del-observatorio' },
  { isla: 'la-gomera', lugar: 'garajonay', mision: 'silbo-del-bosque' },
  { isla: 'gran-canaria', lugar: 'dunas', mision: 'pastor-roque-nublo' },
  { isla: 'fuerteventura', lugar: 'betancuria', mision: 'queso-majorero' },
  { isla: 'lanzarote', lugar: 'jameos', mision: 'agua-de-los-jameos' },
  { isla: 'la-graciosa', lugar: 'caleta-de-sebo', mision: 'aparejos-pescador' },
] as const satisfies readonly { isla: Exclude<IslaId, 'tenerife'>; lugar: Pueblo; mision: string }[];

export type IslaDeLuz = (typeof LUCES)[number]['isla'];
export function cuantasLuces(simbolos: readonly IslaId[]) {
  return LUCES.filter(l => simbolos.includes(l.isla)).length;
}
export function sieteLuces(simbolos: readonly IslaId[]) {
  return cuantasLuces(simbolos) === LUCES.length;
}

/** Señala antes un encargo a medias que otro por empezar.
 * Ninguna pieza adelantará el progreso de una partida al consultarla. */
export function orientacion({ simbolos, misiones }: Pick<Partida, 'simbolos' | 'misiones'>) {
  const piezas = LUCES.map(l => {
    const estado = misiones[l.mision];
    const hecha = simbolos.includes(l.isla);
    const activa = !hecha && estado?.estado === 'activa';
    const paso = activa && Number.isInteger(estado.paso) && MISIONES[l.mision].pasos[estado.paso] ? estado.paso : 0;
    const destino: Pueblo = l.isla === 'lanzarote' && paso === 3 ? 'timanfaya' : l.lugar;
    return { ...l, hecha, activa, paso, destino };
  });
  const a = piezas.findIndex(p => p.activa);
  const siguiente = a >= 0 ? a : piezas.findIndex(p => !p.hecha);
  return { piezas, siguiente, total: cuantasLuces(simbolos) };
}

/** El camino corto al girar la rueda, incluso entre la séptima y la primera. */
export function giroAguja(angulo: number, indice: number) {
  const vuelta = Math.PI * 2;
  const delta = (-indice * vuelta) / LUCES.length - angulo;
  return angulo + Math.atan2(Math.sin(delta), Math.cos(delta));
}
