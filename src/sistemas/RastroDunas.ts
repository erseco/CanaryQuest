import type { EstadoMision } from './SaveManager';
import { MISIONES } from '../data/misiones';

export const PASTOR = 'pastor-roque-nublo';

interface Punto { x: number; y: number }

/** Las partidas v1 antiguas solo guardaban un contador. Conservamos ese número
 * y damos prioridad a las cabras concretas que sí se conocen. */
export function cabrasPendientes(puntos: { id?: number; x?: number; y?: number }[], estado?: EstadoMision) {
  const paso = estado?.estado === 'activa' ? MISIONES[PASTOR].pasos[estado.paso] : null;
  if (paso?.tipo !== 'recoger' || paso.item !== 'cabra') return [];
  const faltan = Math.max(0, paso.cantidad - (estado?.progreso ?? 0));
  const encontradas = Array.isArray(estado?.origenes) ? estado.origenes : [];
  const sitios: typeof puntos = puntos.length ? puntos : [{ x: 200, y: 280 }, { x: 420, y: 320 }, { x: 560, y: 240 }];
  if (!faltan) return [];
  const pelajes = ['cabra', 'cabra-pinta', 'cabra-castana'];
  return sitios.map(({ x = 200, y = 300, id }, i) => ({
    x, y, origen: `dunas-${id ?? x + '-' + y}`, textura: pelajes[i % pelajes.length],
  }))
    .filter(c => !encontradas.includes(c.origen)).slice(-faltan);
}

/** Las tres cabras de Tiled (2, 3 y 4) mantienen el pelaje al regresar al mirador. */
export function cabrasEnElMirador(estado?: EstadoMision) {
  const todas = [2, 3, 4];
  if (!estado || estado.estado === 'pendiente') return [];
  if (estado.estado === 'completada' || estado.paso >= 2) return todas;
  if (estado.paso !== 1) return [];
  const pendientes = cabrasPendientes(todas.map(id => ({ id })), estado);
  return todas.filter(id => !pendientes.some(c => c.origen === 'dunas-' + id));
}

/** Pezuñas alternas en un arco que enlaza el comienzo del sendero con cada cabra. */
export function huellas(desde: Punto, hasta: Punto) {
  const dx = hasta.x - desde.x, dy = hasta.y - desde.y;
  const n = Math.ceil(Math.hypot(dx, dy) / 25);
  // El ramal de poniente pasa al oeste del afloramiento de roca del mapa.
  const curva = Math.sign(dx) * Math.min(110, Math.abs(dx) * 0.4);
  return Array.from({ length: Math.max(0, n - 1) }, (_, i) => {
    const t = (i + 1) / n;
    return {
      x: desde.x + dx * t + Math.sin(t * Math.PI) * curva + (i % 2 ? 3 : -3),
      y: desde.y + dy * t,
    };
  });
}

// El cangrejo necesita una salida libre. El jugador puede marcar el desvío sin espada.
export const MIN_PASO = 60, MAX_PASO = 168;
export function distanciaAlCangrejo(jugador: Punto, animal: Punto) {
  const d = Math.hypot(jugador.x - animal.x, jugador.y - animal.y);
  return d < MIN_PASO ? 'cerca' : d > MAX_PASO ? 'lejos' : 'libre';
}
