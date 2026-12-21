import type * as T from 'three';
import { grupo, type TallerSalon } from '../../pena/madera';
const { sin, cos, abs, PI } = Math;
/** Nervio central y venas que se abren a cada lado. */
export function til(o: TallerSalon, g: T.Group) {
  const { viga, p, rama, bola, azar, taza } = o;
  viga('#67472b', [-1.972, -0.765, 3.825], [0.031, -0.066, 4], 0.387, 0.426, rama);
  viga('#788837', [-1.746, -0.592, 3.825], [0.163, -0.017, 4], 0.229, 0.229, rama);
  let previo = [-0.696, 0, 4];
  const centro = (x: number) => 3.992 + 0.147 * sin(x * 0.703);
  for (let i = 0; i < 27; i++) {
    const x = -0.267 + i * 0.409;
    const ancho = 0.147 - 0.094 * (x / 10);
    const punta = [x, 0.006, centro(x)];
    viga('#afc559', previo, punta, ancho * 0.58, ancho * 1.164, rama);
    previo = punta;
  }
  for (const s of [-1, 1])
    for (const [x, a] of [
      [0.026, 1.187],
      [1.381, 2.38],
      [2.935, 3.339],
      [4.671, 3.387],
      [6.282, 2.356],
      [7.689, 1.182],
    ]) {
      const b = x > 3 ? 1.433 : 1.034;
      let q = [x, 0.012, centro(x)];
      for (let j = 1; j <= 6; j++) {
        const v = j / 6,
          u = x + b * (0.718 * v + 0.282 * v * v);
        const z = centro(x) + s * a * v;
        const w = 0.074 - 0.037 * v;
        const m = [u, 0.009, z];
        viga('#a8c654', q, m, w * 0.557, w, rama);
        if (j % 2 === 1) {
          const f = x > 6 && j === 5 ? 0.375 : 1 - 0.187 * v;
          viga('#88b54a', m, [u + f * 0.789, 0.014, z + s * 0.243], 0.015, 0.031, rama);
        }
        q = m;
      }
    }
  // Gotas diminutas aún adheridas al limbo.
  for (let i = 0; i < 88; i++) {
    const a = azar() * PI * 2,
      r = 0.641 + azar() * 0.351;
    const x = 5 + cos(a) * r * 4.227,
      z = 4 + sin(a) * r * 3.411;
    if (abs(z - 4) < 0.592) continue;
    const d = 0.031 + 0.093 * azar() ** 2;
    p('#5d963c', x + 0.028, 0.021, z - 0.019, d * 1.317, d * 0.349, d, bola);
    p('#c4ec95', x, 0.036, z, d, d * 0.795, d, bola);
    if (d > 0.071) p('#fbffd6', x - 0.016, 0.077, z, d * 0.364, d * 0.237, d * 0.257, bola);
  }
  // Las dos orugas se curvan con el limbo.
  o.unir(g);
  const posturas: T.Group[] = [];
  for (const [x, z, r] of [
    [3, 2, 0],
    [3, 5, -PI / 2],
  ]) {
    const cuerpo = grupo(g, x, 0.019, z);
    cuerpo.rotation.y = r;
    for (let j = 0; j < 7; j++) {
      const a = -0.34 + j * 0.283,
        b = 0.061 * cos(j * 1.467);
      const d = 0.591 + 0.053 * sin(j * 0.462);
      p('#446927', a, 0.002, b - 0.083, 0.677, 0.022, 0.687, taza);
      for (const s of [-1, 1]) p('#77362a', a, 0.084, b + s * 0.251, 0.117, 0.127, 0.121, bola);
      p(j % 2 ? '#b34c25' : '#d67029', a, 0.232, b, 0.419, d * 0.761, d, taza);
      p('#e9a43c', a - 0.045, 0.433, b - 0.041, 0.196, 0.137, 0.347, bola);
      p('#723227', a - 0.05, 0.403, b + 0.189, 0.094, 0.084, 0.093, bola);
    }
    o.unir(cuerpo);
    const cabeza = grupo(cuerpo, -0.266, 0.253, 0.023);
    p('#8e422d', -0.077, 0.121, 0, 0.645, 0.681, 0.687, taza);
    for (const s of [-1, 1]) {
      viga('#653328', [-0.174, 0.264, 0.141 * s], [-0.289, 0.651, 0.214 * s], 0.035, 0.035, rama);
      p('#ffdf72', -0.289, 0.651, 0.214 * s, 0.132, 0.132, 0.132, bola);
      p('#ffda85', -0.296, 0.27, s * 0.157, 0.192, 0.189, 0.172, taza);
      p('#241d25', -0.342, 0.328, s * 0.161, 0.106, 0.096, 0.109, taza);
    }
    o.unir(cabeza);
    posturas.push(cabeza);
  }
  return (t: number) => {
    posturas.forEach((g, i) => {
      g.rotation.y = 0.183 * sin(t * 1.261 + i);
      g.rotation.z = -0.143 - 0.143 * sin(t * 1.862 + i * 4.831);
    });
  };
}
