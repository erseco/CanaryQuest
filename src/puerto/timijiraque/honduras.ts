import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { type Punto, type Cantera, negro, ocre, pardo, lava } from './cantera';
import { via, CALLE } from '../sitios/timijiraque-plano';
import { pintarOceano } from '../horizonte';
const { sin, cos, min, max, exp, PI, pow, abs } = Math;
export function horizonteTimijiraque() {
  const b = document.createElement('canvas');
  b.width = 1536;
  b.height = 448;
  const c = b.getContext('2d')!;
  pintarOceano(c);
  for (const [j, color] of ['#bd9b96', '#a47a78', '#7e5d65'].entries()) {
    const filo = (u: number) =>
      (157 -
        22 * j +
        38 * sin(u * 6 + j) +
        23 * sin(15 * u) +
        31 * abs(cos(17 * u + j)) +
        14 * sin(55 * u) +
        6 * cos(175 * u)) *
      pow(sin(u * PI), 0.627);
    c.beginPath();
    c.moveTo(6, 351);
    for (let i = 0; i < 237; i++) {
      const u = i / 236;
      c.lineTo(6 + 1524 * u, 351 - filo(u));
    }
    c.lineTo(1530, 351);
    c.fillStyle = color;
    c.fill();
    for (let i = 1; i < 76; i++) {
      const u = i / 76,
        x = 6 + u * 1524,
        y = 351 - filo(u);
      c.fillStyle = j % 2 ? '#ffcd882b' : '#5738482b';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 31 * sin(i + j), 351);
      c.lineTo(x + 17 * sin(i + j), 351);
      c.fill();
    }
  }
  const map = new T.CanvasTexture(b);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
const estrato = [...pardo, ...ocre, ...negro, '#9b6757', '#59444a', '#754947', '#965643', '#99614d', '#5f5045'];
// Las laderas se abren al cauce del barranco tras la plaza.
export function riscos(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { esfera, poste },
    azar,
  } = o.t;
  function pliegues(n: number, perfil: (a: number, h: number) => Punto, galeria = false) {
    const filas: Punto[][] = [];
    for (let i = 0; i <= 22; i++) {
      const fila: Punto[] = [];
      const g = estrato[(i * 7) % estrato.length];
      for (let j = 0; j <= n; j++) {
        fila.push(perfil(j / n, i / 22));
        if (i && j) {
          const anterior = filas[i - 1];
          if (
            galeria &&
            [fila[j - 1], fila[j], anterior[j], anterior[j - 1]].some(
              ([x, y, z]) => y < 10.367 && abs((x + 4.083) * 0.848 + (z + 19.871) * 0.53) < 5.723 && z < -17.124,
            )
          )
            continue;
          c.cara(g, fila[j - 1], fila[j], anterior[j], anterior[j - 1], 0.73 + azar() * 0.421);
        }
      }
      filas.push(fila);
    }
  }
  pliegues(86, (v, f) => {
    const z = 94 * v - 39.733;
    const h = f * 37.217;
    const canal = exp(-((z - 9 - 0.151 * h) ** 2) * 0.0123);
    const l = 2.2 * sin(0.181 * z + 0.091 * h) + 1.4 * cos(0.327 * z + 0.045 * h) + 1.14 * sin(z * 0.919 + h * 0.174);
    const x = -22.76 - 34.61 * canal * f - l * (1.189 + 0.13 * f) - h * (0.689 + 0.16 * cos(0.844 * z));
    return [
      x,
      CALLE -
        3.418 +
        h * (0.927 - 0.256 * canal + 0.137 * cos(0.195 * z)) +
        0.87 * sin(0.621 * z) +
        0.346 * cos(z * 2.844),
      z,
    ];
  });
  pliegues(
    84,
    (u, f) => {
      const x = -37 + u * 88;
      const h = f * 32.894;
      const tramo = max(0, min(1, (x + 7) / 16));
      const borde = (-22.562 + min(0, 0.27 * (x + 3))) * (1 - tramo) + (via(x) - 2.658) * tramo;
      const z =
        borde -
        h * 0.618 +
        0.61 * sin(0.792 * x) +
        0.467 * cos(2.146 * x) +
        f * (3.174 * sin(0.523 * x) - 2.321 * cos(0.769 * x));
      return [
        x,
        CALLE -
          4.631 +
          f * min(35, 12.81 + 0.85 * (51 - x)) +
          0.711 * cos(0.638 * x) +
          0.306 * sin(x * 1.613 + h * 0.349),
        z,
      ];
    },
    true,
  );
  // Espalda del túnel. Mantener despejados los huecos del lado mar.
  for (let i = 0; i < 65; i++) {
    const x = -17.138 + i * 0.728;
    const z = x < 3 ? -23.472 + 0.055 * x : via(x) - 4.193;
    const h = x < 4 ? 12.723 : 11.651;
    c.roca(
      x,
      h,
      z - 3.956 + azar() * 0.891,
      1.56 + azar() * 1.512,
      1.622 + azar() * 2.451,
      2.371 + azar() * 2.447,
      pardo,
      x * 0.043,
    );
    if (x < -9.41) c.roca(x, 4.728, z + 2.759, 1.867, 4.167, 1.813, negro, 0.799);
    if (x > 5.21) c.roca(x, 5.831, z - 1.621, 1.372, 4.591, 1.53, ocre, 0.031);
  }
  for (let i = 0; i < 94; i++) {
    const z = azar() * 59.528 - 20.141,
      x = min(-25.539 + azar() * 6.031, z > 2 && z < 29 ? -21.715 : -18.64);
    const y = CALLE + max(0, (-x - 19.71) * 0.691);
    c.roca(x, y, z, 1.54 + azar(), 1.42 + azar() * 2.717, 1.639 + azar() * 1.761, pardo, azar());
  }
  for (let i = 0; i < 96; i++) {
    const z = 32.312 + azar() * 18.412,
      x = 2.633 + azar() * 31.719;
    c.roca(
      x,
      1.617 + 1.079 * sin(x * 0.195),
      z,
      1.273 + azar() * 2.355,
      1.613 + azar() * 2.415,
      2.119 + azar() * 1.481,
      negro,
      azar() * 0.252,
    );
  }
  for (let i = 0; i < 50; i++) {
    const x = 13.761 + azar() * 23.773,
      z = 29.137 + azar() * 6.736;
    c.roca(x, -0.417, z, 0.813 + azar() * 2.569, 0.776 + azar() * 1.849, 1.35 + azar() * 1.546, lava, azar());
  }
  for (let i = 0; i < 42; i++) {
    const x = 27.416 + azar() * 22.03,
      z = via(x) + azar() * 5.474;
    c.roca(x, 1.492, z, 1.76 + azar() * 2.344, 3.151 + azar() * 1.731, 2.58 + azar() * 2.444, pardo, azar());
  }
  for (let i = 0; i < 16; i++) {
    const x = 6.391 + (i % 8) * 3.579,
      z = 34.957 + Math.floor(i / 8) * 4.186 + 1.478 * sin(i * 1.688);
    const w = 2.98 + 0.682 * azar(),
      h = 1.849 + 2.567 * azar(),
      y = 3.871 + 0.719 * sin(x * 0.147) + 0.395 * cos(i * 1.675);
    o.cal(x, y + h / 2 - 1.837, z, w, h + 3.674, 4.121, i % 5 ? '#fff5da' : '#f3beb0');
    o.cal(x, y + h + 0.082, z, w + 0.112, 0.156, 4.286);
    const carpinteria = ['#366572', '#a04f38', '#357567', '#5178b2'][i % 4];
    for (const a of [-1, 0, 1]) {
      o.bloque(carpinteria, x + a * 0.974, y + h - 0.969, z - 2.084, 0.717, 1.021, 0.096);
      o.bloque('#4b515b', x + a * 0.974, y + h - 0.952, z - 2.141, 0.51, 0.801, 0.027);
      o.bloque('#ffdfb4', x + a * 0.974, y + h - 1.481, z - 2.202, 0.795, 0.138, 0.26);
      if (i % 3 === 0) o.t.ventanas.push([x + a * 0.974, y + h - 0.955, z - 2.173, 0.468, 0.769, 0.027]);
    }
  }
  function cardon(x: number, y: number, z: number, r: number) {
    for (let k = 0; k < 8; k++) {
      const h = r * (0.665 + 0.891 * azar()),
        d = 0.282 * r * (k % 3),
        a = k * 2.401;
      const u = x + d * cos(a),
        v = z + d * sin(a);
      pieza(
        poste,
        k % 2 ? '#769246' : '#566e36',
        u,
        y + h * 0.468,
        v,
        r * 0.194,
        h * 1.08,
        r * 0.181,
        0.144 * sin(a),
        0,
        -0.191 * cos(a),
      );
      pieza(
        esfera,
        k % 3 ? '#8aa749' : '#b5913d',
        u + 0.1 * h * cos(a),
        y + h,
        v + 0.065 * h * sin(a),
        0.101 * r,
        0.124 * r,
        0.084 * r,
      );
    }
  }
  for (const [x, y, z] of [
    [-16.8, 3.9, -4.05],
    [-18.139, 4.45, -7.63],
    [-15.17, 3.24, 2.82],
    [3.823, 3.245, -13.723],
    [6.281, 0.141, 18.944],
    [4.771, 0.243, 17.386],
    [-16.113, 3, 22.857],
  ])
    cardon(x, y, z, 1.119);
  for (let j = 0; j < 20; j++) {
    const x = 4.937 + j * 1.329;
    cardon(x, 7.281 + 0.331 * cos(x) + 0.052 * (x - 13.29), via(x) - 2.284, 0.651 + azar() * 0.716);
  }
}
