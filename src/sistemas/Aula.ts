import { PUEBLOS, type Pueblo } from '../data/pueblos';
import { inicio, transitable } from '../puerto/paseo';
import { AULA } from '../data/dialogos';
import { CAMISAS, esPersonaje, VIAJEROS, type Personaje, type Atuendo } from './Viajero';
import type { Partida } from './SaveManager';

export interface Paso {
  x: number;
  z: number;
  giro: number;
  ropa: Atuendo;
}

export interface Compa {
  personaje?: Personaje;
  numero: number;
  paso: Paso | null;
}

export function nombreEnSala(grupo: Compa[], numero: number) {
  const personaje = (m: Compa) => m.personaje ?? VIAJEROS[m.numero - 1];
  const id = personaje(grupo.find(m => m.numero === numero) ?? { numero, paso: null });
  const nombre = AULA.jugadores[id];
  return grupo.some(m => m.numero !== numero && personaje(m) === id) ? nombre + ' ' + numero : nombre;
}

export const PLAZAS = 4;
export const MINUTOS = 45;
export const CODIGO = /^[0-9A-F]{8}$/;

export function esPueblo(id: unknown): id is Pueblo {
  return typeof id === 'string' && Object.hasOwn(PUEBLOS, id);
}

export function encuentro(pueblo: Pueblo) {
  const salida = inicio(pueblo);
  const { rincones, plano } = PUEBLOS[pueblo];
  return rincones.find(r => !r.tramo && transitable(r.x, r.z, pueblo) && (pueblo === 'mogan'
    ? r.x === plano.espigon : Math.hypot(salida.x - r.x, salida.z - r.z) > 3));
}

/** Reconstruir cada mensaje evita retransmitir campos libres de un dispositivo a otro. */
export function leerPaso(p: unknown, pueblo: Pueblo): Paso | null {
  if (!p || typeof p !== 'object') return null;
  const { x, z, giro, ropa } = p as Paso;
  if (![x, z, giro].every(Number.isFinite) || Math.abs(giro) > Math.PI + 0.001 || !transitable(x, z, pueblo)
    || typeof ropa?.camisa !== 'string' || !Object.hasOwn(CAMISAS, ropa.camisa)) return null;
  return { x, z, giro, ropa: {
    ...(esPersonaje(ropa.personaje) && { personaje: ropa.personaje }),
    camisa: ropa.camisa, gafas: ropa.gafas === true, abrigo: ropa.abrigo === true,
    gorro: ropa.gorro === true, sombrero: ropa.gorro !== true && ropa.sombrero === true,
  } };
}

export function reunidos(pueblo: Pueblo, grupo: Compa[]) {
  const meta = encuentro(pueblo);
  return !!meta && grupo.length >= 2 && grupo.every(({ paso }) =>
    paso && Math.hypot(meta.x - paso.x, meta.z - paso.z) < 1.8);
}

export function sellarPostal(p: Partida, pueblo: Pueblo) {
  if (!p.visitas?.includes(pueblo) || p.selladas?.includes(pueblo)) return false;
  (p.selladas ??= []).push(pueblo);
  return true;
}
