import { PUEBLOS, type Pueblo } from '../data/pueblos';
import type { Partida } from './SaveManager';

export const CAMISAS = {
  mar: '#168897', coral: '#de4b43', pino: '#378754', retama: '#ecaa25', violeta: '#8855ba',
};
export type Camisa = keyof typeof CAMISAS;
export interface Atuendo {
  camisa: Camisa;
  gafas: boolean;
  sombrero: boolean;
}

export const PREMIOS = { gafas: 2, sombrero: 3 };

export function atuendo(p: Partida): Atuendo {
  const n = p.visitas?.length ?? 0;
  const a = p.atuendo;
  return {
    camisa: typeof a?.camisa === 'string' && Object.hasOwn(CAMISAS, a.camisa) ? a.camisa : 'mar',
    gafas: n >= PREMIOS.gafas && a?.gafas === true,
    sombrero: n >= PREMIOS.sombrero && a?.sombrero === true,
  };
}

export function recuperarViajero(p: Partida) {
  if (Array.isArray(p.visitas)) {
    p.visitas = [...new Set(p.visitas.filter(v => typeof v === 'string' && Object.hasOwn(PUEBLOS, v)))];
  } else delete p.visitas;
  if (p.atuendo) p.atuendo = atuendo(p);
  else delete p.atuendo;
}

/** Solo se llama tras abrir el paseo, nunca desde la portada ni al reservar el viaje. */
export function descubrir(p: Partida, pueblo: Pueblo) {
  const visitas = p.visitas ??= [];
  if (visitas.includes(pueblo)) return false;
  visitas.push(pueblo);
  return true;
}
