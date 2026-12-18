import { MISIONES } from '../data/misiones';
import type { CasaPuerto } from '../data/pueblos';
import type { Partida } from './SaveManager';

/** Hielo en capas, una red de tres rombos y un cuenco levantado a mano. */
export type Oficio = 'lonja' | 'red' | 'barro';

// Los tres rombos se tocan en los nudos 4 y 7. Un hilo no se cose dos veces.
export const NUDOS = [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 2], [4, 1], [5, 0], [5, 2], [6, 1]];
export const HILOS = [[0, 1], [1, 3], [3, 2], [2, 0], [3, 4], [4, 6], [6, 5], [5, 3], [6, 7], [7, 9], [9, 8], [8, 6]];

export function cosido(pasos: readonly number[], a: number, b: number) {
  return pasos.some((n, i) => (n === a && pasos[i + 1] === b) || (n === b && pasos[i + 1] === a));
}

export function vecinos(pasos: readonly number[]) {
  const punta = pasos.at(-1);
  return HILOS.filter(([a, b]) => (a === punta || b === punta) && !cosido(pasos, a, b))
    .map(([a, b]) => a === punta ? b : a);
}

// Una pista siempre deja un recorrido que permite acabar. Si no lo hay, toca deshacer.
export function pistaRed(pasos: readonly number[]): number | undefined {
  return vecinos(pasos).find(n => pasos.length === HILOS.length || pistaRed([...pasos, n]) !== undefined);
}

export const PERFIL = [3, 5, 6, 7, 6];
export const CAPAS = ['hielo', 'pescado', 'hielo'] as const;
export const inicioOficio = (oficio: Oficio): number[] => oficio === 'red' ? [0] : [];

export function terminado(oficio: Oficio, pasos: readonly number[]) {
  if (oficio === 'red') return pasos.length === HILOS.length + 1 && pasos.at(-1) === 0;
  return pasos.length === (oficio === 'barro' ? PERFIL.length : CAPAS.length);
}

/** Devuelve el mismo estado si la acción no encaja. Solo se guardan las jugadas válidas. */
export function trabajar(oficio: Oficio, pasos: number[], opcion: number): number[] {
  if (terminado(oficio, pasos)) return pasos;
  const vale = oficio === 'red' ? vecinos(pasos).includes(opcion)
    : oficio === 'barro' ? opcion === PERFIL[pasos.length]
    : opcion === (CAPAS[pasos.length] === 'hielo' ? 0 : 1);
  return vale ? [...pasos, opcion] : pasos;
}

/** Reproduce también los guardados para descartar trazos imposibles sin perder la partida. */
export function reanudar(oficio: Oficio, guardado?: number[]): number[] {
  let pasos = inicioOficio(oficio);
  if (!Array.isArray(guardado) || (oficio === 'red' && guardado[0] !== 0)) return pasos;
  for (const n of guardado.slice(pasos.length)) {
    const siguiente = trabajar(oficio, pasos, n);
    if (pasos === siguiente) break;
    pasos = siguiente;
  }
  return pasos;
}

/** Los trabajos adelantados cuentan al aceptar el encargo. Nunca se repite un paso de la v1. */
export function entregas(partida: Partida, casas: CasaPuerto[]) {
  const id = 'pesca-de-mogan';
  const mision = partida.misiones[id];
  const pendientes: string[] = [];
  if (mision?.estado !== 'activa') return pendientes;
  for (const paso of MISIONES[id].pasos.slice(mision.paso)) {
    if (paso.tipo !== 'llegar') break;
    const oficio = casas.find(c => c.llegar === paso.poi)?.oficio;
    if (!oficio || !terminado(oficio, reanudar(oficio, partida.oficios?.[oficio]))) break;
    pendientes.push(paso.poi);
  }
  return pendientes;
}
