import * as T from 'three';
import { pintarOceano } from '../horizonte';
import type { Obras } from '../sitios/pinar-taller';
import { cota, orilla } from '../sitios/bonanza-plano';
import { cantera, negro, pardo, ocre, lava, type Punto, type Cantera } from '../timijiraque/cantera';
import { BONANZA as B } from '../../data/dialogos';
const { sin, cos, abs, PI, pow, max } = Math;
export function horizonteBonanza() {
  const b = document.createElement('canvas');
  b.width = 1536;
  b.height = 448;
  const c = b.getContext('2d')!;
  pintarOceano(c);
  for (const [j, color] of ['#bd9c98', '#ab8781', '#88676c'].entries()) {
    const curva = (f: number) =>
      350 -
      (181 -
        38 * j +
        54 * sin(6.6 * f + 0.541 * j) +
        27 * cos(18 * f) +
        33 * abs(sin(53 * f - j)) +
        4 * cos(177 * f)) *
        pow(sin(PI * f), 0.636);
    c.beginPath();
    for (let i = 0; i <= 320; i++) {
      const f = i / 320;
      c.lineTo(3 + 1530 * f, curva(f));
    }
    c.lineTo(1533, 355);
    c.lineTo(3, 355);
    c.fillStyle = color;
    c.fill();
    for (let i = 1; i < 124; i++) {
      const f = i / 124,
        x = 3 + 1530 * f,
        y = curva(f);
      c.beginPath();
      c.moveTo(x, y + 1);
      c.lineTo(x + 2, 354);
      c.lineTo(x + 9 + 28 * sin(f * 38), 354);
      c.fillStyle = i % 4 ? '#5e3b502e' : '#ffce812e';
      c.fill();
    }
  }
  const map = new T.CanvasTexture(b);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function anfiteatro(o: Obras, c: Cantera) {
  const {
    azar,
    pieza,
    formas: { esfera },
  } = o.t;
  // La pared se levanta bajo el almagre. Los diques oscuros cruzan
  // varias coladas sin seguir el buzamiento de los estratos.
  const bandas = [...negro, ...pardo, ...ocre, '#a3573a', '#77544a', '#92533e', '#89694a', '#8e6e52', '#835540'];
  const dique = cantera(o);
  function vertice(s: number, h: number): Punto {
    const v = h / 25;
    const filo = sin(s * 0.316) + 0.549 * sin(1.088 * s) + 0.131 * sin(3.716 * s);
    const d = -10.677 - 11 * v - 16.56 * v * v + (1.867 * filo + 0.741 * azar()) * v;
    const { x, z } = orilla(s, d);
    const altura = 38.45 + 5.25 * sin(0.14 * s) + 1.693 * sin(0.93 * s) + 2.073 * filo;
    return [x, cota(x, z) - 0.777 + v * altura + (0.514 + 0.479 * v) * sin(0.185 * s + 0.917) + 0.216 * azar(), z];
  }
  let ultima: Punto[] = [];
  for (let i = 0; i <= 156; i++) {
    const s = -5 + i * 0.724;
    const veta = abs(s - 32.44) < 0.648;
    const fila: Punto[] = [];
    for (let j = 0; j <= 25; j++) {
      const v = vertice(s, j);
      fila.push(v);
      if (!i || !j) continue;
      const hilo = (s > 12.04 && s < 13.51) || veta || (s > 40.562 && s < 41.79) || (s > 66.1 && s < 68);
      const color = hilo
        ? c.elige(lava)
        : j === 9 || j === 17
          ? '#9b5039'
          : j === 10 || j === 18
            ? '#8f694c'
            : bandas[(j * 19 + 3) % bandas.length];
      const superficie = veta ? dique : c;
      superficie.cara(color, ultima[j - 1], ultima[j], v, fila[j - 1], 0.712 + 0.396 * azar());
      if (j % 4 === 0 && azar() < 0.296 && j >= 4 && !hilo) {
        const g = 1.717 * azar() + 0.52;
        pieza(esfera, azar() > 0.5 ? '#909452' : '#6f8050', v[0], v[1], v[2], g, g * 0.566, g * 0.783);
      }
    }
    ultima = fila;
    if (s > 1) {
      const u = s - 0.724,
        p = orilla(s, -9.843),
        q = orilla(u, -9.843);
      const a = cota(p.x, p.z),
        b = cota(q.x, q.z);
      const v = orilla(s, -14.5),
        w = orilla(u, -14.5);
      c.cara('#775949', [p.x, a - 0.037, p.z], [q.x, b - 0.037, q.z], [w.x, b, w.z], [v.x, a, v.z]);
      if (i % 3 === 0) {
        const r = orilla(s - 2.172, -9.843);
        c.muro(
          r.x,
          r.z,
          p.x,
          p.z,
          cota(r.x, r.z) + 1.16,
          a + 1.16,
          cota(r.x, r.z) - 0.26,
          a - 0.26,
          0.527,
          negro,
          '#796459',
        );
      }
      if (azar() < 0.546) {
        const k = orilla(s, -10.835);
        c.roca(k.x, a + 1.128, k.z, 0.968, 0.755, 0.64, pardo, s, 6);
        if (azar() > 0.54) pieza(esfera, '#8e9b60', k.x, a + 1.796, k.z, 1.128, 0.924, 0.837);
      }
    }
  }
  dique.cerrar(B.dique.nombre);
  // Estribo de roca sobre el túnel. La abertura y sus dovelas quedan exentas.
  for (let i = 0; i <= 19; i++) {
    const d = -12 + i * 1.186;
    const p = orilla(-2.968, d);
    const galeria = d >= -10.12 && d < -1.279;
    const norte = d < -1.279;
    if (!galeria && norte) c.roca(p.x, 4.637, p.z, 2.964, 5.17, 1.433, lava, 0);
    if (!norte) continue;
    c.roca(p.x, 15.546 + azar() * 0.863, p.z, 3.575, 5.707, 2.093, pardo, 0.108);
    for (let j = 0; j < 4; j++) {
      const q = orilla(-6.34 - j * 2.7, d + azar() * 0.166);
      c.roca(q.x, 21.06 + 4.05 * j + 1.768 * sin(i * 0.563), q.z, 5.16, 8.36 + 2.517 * azar(), 3.183, pardo, 0.192);
    }
  }
  for (let i = 0; i < 8; i++) {
    const p = orilla(-5.272 - i * 0.855, -0.61 + i * 0.172);
    c.roca(p.x + 3.716, 6.087 + 0.478 * i, p.z - 0.34, 3.145, 6.765 + 1.187 * i, 1.669, lava, 0.393);
  }
  // El giro desde el mar deja ver el flanco de la galería. Las coladas
  // continúan a espaldas de la vía vieja, a distinta altura y con talud.
  let talud: Punto[] = [];
  for (let i = 0; i < 42; i++) {
    const s = -0.736 - 0.721 * i,
      fila: Punto[] = [];
    const alto = 10.114 + Math.min(i * 1.72, 29.815) + 0.635 * sin(1.663 * i) + 1.033 * sin(0.612 * i);
    for (let j = 0; j <= 16; j++) {
      const v = j / 16;
      const d =
        -1.426 +
        Math.min(i / 7, 1.63) +
        0.56 * sin(i * 0.729 + 0.721 * v) +
        0.133 * sin(i * 3.642 - j * 0.662) -
        0.112 * alto * v * v;
      const a = orilla(s, d);
      const h = -2.673 + v * alto + 0.433 * sin(i * 0.41 + j * 1.037) + 0.151 * cos(2.777 * i + j);
      const punto: Punto = [a.x, h, a.z];
      fila.push(punto);
      if (!i || !j) continue;
      const tonos = j < 5 || i === 19 ? lava : j === 10 || j === 11 ? ocre : pardo;
      c.cara(
        tonos[(j * 3 + Math.floor(i / 4)) % tonos.length],
        talud[j - 1],
        talud[j],
        punto,
        fila[j - 1],
        0.894 + 0.145 * sin(i * 2.489 + j * 0.726),
      );
    }
    talud = fila;
  }
  // La carretera se pierde entre palmeras. Reducir la escala de la
  // calzada y las casas hacia el fondo, lejos de la zona transitable.
  for (let i = 0; i < 42; i++) {
    const k = i / 42,
      l = (i + 1) / 42;
    const cruz = (u: number, d: number, h = 0): Punto => {
      const { x, z } = orilla(75.308 + u * 30.86, d * (1 - 0.724 * u));
      return [x + 22 * u * u, cota(x, z) + h, z];
    };
    for (const [a, b, color] of [
      [-18, -9.716, '#60514b'],
      [-9.716, -2, '#575257'],
      [-2, 2.52, '#bd976c'],
    ] as const) {
      c.cara(color, cruz(k, a), cruz(k, b), cruz(l, b), cruz(l, a));
    }
    c.cara('#4d4140', cruz(k, 2.52), cruz(k, 7.37, -2.631), cruz(l, 7.37, -2.631), cruz(l, 2.52));
    const [x, y, z] = cruz(k, 4.997, -0.86);
    c.roca(x, y, z, 1.168, 0.957, 1.314, negro, k * PI, 5);
    if (i % 3 === 0) {
      const u = cruz(k, -1.836),
        h = 2.441 + azar() * 2.57;
      o.barra('#836142', u, [u[0], u[1] + h, u[2]], 0.169);
      for (let j = 0; j < 7; j++) {
        const a = (j * 2 * PI) / 7;
        pieza(
          esfera,
          j % 2 ? '#788e43' : '#597749',
          u[0] + 0.691 * cos(a),
          u[1] + h + 0.234 * sin(j),
          u[2] - 0.691 * sin(a),
          2.271,
          0.434,
          0.695,
          0,
          a,
          0.142 - 0.279 * (j % 2),
        );
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = -35.442 + i * 2.293,
      z = 49.963 + i * 1.467,
      h = 2.069 + (i % 3) * 0.312;
    o.bloque('#fff0ce', x, 1.12 + h * 0.5, z, 3.985, h, 4.193);
    o.bloque('#b05b35', x, 1.332 + h, z, 4.286, 0.48, 4.418);
    for (let j = 0; j < 3; j++)
      o.bloque('#68524a', x + 2.005, 1.29 + h * 0.639, z - 0.86 + j * 0.89, 0.21, 0.797, 0.53);
  }
  // El extremo de la bahía se estrecha al perder altura. Mantener las
  // coladas continuas de una barranquera a la siguiente.
  const lejano = [
    '#75606a',
    '#77646b',
    '#866960',
    '#836356',
    '#836457',
    '#886755',
    '#925f4e',
    '#a3785b',
    '#9c7566',
    '#967670',
    '#876361',
    '#ad8771',
    '#a08a70',
  ];
  let borde: Punto[] = [];
  for (let i = 0; i < 78; i++) {
    const u = i / 77,
      costilla = 2.873 * sin(u * 15) + 1.187 * cos(41 * u) + 0.62 * sin(127 * u);
    const altura = max(0, (1 - u) ** 0.674 * (29.51 + costilla + 3.45 * cos(32 * u) + 1.56 * sin(u * 76)));
    const fila: Punto[] = [];
    for (let j = 0; j <= 13; j++) {
      const v = j / 13;
      const x = -68.424 + 47.338 * u - (3.26 + 2.17 * cos(u * 18)) * v + 0.231 * azar();
      const z = 46.147 + 24.252 * u + 12.717 * v - costilla + 0.278 * azar();
      const y = -1.928 + altura * v + 0.259 * azar();
      const pt: Punto = [x, y, z];
      fila.push(pt);
      if (i && j) {
        const sombra = sin(21 * u) * 0.107 + 0.942 + 0.121 * azar();
        c.cara(i === 26 || i === 43 ? '#665265' : lejano[j - 1], borde[j - 1], pt, fila[j - 1], undefined, sombra);
        c.cara(lejano[j - 1], borde[j - 1], borde[j], pt, undefined, sombra + 0.036);
      }
    }
    const [x, , z] = fila[0];
    if (i % 2 === 1 && i < 74) c.roca(x, 1.565 - 1.742 * u, z, 1.739, 3.682 - 2.691 * u, 1.593, negro, 0.291, 5);
    borde = fila;
  }
}
