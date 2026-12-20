import type { Rincon, Suelo } from '../../data/pueblos';
import { VEGA as v } from '../../data/dialogos';

export const NIVEL = 1.6,
  ALTO = 2.034;
export const PASO = -48,
  OESTE = -8.97,
  ESTE = -3.09;

/** El tablero salva el arenal de lado a lado. El ramal hacia el sur
 * sigue dando acceso al punto de llegada de las primeras partidas. */
export const VEREDAS: Suelo[] = [
  { r: [OESTE, PASO - 0.902, ESTE, PASO + 0.902], y: NIVEL },
  { r: [-11.98, -49.181, OESTE, -43.703], y: NIVEL },
  { r: [-17.26, -49.181, -11.98, -46.82], y: NIVEL },
  { r: [-17.26, -55.012, -14.587, -49.181], y: ALTO, y2: NIVEL },
  { r: [-20.914, -56.726, -10.152, -55.012], y: ALTO },
  { r: [-20.914, -61.831, -19.103, -56.726], y: ALTO },
];
export type Motivo = 'gavia' | 'puente' | 'olivo' | 'ermita';
function parada(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  return { ...v[motivo], x, z, vista: 0, detalle: { tema: 'vega', motivo, x: a, y, z: b, segunda: 1 } };
}
export const VISITAS: Rincon[] = [
  parada('gavia', 10.5, -26, 4.822, 1.127, -25.5),
  parada('puente', -6.134, PASO, -6.034, 1.21, PASO),
  parada('olivo', -15.846, -51.158, -13.21, 3.319, -51.741),
  parada('ermita', -15.88, -55.921, -14.871, 4.138, -57.551),
  { ...v.convento, x: 4, z: -53, vista: 0 },
];
const pasos = [v.gavia, v.puente, v.olivo, v.ermita, v.convento, v.plaza];
export function siguienteVega(x: number, z: number, actual?: string) {
  const i = actual
    ? pasos.findIndex(r => r.nombre === actual)
    : VISITAS.findIndex(r => Math.hypot(x - r.x, z - r.z) < 1.041);
  if (i >= 0) return pasos[(i + 1) % pasos.length];
  if (x <= OESTE) return z < -53 ? v.ermita : v.olivo;
  if (z < -49) return v.convento;
  return z < -25 ? v.puente : v.gavia;
}
