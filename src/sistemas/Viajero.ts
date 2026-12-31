import { PUEBLOS, type Pueblo } from '../data/pueblos';
import type { Partida } from './SaveManager';
import { TEIDE_ID } from './AgujaTeide';
import { aspectoCan } from './Chispa';
import { SOL } from './Galerias';

export const CAMISAS = {
  mar: '#168897', coral: '#de4b43', pino: '#378754', retama: '#ecaa25', violeta: '#8855ba',
};
export type Camisa = keyof typeof CAMISAS;
export const PERSONAJES = {
  airam: { piel: '#e6a370', pelo: '#4a2d23', camisa: 'mar', peinado: 'corto' },
  yaiza: { piel: '#945134', pelo: '#271c26', camisa: 'coral', peinado: 'coletas' },
  yeray: { piel: '#b9744d', pelo: '#251923', camisa: 'retama', peinado: 'rizos' },
  ithaisa: { piel: '#ffcb9c', pelo: '#9d4324', camisa: 'violeta', peinado: 'melena' },
  jonay: { piel: '#d88b60', pelo: '#231e1f', camisa: 'pino', peinado: 'corto' },
  guacimara: { piel: '#b86d45', pelo: '#422126', camisa: 'mar', peinado: 'melena' },
  ayoze: { piel: '#ffbf8a', pelo: '#975122', camisa: 'coral', peinado: 'rizos' },
  guayarmina: { piel: '#f1a67b', pelo: '#663112', camisa: 'pino', peinado: 'coletas' },
  nauzet: { piel: '#83452e', pelo: '#20191d', camisa: 'violeta', peinado: 'corto' },
} as const;
export type Personaje = keyof typeof PERSONAJES;
export const VIAJEROS = Object.keys(PERSONAJES) as Personaje[];
export function esPersonaje(id: unknown): id is Personaje {
  return typeof id === 'string' && Object.hasOwn(PERSONAJES, id);
}

export interface Atuendo {
  personaje?: Personaje;
  camisa: Camisa;
  gafas: boolean;
  sombrero: boolean;
  abrigo?: boolean;
  gorro?: boolean;
}

export const PREMIOS = { gafas: 2, sombrero: 3 };

export function atuendo(p: Partida, plaza = 0): Atuendo {
  const n = p.visitas?.length ?? 0;
  const a = p.atuendo;
  const personaje = esPersonaje(a?.personaje) ? a.personaje : VIAJEROS[plaza - 1];
  const gorro = p.mapaTeide === 2 && a?.gorro === true;
  return {
    ...(personaje && { personaje }),
    camisa: typeof a?.camisa === 'string' && Object.hasOwn(CAMISAS, a.camisa) ? a.camisa : personaje ? PERSONAJES[personaje].camisa : 'mar',
    gafas: n >= PREMIOS.gafas && a?.gafas === true,
    sombrero: !gorro && n >= PREMIOS.sombrero && a?.sombrero === true,
    ...(p.mapaTeide && a?.abrigo === true && { abrigo: true }),
    ...(gorro && { gorro: true }),
  };
}

/** En La Rambleta se presta el equipo sin sustituir el atuendo elegido para la costa. */
export function paraPasear(p: Partida, estilo = atuendo(p)): Atuendo {
  return p.pueblo === 'teide' && p.mapaTeide === 2
    ? { ...estilo, gorro: true, abrigo: true, sombrero: false } : estilo;
}

export function resolverSubida(p: Partida, respuesta: string) {
  if (p.mapaTeide === 2 || respuesta !== (p.mapaTeide ? '8' : 'tenerife')) return false;
  p.mapaTeide = p.mapaTeide ? 2 : 1;
  return true;
}

export function recuperarViajero(p: Partida) {
  if (Array.isArray(p.visitas)) {
    p.visitas = [...new Set(p.visitas.filter(v => typeof v === 'string' && Object.hasOwn(PUEBLOS, v)))];
  } else delete p.visitas;
  if (Array.isArray(p.selladas)) p.selladas = [...new Set(p.selladas.filter(v => p.visitas?.includes(v)))];
  else delete p.selladas;
  if (p.postal !== undefined && p.postal !== 'mapa' && !p.visitas?.includes(p.postal)) delete p.postal;
  if (typeof p.chispa !== 'boolean' || !p.visitas?.includes('mogan')) delete p.chispa;
  if (aspectoCan(p) === 'playa') delete p.chapa;
  // Las partidas anteriores ya podían estar dentro del Teide o haber avanzado en sus galerías.
  const m = p.misiones[TEIDE_ID];
  if (p.pueblo === 'teide' || p.visitas?.includes('teide') || p.disco || p.inventario.includes(SOL)
    || m?.estado === 'activa' || m?.estado === 'completada' || p.simbolos.includes('tenerife')) p.mapaTeide = 2;
  else if (p.mapaTeide !== 1 && p.mapaTeide !== 2) delete p.mapaTeide;
  // Mantener el aspecto de las partidas guardadas con el catálogo anterior.
  const anterior: unknown = p.atuendo?.personaje;
  if (p.atuendo && anterior === 'dacil') p.atuendo.personaje = 'yaiza';
  if (p.atuendo && anterior === 'nayra') p.atuendo.personaje = 'ithaisa';
  if (p.atuendo) p.atuendo = atuendo(p);
  else delete p.atuendo;
}

export function postalActiva(p: Partida): Pueblo | undefined {
  return p.postal === 'mapa' ? undefined : p.postal ?? p.visitas?.at(-1);
}

/** Solo se llama tras abrir el paseo, nunca desde la portada ni al reservar el viaje. */
export function descubrir(p: Partida, pueblo: Pueblo) {
  const visitas = p.visitas ??= [];
  if (visitas.includes(pueblo)) return false;
  visitas.push(pueblo);
  return true;
}
