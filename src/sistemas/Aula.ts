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
  return AULA.jugadores[grupo.find(m => m.numero === numero)?.personaje ?? VIAJEROS[numero - 1]];
}

export const PLAZAS = VIAJEROS.length;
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

/** Coordenadas absolutas en milésimas. En los bordes se conserva el paso exacto. */
export function posicion(paso: Paso, pueblo: Pueblo) {
  const x = Math.round(paso.x * 1000), z = Math.round(paso.z * 1000);
  return transitable(x / 1000, z / 1000, pueblo) ? [x, z, Math.round(paso.giro * 1000)] : null;
}

export function moverPaso(p: unknown, anterior: Paso | null, pueblo: Pueblo) {
  if (!anterior || !Array.isArray(p) || p.length !== 3 || !p.every(Number.isSafeInteger)) return null;
  return leerPaso({ x: p[0] / 1000, z: p[1] / 1000, giro: p[2] / 1000, ropa: anterior.ropa }, pueblo);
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
