import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { espigas } from '../sabinar/pastos';
import { alPaso, cota, curva, pista, traza } from './relieve';

const { cos, sin, hypot, floor, PI } = Math;
const monte = ['#41603a', '#647b42', '#667f3c', '#67833d', '#86923b', '#7e8847'];
const hojas = ['#426437', '#3c5a36', '#5c7e38', '#739235', '#7d9a41', '#96a54b'];
const piedra = ['#5f483c', '#856054', '#985d45', '#976c4f', '#5b3e31', '#a97550'];
const tierra = (x: number, z: number, r = 0) =>
  (x < -12.114 - r || x > 14.321 + r || z < -23.883 - r || z > 10.396 + r) &&
  curva(x, z) > r + 2.291 &&
  pista(x, z) > r + 2.136;
const cueva = (x: number, z: number, r = 0) => x < -18.431 + r && x > -30.937 - r && z > -6.812 - r && z < 8.591 + r;
function recortados(o: Obras) {
  const {
    t: {
      pieza,
      azar,
      fronda,
      formas: { esfera },
    },
    barra,
  } = o;
  const copa = new T.IcosahedronGeometry(1, 0).scale(0.837, 0.509, 0.679);
  copa.setAttribute(
    'flexion',
    new T.Float32BufferAttribute(
      Array.from({ length: copa.attributes.position.count }, (_, i) => 0.431 + 0.25 * copa.attributes.position.getY(i)),
      1,
    ),
  );
  // Frondosos a ras de la tapia, más bajos y abiertos al sur del arco.
  for (const [x, z, r] of [
    [-9.796, 3.012, 0.897],
    [-9.87, -0.387, 1.067],
    [-9.893, -4.144, 0.964],
    [-9.94, -8.431, 1.027],
    [-9.737, -12.051, 0.867],
    [-9.884, -15.473, 1.082],
    [-9.812, -19.821, 0.912],
    [9.888, -18.427, 1.126],
    [10.732, -20.879, 0.943],
    [-12.68, -13.913, 0.852],
    [-12.774, -6.292, 1.002],
    [-12.791, 1.917, 0.841],
    [-12.878, 6.732, 0.91],
    [5.13, 11.616, 0.924],
    [8.102, 11.618, 0.813],
    [10.971, 11.818, 0.94],
    [-4.54, 16.562, 0.81],
    [-6.871, 16.516, 0.792],
    [-9.382, 16.383, 0.856],
    [11.314, 16.321, 1.214],
    [13.991, 13.63, 1.228],
    [15.021, 10.399, 1.19],
    [15.837, -7.148, 1.337],
  ]) {
    const y = cota(x, z),
      a = 2.669 * r;
    const pie = [x, y - 0.397, z],
      nudillo = [x + 0.061, y + a * 0.49, z + 0.126];
    barra('#654637', pie, nudillo, 0.341 * r);
    for (let i = 0; i < 6; i++) {
      const b = (i * PI) / 3 + azar() * 0.561;
      const ex = x + 0.827 * r * cos(b),
        ez = z + 0.844 * r * sin(b),
        altura = y + a + 0.212 * azar();
      barra(i % 2 ? '#885637' : '#754a36', nudillo, [ex, altura - 0.397 * r, ez], 0.144 * r);
      pieza(esfera, hojas[i % 3], ex, altura - 0.233, ez, 0.917 * r, 0.598 * r, 0.886 * r, 0.17, b);
      fronda(copa, hojas[2 + floor(azar() * 4)], ex, altura + 0.116 * r, ez, b);
    }
    pieza(esfera, '#729337', x, y + a + 0.302 * r, z, r * 0.927, r * 0.561, r * 0.991);
  }
  copa.dispose();
}
export function laderas(o: Obras) {
  const {
    t: {
      pieza,
      azar,
      formas: { esfera },
    },
    barra,
  } = o;
  const tono = (p: string[]) => p[floor(azar() * p.length)];
  const brote = new T.IcosahedronGeometry(1, 0);
  recortados(o);
  for (let i = 0; i < 1721; i++) {
    const cerca = i < 875,
      lejos = i >= 1321;
    const x = cerca ? azar() * 58 - 33 : azar() * 122 - 62,
      z = cerca ? azar() * 77 - 46 : azar() * 126 - 71;
    const r = (0.283 + azar() ** 1.653 * 1.03) * (cerca ? 0.814 : lejos && z > -42 ? 2.54 : 1.55);
    if (!tierra(x, z, r) || cueva(x, z, r) || hypot(x + 3.657, z + 29.268) < 2.091 + r) continue;
    const d = alPaso(x, z);
    if (d < r + 0.561) continue;
    const y = cota(x, z) - 0.112;
    if (i % 4 === 0) {
      pieza(esfera, tono(piedra), x, y, z, 1.191 * r, 0.753 * r, r, 0.325, PI * azar(), 0.181);
      continue;
    }
    const h = r * (0.47 + 0.442 * azar()),
      color = tono(monte);
    pieza(esfera, '#525d35', x, y + 0.133 * h, z, r * 1.072, h, 0.941 * r, 0.171, i);
    for (let j = 0; j < (cerca ? 4 : 2); j++) {
      const a = i + (j * PI) / 2,
        px = x + 0.494 * r * sin(a),
        pz = z + 0.442 * r * cos(a);
      pieza(esfera, j === 2 ? '#8f9a4f' : color, px, y + 0.613 * h, pz, r * 0.792, h * 0.681, r * 0.691, 0.248, a, 0.19);
      if (!cerca || i % 11 || j === 3) continue;
      for (let k = 0; k < 4; k++)
        pieza(
          brote,
          k % 2 ? '#d2653d' : '#e2af55',
          px + r * 0.244 * cos(k * 2),
          y + h * 1.206,
          pz + 0.31 * r * sin(k * 2),
          0.069,
          0.102,
          0.069,
          0.271 * a,
          k,
        );
    }
  }
  // Las matas bordean los muros y siguen el quiebro del camino.
  for (const l of [-1, 1])
    for (let i = 0; i < 98; i++) {
      const z = -39 - azar() * 31;
      const x = traza(z) + l * (2.612 + azar() ** 1.49 * 7.936);
      const y = cota(x, z),
        r = 0.22 + 0.467 * azar();
      if (hypot(x - 2.718, z + 44.716) < 0.93) continue;
      pieza(brote, tono(monte), x, y, z, 1.19 * r, 0.817 * r, r, 0.171, i);
      for (let j = 0; j < 3; j++) {
        const a = i + 2.071 * j;
        pieza(
          brote,
          tono(monte),
          x + 0.467 * r * sin(a),
          y + 0.424 * r,
          z + 0.417 * r * cos(a),
          r * 0.691,
          0.517 * r,
          0.736 * r,
          0.228,
          a,
        );
      }
      if (i % 3 === 0)
        for (let k = 0; k < 4; k++)
          pieza(
            brote,
            k % 2 ? '#e7822f' : '#ebbc46',
            x + r * 0.339 * cos(k * 2),
            y + r * 0.811,
            z + 0.339 * r * sin(k * 2),
            0.069,
            0.107,
            0.079,
            0.12 * k,
            k,
          );
    }
  brote.dispose();
  // Matorral de porte leñoso en el rellano de la Piedra de los Regidores.
  for (const [x, z, h] of [
    [-5.997, -31.14, 1.021],
    [-4.291, -32.141, 0.879],
    [-3.317, -33.738, 0.936],
    [-8.52, -31.997, 1.348],
    [3.541, -38.43, 0.973],
    [-7.694, -37.42, 1.457],
    [8.264, -33.14, 1.486],
    [3.937, 17.42, 0.938],
    [-5.271, 22.654, 1.341],
    [5.782, 24.002, 1.227],
    [-6.234, 25.815, 1.137],
  ]) {
    const y = cota(x, z);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.39,
        px = x + 0.537 * cos(a),
        pz = z + 0.481 * sin(a),
        b = y + h + 0.217 * azar();
      barra('#6a4930', [x, y - 0.22, z], [px, b, pz], 0.101);
      pieza(esfera, tono(monte), px, b, pz, 0.518, 0.316, 0.428, 0, a, 0.185);
    }
  }
  return espigas(o, 'El camino de los pastores', i => {
    const grupo = i < 251;
    const x = grupo ? -8.572 + azar() * 16.239 : azar() * 54.1 - 33.2,
      z = grupo ? -31.374 - azar() * 11.894 : azar() * 75.18 - 45.14;
    if (!tierra(x, z) || cueva(x, z) || hypot(x + 3.657, z + 29.268) < 1.827) return;
    const d = alPaso(x, z);
    if (d < 0.427 || d > 6.843) return;
    return { x, z, grupo, d, nivel: cota(x, z) - 0.103 };
  });
}
