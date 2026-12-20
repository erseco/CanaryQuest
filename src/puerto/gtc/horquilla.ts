import type * as T from 'three';
import type { TallerGtc, Punto } from './piezas';
import { grupo, PI, sin, cos, rojo, granate, bermellon, senal, blanco, niebla, acero, humo, hondo, tinta } from './piezas';

const azul = '#326f98';
export const ANILLO = -10.129;
/** El pilar permanece fijo. Solo la horquilla y los dos instrumentos
 * laterales giran sobre la pista circular de dieciséis metros. */
export function rodadura(o: TallerGtc, centro: T.Group) {
  const { p, disco, aro, cubo, unir } = o;
  const base = grupo(centro);
  p('#686b75', 0, ANILLO - 1.11, 0, 8.588, 1.832, 8.588, disco);
  p(acero, 0, ANILLO - 0.227, 0, 8.547, 0.174, 8.547, disco);
  p(blanco, 0, ANILLO - 0.067, 0, 8, 0.95, 8, aro, PI / 2);
  p(hondo, 0, ANILLO - 0.154, 0, 7.573, 0.146, 7.573, disco);
  for (let i = 0; i < 60; i++) {
    const a = (PI * i) / 30;
    p(i % 5 ? hondo : senal, 8.59 * sin(a), ANILLO - 0.495, 8.59 * cos(a), 0.143, i % 5 ? 0.167 : 0.495, 0.047, cubo, 0, a);
  }
  unir(base);
  return base;
}

export function horquilla(o: TallerGtc, eje: T.Group) {
  const { p, disco, cubo, aro, poste, viga, unir } = o;
  const yugo = grupo(eje),
    instrumentos = grupo(eje);
  for (const l of [-1, 1]) {
    for (const a of [-0.79, 0.79]) {
      const x = 8 * l * cos(a),
        z = 8 * sin(a);
      p(granate, x, ANILLO + 0.318, z, 1.892, 0.469, 1.074, cubo, 0, -a * l);
      p(bermellon, x, ANILLO + 0.652, z, 1.572, 0.272, 0.877, cubo, 0, -a * l);
      p(senal, x, ANILLO + 0.172, z, 1.407, 0.145, 0.969, cubo, 0, -a * l);
    }
    const rojoLateral = l < 0 ? rojo : bermellon;
    const x = 7.433 * l;
    p(rojoLateral, x, -4.548, 0, 1.221, 9.663, 2.537);
    p(hondo, x * 1.08, -4.683, 0, 0.081, 8.335, 1.658);
    for (const z of [-1, 1]) {
      const pata: Punto = [x, -0.397, 1.478 * z],
        pie: Punto = [5.777 * l, ANILLO + 0.757, 5.866 * z];
      viga(rojo, pata, pie, 0.882);
      viga(granate, [x, -8.843, 1.127 * z], pie, 0.701);
      viga(bermellon, [x, -4.42, 1.251 * z], pie, 0.376);
      viga(rojo, [x, -7.963, 0.919 * z], [x, -7.947, 4.573 * z], 0.43);
      for (let j = 0; j < 7; j++) {
        p(granate, x, -1.728 - j * 1.069, 1.224 * z, 1.352, 0.166, 0.313);
        p(bermellon, x, -1.704 - j * 1.069, 1.394 * z, 0.834, 0.092, 0.057);
      }
    }
    for (const [radio, ancho, dx, color] of [
      [1.958, 0.791, 7.424, rojo],
      [1.628, 1.077, 7.416, blanco],
      [1.469, 1.24, 7.392, humo],
      [1.201, 1.281, 7.427, hondo],
    ] as const)
      p(color, dx * l, 0, 0, radio, ancho, radio, disco, 0, 0, PI / 2);
    // Las riostras de la plataforma Nasmyth se unen al mismo yugo.
    for (const z of [-2.317, 2.317]) {
      viga(rojo, [x, -7.815, Math.sign(z) * 0.807], [l * 13.566, -2.323, z], 0.421);
      viga(granate, [l * 9.671, -5.816, z * 0.658], [l * 9.677, -2.321, z], 0.291);
      p(rojo, l * 10.611, -2.246, z, 6.657, 0.482, 0.321);
    }
    p(humo, l * 10.982, -2.005, 0, 6.303, 0.195, 6.123);
    for (let i = 0; i < 13; i++) p(acero, l * (8.104 + i * 0.474), -1.899, 0, 0.428, 0.035, 6.075);
    for (const k of [-1, 1]) {
      const z = 2.979 * k;
      for (let i = 0; i <= 6; i++) p(bermellon, l * (8.087 + i * 0.973), -1.358, z, 0.054, 1.104, 0.056);
      for (const y of [-0.814, -1.315, -1.812]) p(rojo, l * 11.01, y, z, 5.924, 0.062, 0.062);
    }
    for (const i of [-2, -1, 0, 1, 2]) p(rojo, l * 14.052, -1.358, i * 1.483, 0.052, 1.104, 0.052);
    for (const y of [-0.828, -1.352, -1.806]) p(bermellon, l * 14.052, y, 0, 0.062, 0.063, 5.988);
    unir(yugo);
    // Dos brazos blancos con ventanas de inspección y un paso libre
    // por el eje. El lado derecho lleva el detector de la demostración.
    const tam = l > 0 ? 1 : 0.818;
    for (const [dx, ancho, r, col] of [
      [8.319, 0.339, 1.198, niebla],
      [8.733, 0.532, 0.779, humo],
      [9.236, 0.566, 0.97, blanco],
      [9.685, 0.325, 0.864, tinta],
      [10.577, 1.411, 1.484, niebla],
    ] as const)
      p(col, l * dx, 0, 0, r * tam, ancho, r * tam, disco, 0, 0, PI / 2);
    p(l < 0 ? acero : blanco, 11.882 * l, -0.153, 0, 1.871, 2.989 * tam, 3.737);
    for (const k of [-1, 1]) {
      p(azul, l * 11.867, 0.026, 1.891 * k, 0.624, 0.916, 0.053);
      p(humo, l * 11.876, 0.226, 1.933 * k, 0.396, 0.247, 0.067);
      for (let j = 0; j < 3; j++) p(senal, l * (11.701 + 0.193 * j), -0.261, 1.937 * k, 0.077, 0.089, 0.055);
      p(hondo, l * 10.629, -0.086, 1.318 * tam * k, 0.681, 0.256, 0.681, disco, PI / 2);
      p(niebla, l * 10.629, -0.086, 1.597 * tam * k, 0.753, 0.15, 0.753, disco, PI / 2);
      p(tinta, l * 10.629, -0.086, (1.597 * tam + 0.058) * k, 0.61, 0.094, 0.61, disco, PI / 2);
      p(azul, l * 10.629, -0.086, (1.597 * tam + 0.151) * k, 0.581, 0.581, 0.581, aro);
      for (const j of [9.814, 11.453, 12.612]) p(humo, l * j, -1.584, k * 0.931, 0.161, 0.796, 0.158);
    }
    for (let i = 0; i < 11; i++) p(acero, l * 12.881, 0.723 - i * 0.158, 0, 0.083, 0.064, 2.847);
    for (const z of [-1.34, -1.116, 1.123, 1.341]) viga(senal, [l * 12.94, 1.03, z], [l * 12.94, -1.51, z], 0.035, poste);
    unir(instrumentos);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8;
    viga(
      granate,
      [8 * sin(a), ANILLO + 0.502, 8 * cos(a)],
      [8 * sin(a + PI / 8), ANILLO + 0.502, 8 * cos(a + PI / 8)],
      0.429,
    );
    p(rojo, 8 * sin(a), ANILLO + 0.773, 8 * cos(a), 0.733, 0.206, 0.612, cubo, 0, a);
  }
  unir(yugo);
  for (const l of [-1, 1]) {
    const x = 9.307 * l,
      z = 3.12;
    // Escalera de servicio que termina en la plataforma.
    for (let i = 0; i < 18; i++) p(bermellon, x, -2.013 - i * 0.264, z + i * 0.237, 1.106, 0.094, 0.283);
    for (const k of [-1, 1]) {
      const a = x + k * 0.548;
      viga(granate, [a, -2.086, z - 0.104], [a, -6.756, z + 4.193], 0.16);
      viga(rojo, [a, -1.035, z], [a, -5.605, z + 4.1], 0.067, poste);
      for (const i of [0, 4, 8, 12, 16, 17]) p(rojo, a, -1.509 - i * 0.264, z + i * 0.237, 0.049, 1.101, 0.049);
    }
  }
  unir(instrumentos);
  return { yugo, instrumentos };
}
