import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { PASEO_TACORON as cartel, TACORON as t } from '../../data/dialogos';
import { COTA } from '../sitios/tacoron-plano';
const { cos, sin, PI } = Math;
const madera = '#925834',
  palo = '#744125',
  plomo = '#443439',
  cal = '#fff6d8';
const { mirador: a, terraza: y, ramal: h } = COTA;
export function edificios(o: Obras, m: Muros) {
  const {
    tocar,
    rotulo,
    bloque,
    barra,
    t: {
      azar,
      pieza,
      formas: { poste, caja, esfera },
      ventanas,
    },
  } = o;
  // La mesa de orientación queda al lado de tres asientos sin respaldo.
  const { nombre } = t.mirador;
  for (const x of [7.782, 9.999, 12.213]) {
    bloque('#b09573', x, a + 0.217, -29.326, 1.235, 0.434, 0.489);
    bloque('#e1c398', x, a + 0.494, -29.326, 1.328, 0.12, 0.594);
  }
  m.muro([13.336, a, -30.159], [16.521, a, -30.159], 0.392, 0.416);
  const xm = 6.009,
    zm = -29.547;
  for (const u of [-0.988, 0.988]) {
    pieza(poste, palo, xm + u, a + 1.184, zm, 0.163, 2.707, 0.173);
    pieza(caja, madera, xm + u, a + 2.344, zm, 0.21, 0.168, 1.117);
  }
  tocar(nombre, palo, xm, a + 1.284, zm, 1.849, 1.274, 0.134);
  bloque('#e4cc97', xm, a + 1.264, zm - 0.08, 1.722, 1.121, 0.039);
  bloque('#55a4aa', xm, a + 1.093, zm - 0.109, 1.528, 0.594, 0.023);
  for (let i = 0; i < 17; i++) {
    const k = i / 16;
    bloque(
      '#665743',
      xm - 0.718 + 1.439 * k,
      a + 1.246 - 0.063 * sin(PI * k),
      zm - 0.131,
      0.092,
      0.259 + 0.177 * cos(k * 2 * PI),
      0.016,
    );
  }
  rotulo(nombre, cartel.panel, xm, a + 1.632, zm - 0.141, 1.514, 0.289, '#ffe9b6', '#3c5354', PI);
  for (const u of [-1, 1]) {
    pieza(caja, '#b9542f', xm, a + 2.594, zm + u * 0.318, 2.511, 0.086, 0.733, 0.391 * u);
    for (let k = 0; k < 15; k++)
      barra(
        k % 2 ? '#ca6741' : '#df7b48',
        [xm - 1.164 + 0.164 * k, a + 2.74, zm],
        [xm - 1.164 + 0.164 * k, a + 2.464, zm + u * 0.659],
        0.085,
      );
  }
  // Descenso, aparcamiento y última línea de pintura en la carretera.
  for (let i = 0; i < 8; i++) {
    const z = -30.277 + i * 1.185,
      alto = COTA.curva + ((y - COTA.curva) * (z + 30.68)) / 9;
    pieza(poste, '#805237', -1.773, alto + 0.338, z, 0.124, 1.311, 0.124);
  }
  for (const v of [0.465, 0.861])
    barra(madera, [-1.773, COTA.curva + v - 0.124, -30.277], [-1.773, y + v, -21.68], 0.123);
  bloque('#deb350', -2.871, y + 0.017, -19.327, 7.36, 0.017, 0.089);
  for (let i = 0; i < 6; i++) bloque('#ece5c7', 0.242 + i * 0.369, y + 0.021, -20.56, 0.199, 0.015, 1.749);
  pieza(poste, '#bfa784', -7.553, y + 0.668, -21.345, 0.227, 1.449, 0.227);
  bloque('#f9efcc', -7.553, y + 1.218, -21.345, 0.584, 0.435, 0.387);
  rotulo(t.quiosco.nombre, cartel.vuelta, -7.254, y + 1.224, -21.345, 0.449, 0.231, '#362931', '#ffd32c', PI / 2);

  // Cerramiento de lava y postigos en el porche del quiosco.
  bloque('#8b6952', -6.64, y - 0.319, -16.468, 5.222, 0.634, 5.184);
  m.muro([-8.899, y, -18.622], [-5.862, y, -18.622], 2.672, 0.401);
  m.muro([-8.882, y, -14.327], [-8.882, y, -18.622], 2.672, 0.445);
  m.muro([-5.924, y, -18.622], [-5.924, y, -14.252], 2.672, 0.424);
  m.muro([-5.924, y, -14.252], [-8.882, y, -14.252], 2.672, 0.478);
  for (const x of [-4.47, -0.622])
    for (const z of [-18.682, -14.163]) {
      m.muro([x - 0.236, y, z], [x + 0.236, y, z], 2.628, 0.486);
    }
  m.muro([-0.602, y, -17.436], [-0.602, y, -15.624], 0.779, 0.376);
  m.muro([-4.478, y, -15.562], [-4.478, y, -14.19], 0.772, 0.388);
  bloque('#6f5140', -7.449, y + 2.731, -16.471, 3.737, 0.177, 4.935);
  for (let i = 0; i < 2; i++) {
    const x = -8.156 + i * 1.229;
    pieza(poste, cal, x, y + 3.217, -15.359, 1.022, 0.847, 1.022);
    pieza(poste, '#c7c9bd', x, y + 3.668, -15.359, 1.066, 0.091, 1.066);
    pieza(caja, '#3b565f', x, y + 3.019, -17.742, 1.193, 0.116, 1.343, 0.273);
    for (let j = 0; j < 5; j++)
      pieza(caja, '#b7d4da', x - 0.588 + 0.294 * j, y + 3.092, -17.742, 0.027, 0.014, 1.349, 0.273);
  }
  tocar(t.quiosco.nombre, madera, -5.62, y + 1.517, -16.677, 0.17, 1.526, 1.903);
  for (let i = 0; i < 9; i++)
    bloque(i % 2 ? '#976132' : '#ab7547', -5.528, y + 1.503, -17.515 + 0.207 * i, 0.069, 1.345, 0.176);
  for (const altura of [0.987, 1.985]) bloque(palo, -5.447, y + altura, -16.69, 0.105, 0.116, 1.947);
  bloque(palo, -5.292, y + 0.751, -16.69, 0.788, 0.117, 2.216);
  for (const j of [0, 1, 2]) {
    const cx = -5.19 + 0.078 * j,
      cz = -18.174 + 0.037 * j,
      py = y + 0.435 + j * 0.093;
    bloque('#ecead6', cx, py, cz, 0.519, 0.071, 0.518);
    bloque(cal, cx - 0.222, py + 0.273, cz, 0.068, 0.547, 0.482);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        barra(cal, [cx + 0.195 * a, py, cz + 0.201 * b], [cx + 0.244 * a, py - 0.427, cz + 0.228 * b], 0.055);
  }
  for (const z of [-18.677, -16.407, -14.172]) {
    barra(palo, [-5.87, y + 2.612, z], [-0.251, y + 2.612, z], 0.227);
    barra(plomo, [-2.462, y + 2.592, z], [-2.462, y + 2.258, z], 0.046);
    pieza(poste, plomo, -2.462, y + 2.231, z, 0.301, 0.104, 0.301);
    pieza(esfera, '#ffb753', -2.462, y + 2.122, z, 0.102, 0.107, 0.101);
    ventanas.push([-2.462, y + 2.114, z, 0.163, 0.144, 0.158]);
  }
  for (let i = 0; i < 39; i++) {
    const x = -5.927 + i * 0.141;
    pieza(
      caja,
      i % 3 ? '#576638' : '#787638',
      x,
      y + 2.779,
      -16.384,
      0.119,
      0.097,
      5.315 + azar() * 0.314,
      0.013 * azar(),
    );
    if (!(i % 5)) barra(madera, [x, y + 2.691, -19.145], [x, y + 2.691, -13.688], 0.137);
  }
  for (const x of [0.944, 3.342]) {
    pieza(poste, '#a3573a', x, y + 0.226, -22.151, 0.643, 0.413, 0.682, PI);
    pieza(poste, '#cf8254', x, y + 0.418, -22.151, 0.86, 0.143, 0.86);
    pieza(poste, '#584235', x, y + 0.503, -22.151, 0.746, 0.052, 0.748);
    for (let j = 0; j < 14; j++) {
      const u = j * 2.39;
      pieza(
        esfera,
        j % 3 ? '#72a74d' : '#ccbd48',
        x + cos(u) * 0.264,
        y + 0.623,
        -22.151 + sin(u) * 0.24,
        0.146,
        0.13,
        0.281,
        0.391,
        PI / 2 - u,
      );
    }
  }
  // Pequeño hito de orientación en el pretil de la terraza.
  const mira = t.dos.nombre;
  tocar(mira, madera, 1.418, y + 0.723, -13.244, 1.904, 0.546, 0.194);
  rotulo(mira, cartel.agua, 1.418, y + 0.724, -13.346, 1.801, 0.381, cal, '#276664', PI);
  for (const x of [0.642, 2.192]) pieza(poste, palo, x, y + 0.479, -13.253, 0.134, 1.133, 0.135);
  for (const signo of [-1, 1]) sombrajo(o, m, signo * 3.747);
}

function sombrajo(o: Obras, m: Muros, x: number) {
  const {
    t: {
      pieza,
      azar,
      formas: { caja, poste },
    },
    barra,
    bloque,
  } = o;
  const z = 2.451,
    y = h;
  const ancho = 4.611;
  bloque('#7c6554', x, y - 0.287, z, ancho, 0.576, 5.194);
  m.muro([x - 2.088, y, z + 2.49], [x + 2.094, y, z + 2.49], 0.746, 0.261);
  m.muro([x - 2.097, y, z - 2.448], [x + 2.097, y, z - 2.448], 0.673, 0.241);
  const fuera = x + Math.sign(x) * 2.153;
  m.muro([fuera, y, z - 2.57], [fuera, y, z + 2.565], 0.81, 0.249);
  for (const dz of [-2.397, 0, 2.397]) {
    for (const dx of [-2.063, 2.063]) {
      if (dx * x < 0 && dz === 0) continue;
      pieza(poste, madera, x + dx, y + 1.273, z + dz, 0.204, 2.732, 0.191);
    }
    barra(palo, [x - 2.517, y + 2.522, z + dz], [x + 2.517, y + 2.522, z + dz], 0.194);
  }
  for (let i = 0; i < 11; i++) {
    barra(madera, [x - 2.357 + i * 0.471, y + 2.638, z - 2.722], [x - 2.344 + i * 0.471, y + 2.638, z + 2.712], 0.128);
  }
  for (let j = 0; j < 43; j++) {
    const c = ['#a27942', '#9b6f3c', '#835530', '#b28e52', '#b2944e'][j % 5];
    const d = 5.056 + azar() * 0.271;
    pieza(
      caja,
      c,
      x + azar() * 0.117,
      y + 2.727 + azar() * 0.043,
      z - 2.627 + j * 0.124,
      d,
      0.078,
      0.115,
      0.013,
      0.018 * cos(j),
      0.012 * sin(j * 4.1),
    );
  }
  for (const b of [-1, 0, 1]) {
    const u = x + b * 1.016,
      v = y + (b ? 0.47 : 0.858),
      color = b ? '#a16f4b' : '#b48057';
    for (const a of [-1, 1]) {
      pieza(poste, '#4e4240', u, (y + v) / 2, z + a * 1.225, 0.312, v - y, 0.312);
      for (let i = 0; i < (b ? 3 : 6); i++)
        pieza(poste, i % 2 ? '#685452' : '#5f5352', u, y + 0.083 + i * 0.132, z + a * 1.225, 0.338, 0.138, 0.34, 0, i);
    }
    o.tocar(t.sombra.nombre, color, u, v, z, b ? 0.39 : 0.823, 0.106, 3.68);
    if (!b)
      for (let i = -1; i <= 1; i++) bloque(i ? '#b68458' : '#c59464', u + i * 0.27, v + 0.058, z, 0.258, 0.026, 3.644);
  }
}
