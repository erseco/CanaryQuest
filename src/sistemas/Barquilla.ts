import type { EstadoMision } from './SaveManager';

export const ID_APAREJOS = 'aparejos-pescador';
export type Agua = { x: number; z: number };
export interface Barquilla extends Agua {
  giro: number;
  recogidos: number;
  paladas: number;
}

export const AMARRE = { x: -2.116, z: 8.71 };
export const CESTOS = [
  { x: -1.78, z: 14.665 },
  { x: 10.74, z: 17.461 },
  { x: 3.514, z: 25.179 },
] as const;
export const BOYAS = [
  { x: 3.297, z: 15.98 },
  { x: 5.773, z: 21.317 },
];
export const RADIO_BOYA = 0.428;
export const RADIO_REMO = 1.5;
export const distancia = (a: Agua, b: Agua) => Math.hypot(a.x - b.x, a.z - b.z);
export const origenCesto = (i: number) => `barquilla-${i + 1}`;

// En metros del puerto de Caleta de Sebo. Se reserva espacio para que ambas
// palas pasen por fuera del casco al girar, incluso al atravesar una esquina.
const AMARRADOS = [
  [-8, -4.27, 15.72, 20.689],
  [1.476, 3.682, 9.184, 11.632],
  [6.982, 10.74, 3.31, 13.858],
  [13.66, 15.76, 14.431, 16.668],
];
const DIQUES = [
  [10.86, 23, 0, 13.793],
  [9.939, 23, 21.016, 24.265],
  [8.97, 24, 24.982, 29],
  [-8, 1.04, 25.909, 31],
];
export type Freno = 'limite' | 'proa' | 'dique' | 'boya';

function toca(p: Agua, cajas: number[][], r: number) {
  for (const [x0, x1, z0, z1] of cajas) {
    const dx = Math.max(0, x0 - p.x, p.x - x1),
      dz = Math.max(0, z0 - p.z, p.z - z1);
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}
export function freno(p: Agua, r = RADIO_REMO): Freno | undefined {
  if (!(p.x >= -3.13 && p.x <= 12.53 && p.z >= 8.33 && p.z <= 26.06)) return 'limite';
  if (toca(p, AMARRADOS, r)) return 'proa';
  if (toca(p, DIQUES, r)) return 'dique';
  for (const boya of BOYAS) if (distancia(p, boya) < r + RADIO_BOYA) return 'boya';
}

export function alAgua(recogidos = 0, paladas = 0): Barquilla {
  const { x, z } = [AMARRE, ...CESTOS][recogidos] ?? AMARRE;
  const objetivo = CESTOS[recogidos] ?? AMARRE;
  return { x, z, giro: -Math.atan2(objetivo.z - z, objetivo.x - x), recogidos, paladas };
}

export function cestosABordo(m?: EstadoMision) {
  if (m?.estado === 'completada' || (m?.estado === 'activa' && m.paso >= 2)) return CESTOS.length;
  if (m?.estado !== 'activa' || m.paso !== 1 || !Number.isInteger(m.progreso)) return 0;
  return Math.min(CESTOS.length - 1, Math.max(0, m.progreso));
}

export function recuperarBarquilla(b: Barquilla | undefined, m?: EstadoMision): Barquilla | undefined {
  if (!b || m?.estado !== 'activa' || m.paso !== 1 || cestosABordo(m) !== b.recogidos) return;
  const { x, z, giro, paladas, recogidos } = b;
  if (![x, z, giro].every(Number.isFinite) || freno(b) || !Number.isSafeInteger(paladas) || paladas < 0 || paladas > 1e6)
    return;
  return { x, z, giro: Math.atan2(Math.sin(giro), Math.cos(giro)), paladas, recogidos };
}
