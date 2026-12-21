import type { Obras } from '../sitios/pinar-taller';
import { GAROE } from '../../data/dialogos';
import { PIE, TIL } from '../sitios/garoe-plano';
import type { Canteria } from './muro';
import { suelo } from './monte';
import { helecho } from './pastos';

const { cos, sin, PI } = Math;
const basalto = ['#50423c', '#4f4744', '#433d3d', '#61554d', '#5b463e', '#715947', '#3c3332'];
const liquen = ['#8c9185', '#bcb7a0', '#aba792', '#c4c0aa', '#70694d', '#847962'];
const musgo = ['#5e7334', '#566233', '#3f602e', '#75803b', '#43512e', '#6a7f44'];

/** El fondo del barranco hace una herradura de roca en torno al til.
 * Las bandas claras y el musgo se adhieren a las propias caras del risco. */
export function paredones(o: Obras, c: Canteria) {
  const { pieza, formas, azar } = o.t;
  function bloque(
    x: number,
    z: number,
    a: number,
    y: number,
    h: number,
    w: number,
    d: number,
    oscuro: number,
    cara = 1,
  ) {
    c.piedra(x, y + h / 2, z, w, h, d, a, basalto, 0, oscuro);
    const dx = Math.cos(a),
      dz = Math.sin(a);
    for (let i = 0; i < 4; i++) {
      const u = (azar() - 0.5) * w * 0.67,
        v = cara * d * (0.494 - 0.058 * (azar() - 0.5));
      const p = x + u * dx + v * dz,
        q = z + u * dz - v * dx;
      const t = y + h * (0.182 + 0.457 * azar());
      for (let j = 0; j < 3; j++) {
        const r = 0.012 + (0.108 - j * 0.021) * azar(),
          s = azar() * 0.19;
        const tono = azar() < 0.48 ? liquen : musgo;
        pieza(
          formas.esfera,
          tono[Math.floor(azar() * tono.length)],
          p + dx * s,
          t - 0.26 * s,
          q + dz * s,
          r * 1.725,
          r * 1.169,
          0.067 + r * 0.327,
          -0.121,
          -a,
          0.231,
        );
      }
    }
  }
  for (let i = 0; i < 23; i++) {
    const a = -0.482 + i * 0.188;
    const dx = cos(a),
      dz = sin(a),
      h = 7.986 + 1.184 * cos(a * 3.48) + 0.626 * sin(a * 12.61);
    const x = TIL.x + 7.109 * dx,
      z = 7.718 + 6.384 * dz;
    const u = a + PI / 2;
    const fondo = 2.723 + 0.287 * azar();
    // Un macizo posterior tapa las juntas a contraluz.
    pieza(formas.caja, '#443933', x + dx * 0.945, 1.52 + h * 0.437, z + dz * 0.945, 1.761, h * 1.127, 2.38, 0, -u);
    let b = 1.228;
    for (let j = 0; j < 4; j++) {
      const l = h * (j === 0 ? 0.296 : j === 1 ? 0.203 : j === 2 ? 0.335 : 0.229);
      const q = 0.245 * azar() + j * 0.104;
      bloque(x + dx * q, z + dz * q, u, b, l * 1.149, 1.832 + 0.111 * azar(), fondo, 0.764 + j * 0.109, -1);
      b += l;
    }
    for (let j = 0; j < 4; j++) {
      const d = (j + 0.26) * 0.287;
      pieza(
        formas.esfera,
        musgo[(i + j) % musgo.length],
        x + dx * d,
        b - 0.125 + azar() * 0.162,
        z + dz * d,
        1.138,
        0.356 + azar() * 0.21,
        1.18,
        0.215,
        i,
      );
    }
    if (i > 2 && i < 21) {
      const r = fondo * 0.483;
      helecho(o, x - dx * r, 2.75 + azar() * 0.273, z - dz * r, a - PI, 0.432 + 0.528 * azar());
      if (i % 3 === 1) helecho(o, x - dx * r, 3.892 + azar() * 2.742, z - dz * r, a - PI, 0.403 + 0.336 * azar());
    }
  }
  // Rodal a ras de las raíces. El verde brillante enmarca la copa sin
  // meterse ni en los bancos ni en la tarima.
  for (let i = 0; i < 20; i++) {
    const a = -0.316 + 0.159 * i,
      dx = cos(a),
      dz = sin(a);
    const x = TIL.x + dx * 4.519,
      z = 7.732 + dz * 4.437;
    const h = suelo(x, z);
    if (z < 6.489 || (x < 11.345 && z < 10.781)) continue;
    const k = 0.366 + azar() * 0.336;
    pieza(formas.esfera, musgo[i % 5], x, h - 0.053, z, k, k * 0.73, k, 0.161, i);
    helecho(o, x, h + 0.187, z, PI - a, 0.479 + 0.365 * azar());
  }
  for (let i = 0; i < 6; i++) helecho(o, 15.711 + 0.199 * i, 2.875, 6.374 + 0.241 * i, PI - 0.34, 0.717);
  // Barranco hacia las albercas. Cara que mira al norte y una vena rojiza en el techo.
  for (let i = 0; i < 13; i++) {
    const a = -0.231,
      x = 13.585 + i * 1.132,
      z = 0.968 - i * 0.294;
    const h = 3.831 + 1.316 * sin(i * 0.36 + 0.19) ** 2;
    pieza(formas.caja, '#57473b', x, 1.181 + h * 0.415, z + 0.993, 1.599, h, 2.239, 0, -a);
    bloque(x, z, a, 0.456, 2.237, 1.578, 2.066, 0.79);
    c.piedra(x, 2.643, z, 1.721, 0.381, 2.122, a, ['#8d5041', '#924b36', '#854137']);
    bloque(x, z + 0.375, a, 2.779, h - 1.785, 1.765, 2.431, 0.992);
    pieza(formas.esfera, '#729040', x + 0.181, h + 0.687, z + 0.851, 1.317, 0.663, 1.618, 0.237, i);
    if (i % 2 === 0) helecho(o, x - 0.484, 2.731, z - 0.671, PI / 2, 0.67);
  }
  for (let i = 0; i < 2; i++) {
    const x = 14.268 + i * 1.343,
      z = -0.415 - i * 0.326,
      y = PIE + 0.116;
    o.tocar(GAROE.bocas.nombre, '#1c1c1a', x, y, z, 0.528, 0.644, 0.376, formas.esfera);
    for (let j = 0; j <= 7; j++) {
      const a = (PI * j) / 7;
      pieza(
        formas.esfera,
        basalto[(i + j) % basalto.length],
        x + 0.542 * cos(a),
        y + 0.692 * sin(a),
        z - 0.215 - 0.128 * cos(a),
        0.218,
        0.195,
        0.242,
        0,
        a,
        0.13,
      );
    }
    helecho(o, x + 0.468, y + 0.127, z - 0.475, 1.29, 0.542);
  }
}
