import type { Obras } from '../sitios/pinar-taller';
import { ESTACA as t, PASEO_ESTACA as s } from '../../data/dialogos';
import { ROJA, GRANDE, VERDE } from '../sitios/estaca-plano';

const piedra = '#ac9a88',
  losa = '#f2debc',
  cal = '#fcf2d5',
  brea = '#5a606b',
  hierro = '#354653';
const { ceil, sin, cos, PI, hypot, atan2 } = Math;

// Viga rectangular en el plano horizontal. Sirve también para los
// bordillos, las marcas de cal y los listones del pantalán.
export function cinta(
  o: Obras,
  color: string,
  x: number,
  z: number,
  a: number,
  b: number,
  y: number,
  d: number,
  h = 0.023,
) {
  o.t.pieza(
    o.t.formas.caja,
    color,
    (x + a) / 2,
    y,
    (z + b) / 2,
    hypot(a - x, b - z) + 0.012,
    h,
    d,
    0,
    -atan2(b - z, a - x),
  );
}
export function noray(o: Obras, x: number, z: number, y = 0, color = '#365060') {
  o.bloque('#6c5646', x, y + 0.037, z, 0.474, 0.074, 0.467);
  o.t.pieza(o.t.formas.poste, color, x, y + 0.193, z, 0.198, 0.283, 0.198);
  o.bloque(color, x, y + 0.347, z, 0.272, 0.116, 0.628);
  for (const d of [-1, 1]) o.t.pieza(o.t.formas.esfera, color, x, y + 0.347, z + 0.313 * d, 0.137, 0.064, 0.125);
}
export function farola(o: Obras, x: number, z: number, h = 3.63, lado = -1) {
  const p = o.t.formas.poste;
  o.t.pieza(p, '#9b9686', x, 0.216, z, 0.214, 0.432, 0.214);
  o.t.pieza(p, '#e1e3d3', x, h * 0.5, z, 0.083, h, 0.083);
  o.barra('#d1d1c1', [x, h - 0.15, z], [x + 0.435 * lado, h + 0.092, z], 0.085);
  o.t.pieza(o.t.formas.esfera, '#f8f3dc', x + 0.533 * lado, h + 0.074, z, 0.354, 0.085, 0.179);
  o.t.ventanas.push([x + 0.533 * lado, h - 0.004, z, 0.384, 0.047, 0.186]);
}
export function barraMetal(o: Obras, x: number, z: number, a: number, b: number, y = 0, h = 0.917) {
  const n = ceil(hypot(a - x, b - z) / 1.785);
  for (let i = 0; i <= n; i++)
    o.bloque(hierro, x + ((a - x) * i) / n, y + h / 2, z + ((b - z) * i) / n, 0.084, h, 0.084);
  for (const f of [0.24, 0.587, 1])
    cinta(o, f === 1 ? '#abad9f' : '#465b67', x, z, a, b, y + h * f, f === 1 ? 0.089 : 0.043, f === 1 ? 0.081 : 0.032);
}
function marcas(o: Obras) {
  // El asfalto se estrecha al terminar cada zona de preembarque.
  const {
    bloque,
    t: {
      pieza,
      formas: { caja },
    },
  } = o;
  for (const x of [14.943, 16.001, 17.059, 18.117, 19.175]) {
    bloque(cal, x, 0.013, -0.349, 0.043, 0.012, 13.053);
    for (const s of [-1, 1]) pieza(caja, cal, x - 0.51 + s * 0.109, 0.014, 4.76, 0.062, 0.015, 0.415, 0, 0.592 * s);
    bloque(cal, x - 0.51, 0.015, 4.425, 0.062, 0.016, 0.852);
  }
  for (const x of [16.531, 17.846, 19.16]) {
    bloque(cal, x, 0.011, 18.183, 0.041, 0.016, 17.559);
    for (let i = 0; i < 5; i++) bloque(cal, x - 0.442, 0.014, 11.465 + 3.358 * i, 0.058, 0.015, 0.946);
  }
  for (let i = 0; i < 8; i++) bloque(cal, 17.294, 0.014, 7.387 + i * 0.212, 4.247, 0.018, 0.11);
  for (let z = -5; z < 39; z += 2.422) bloque(cal, 19.942, 0.013, z, 0.068, 0.018, 1.441);
}
function espaldon(o: Obras) {
  const {
    bloque,
    t: {
      pieza,
      formas: { poste, caja, esfera },
    },
  } = o;
  const p = t.muro.nombre;
  bloque('#d6cab2', 21.891, 0.636, 17.193, 1.425, 3.98, 50.019);
  bloque('#e5d6be', 21.516, 2.733, 17.193, 1.977, 0.287, 50.072);
  bloque('#9f856e', 20.502, 2.73, 17.193, 0.064, 0.117, 50.068);
  barraMetal(o, 20.724, -7.812, 20.724, 42.048, 2.878, 0.659);
  for (let i = -5; i <= 8; i++) {
    const z = 10.516 + 3.414 * i;
    pieza(caja, '#c7bca9', 21.197, 1.27, z, 0.307, 2.554, 3.366);
    pieza(caja, '#b1aa9d', 20.998, 0.693, z, 0.215, 1.546, 3.366, 0, 0, -0.243);
    if (i % 4) {
      for (let k = 0; k < 3; k++)
        bloque('#887e73', 20.849 + 0.045 * k, 0.868 + 0.18 * k, z, 0.036, 0.055, 1.43 + 0.392 * k);
    } else {
      // Surcos alargados y espirales sobre el paño de hormigón.
      if (!i) o.tocar(p, '#c7bca9', 21.066, 1.67, z, 0.071, 1.73, 3.362);
      let a = [20.985, 1.556, z + 0.069];
      for (let j = 1; j <= 49; j++) {
        const giro = j * 0.368,
          r = 0.062 + 0.01435 * j;
        const b = [20.938, 1.614 + sin(giro) * r, z + cos(giro) * r];
        o.barra('#805e47', a, b, 0.064);
        a = b;
      }
    }
    for (const k of [-0.89, 0.89]) {
      pieza(poste, '#38444a', 20.626, 0.18, z + k, 0.191, 0.308, 0.181);
      pieza(esfera, '#35424a', 20.626, 0.352, z + k, 0.107, 0.081, 0.105);
    }
    if (i % 3 === 0) farola(o, 22.129, z, 5.595);
  }
  for (let i = 0; i < 102; i++) {
    const r = 0.447 + o.t.azar() * 0.486;
    pieza(
      caja,
      ['#968778', '#6c6464', '#b0a290', '#807470'][i % 4],
      22.83 + o.t.azar() * 1.28,
      -0.48 + o.t.azar() * 0.548,
      -8.12 + i * 0.501,
      r * 1.52,
      r * 1.63,
      r * 1.081,
      i * 0.539,
      i * 5.13,
      i * 0.793,
    );
  }
  for (let z = -7; z < 40; z += 0.831) bloque('#b7694b', 20.642, -0.033, z, 1.239, 0.084, 0.815);
}
export function muelles(o: Obras) {
  const {
    bloque,
    t: {
      pieza,
      formas: { caja, esfera },
      azar,
    },
  } = o;
  function plataforma(x: number, z: number, a: number, b: number, color: string, base: number) {
    bloque(color, (x + a) * 0.5, base * 0.5 - 0.893, (z + b) * 0.5, a - x, 1.786 + base, b - z);
  }
  // Márgenes y relleno del solar del puerto.
  plataforma(-6.929, -27.685, 23.12, -14.003, piedra, -0.071);
  plataforma(-6.932, -26.937, 23, -14.375, brea, -0.03);
  plataforma(-6.86, -18.685, 18.585, -14.235, '#dac6ad', -0.011);
  // La zanja de juntas da escala a la explanada.
  for (let i = 0; i < 22; i++) bloque('#b7a085', -6.454 + 1.141 * i, -0.003, -16.505, 0.025, 0.008, 4.261);
  bloque(losa, 3.61, -0.028, -14.193, 21.34, 0.056, 0.489);
  for (const x of [-4.453, 5.673, 9.428, 12.79]) noray(o, x, -14.303);
  for (const x of [-4.078, 4.938, 11.663]) farola(o, x, -14.654);
  // Pantalán de llegadas junto a la estación.
  const ang = atan2(0.294, 3.672);
  pieza(caja, '#b08963', 2.364, -0.209, -12.677, 2.316, 0.124, 3.684, ang);
  bloque('#a88969', 2.364, -0.46, -10.425, 2.316, 0.332, 1.114);
  for (const x of [1.216, 3.512]) {
    o.barra('#dfebdf', [x, 0.681, -14.527], [x, 0.386, -10.124], 0.055);
    for (const z of [-14.519, -10.124]) bloque('#82989d', x, z < -13 ? 0.33 : 0.036, z, 0.058, 0.73, 0.058);
  }
  for (const [x, z, b] of [
    [13.421, -14.367, 8.059],
    [15.602, 8.039, 28.015],
    [18.777, 28.004, 42.461],
  ]) {
    plataforma(x, z, 22.103, b, brea, -0.014);
    const n = ceil((b - z) / 1.54);
    for (let j = 0; j < n; j++) {
      const u = z + ((j + 0.5) * (b - z)) / n;
      bloque(j % 4 === 0 ? '#d7c6af' : losa, x + 0.248, -0.248, u, 0.582, 0.496, (b - z) / n - 0.017);
      if (j % 3 === 0 && u < 37) noray(o, x + 0.154, u);
      if (j % 2 === 0 && u < 30) bloque('#273948', x - 0.106, -0.592, u, 0.214, 0.958, 0.47);
    }
    bloque(cal, x + 0.729, 0.007, (z + b) / 2, 0.083, 0.012, b - z);
  }
  marcas(o);
  espaldon(o);
  // Codos de las dos rampas, con pintura de advertencia desgastada.
  for (const [x, z, w] of [
    [13.126, 8.029, 2.854],
    [15.272, 27.984, 3.867],
  ]) {
    pieza(caja, '#777c7d', x + w * 0.5, -0.275, z + 0.387, w, 0.27, 1.068, 0.217);
    for (let j = 0; j < 8; j++)
      pieza(
        caja,
        j % 2 ? '#f7b740' : '#2e4048',
        x + ((j + 0.5) * w) / 8,
        -0.211,
        z + 0.857,
        w / 8,
        0.051,
        0.23,
        0.217,
      );
  }
  // La boya queda al otro extremo de la bocana, fuera del paso de viajeros.
  for (const [x, z] of [
    [VERDE.x, VERDE.z],
    [ROJA.x, ROJA.z],
    [GRANDE.x, GRANDE.z],
  ])
    bloque('#dcd1b9', x, 0.085, z, 1.21, 0.17, 1.234);
  o.tocar(t.dique.nombre, '#a95633', 16.073, 0.928, 16.667, 0.143, 0.833, 1.318);
  bloque('#4d3832', 16.07, 0.613, 16.67, 0.102, 1.226, 0.095);
  o.rotulo(t.dique.nombre, s.historia, 16.151, 0.931, 16.667, 1.226, 0.417, '#ffe0a2', '#73422f', PI / 2);
  // Ancla de hierro junto a la fecha del primer atraque.
  for (const v of [-1, 1]) {
    o.barra(hierro, [16.17, 0.23, 17.82], [16.27, 0.49, 17.82 + 0.335 * v], 0.104);
    o.barra(hierro, [16.27, 0.49, 17.82 + 0.335 * v], [16.278, 0.672, 17.82 + 0.39 * v], 0.081);
  }
  o.barra(hierro, [16.18, 0.094, 17.82], [16.35, 1.137, 17.82], 0.135);
  pieza(esfera, '#b6a58c', 16.145, 0.052, 17.82, 0.36, 0.19, 0.59);
  for (let i = 0; i < 18; i++)
    pieza(esfera, '#55444a', 18.633 + azar() * 3.719, -0.702, 42.071 + azar(), 0.73, 0.527, 0.715);
}
