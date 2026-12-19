import * as T from 'three';
import { GOLFO } from '../../data/dialogos';
import { CHARCOS } from '../../data/charcos';
import { tallerDePiezas } from '../piezas';
import { MIRADORES } from '../sitios/sendero-plano';
import { losaPlana } from '../sitios/vasos';

export const PARADAS_CAJA = [
  { id: 'hotel', nombre: GOLFO.hotel },
  ...[...MIRADORES].reverse().map(m => ({ id: m.id, nombre: m.parada.nombre })),
  { id: 'maceta', nombre: GOLFO.maceta },
];
export const DIENTE = (Math.PI * 2) / PARADAS_CAJA.length;
const { sin, cos, PI } = Math;
const madera = '#a8582c',
  pino = '#e2a560',
  crema = '#fff0c1',
  oro = '#ffc454',
  bronce = '#c27537';
const roca = ['#51393a', '#513538', '#795447', '#ab6955', '#7f4641'];
const verde = ['#94ac42', '#3e804f', '#4f9859', '#aabc50'];
const olas = ['#d7f0d7', '#6addde', '#2fb8ba'];
const letra: Record<string, number[]> = {
  H: [5, 5, 7, 5, 5],
  O: [7, 5, 5, 5, 7],
  T: [7, 2, 2, 2, 2],
  E: [7, 4, 7, 4, 7],
  L: [4, 4, 4, 4, 7],
};

/** Diez relieves de madera alrededor del cilindro musical. Cada rincón
 * mira hacia el mar cuando llega al frente. */
export function costaDeCorcho() {
  const cilindro = new T.Group();
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const prisma = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  const medio = PI / 2;
  const verdeMar = '#21848a';
  function arbusto(x: number, y: number, z: number, e: number) {
    for (let i = -1; i <= 1; i++) {
      pieza(
        verde[(i + 2) % 4],
        x + i * 0.41 * e,
        y + e * 0.29,
        z + 0.173 * e * cos(i),
        e * 0.639,
        e * (i ? 0.69 : 1.021),
        e * 0.52,
        bola,
        0,
        i,
        -i * 0.34,
      );
      pieza(i ? '#ff8b38' : crema, x + i * 0.39 * e, y + e * 0.65, z + 0.26 * e, e * 0.244, e * 0.256, e * 0.223, bola);
    }
  }
  function puntagrande() {
    const y = 0.624;
    pieza(roca[0], 0, y + 0.73, -0.081, 1.455, 1.46, 1.161);
    pieza('#744842', 0, y + 0.751, -0.086, 1.493, 0.088, 1.182);
    pieza('#583a31', 0, y + 1.481, -0.064, 1.542, 0.099, 1.197);
    for (let j = 0; j < 7; j++) {
      for (let k = 0; k < 6; k++) {
        if ((k === 2 || k === 3) && j < 6) continue;
        pieza(j % 3 ? '#76514b' : '#563d3d', 0.243 * (k - 2.5), y + 0.116 + j * 0.202, 0.502, 0.221, 0.19, 0.021);
      }
    }
    const azul = '#105780';
    for (const s of [-1, 1]) {
      const x = s * 0.48;
      pieza(crema, x, 1.672, 0.54, 0.388, 0.533, 0.066);
      pieza(azul, x, 1.692, 0.577, 0.273, 0.431, 0.027);
      pieza('#6ba5ae', x - 0.053, 1.725, 0.6, 0.112, 0.288, 0.021);
      pieza(madera, x, 1.424, 0.608, 0.385, 0.055, 0.077);
      pieza(oro, x, 0.983, 0.549, 0.295, 0.092, 0.295, poste, medio);
      pieza(azul, x, 0.983, 0.607, 0.226, 0.069, 0.226, poste, medio);
      pieza(crema, x, 1.012, 0.642, 0.071, 0.032, 0.048, bola);
      pieza('#684039', s * 0.664, 2.116, -0.086, 0.16, 0.352, 1.231);
      pieza('#6f4440', s * 0.685, 2.269, 0.403, 0.126, 0.183, 0.258);
      for (let i = 0; i < 3; i++) {
        pieza(azul, s * 0.745, 1.668, -0.432 + i * 0.344, 0.033, 0.419, 0.247);
        pieza(crema, s * 0.762, 1.47, -0.432 + i * 0.344, 0.038, 0.06, 0.268);
      }
    }
    pieza(crema, 0, 1.387, 0.518, 0.451, 1.052, 0.083);
    pieza(azul, 0, 1.387, 0.562, 0.385, 0.977, 0.057);
    for (const s of [-1, 1]) pieza('#309199', s * 0.081, 1.571, 0.596, 0.116, 0.461, 0.021);
    pieza(oro, 0.079, 1.218, 0.61, 0.056, 0.055, 0.039, bola);
    for (let j = 0; j < 5; j++) pieza('#d49667', 0, 0.66 + j * 0.056, 0.891 - j * 0.064, 0.63, 0.084, 0.093);
    pieza(roca[0], 0, 2.137, 0.529, 1.219, 0.281, 0.079);
    for (const [i, l] of GOLFO.rotulo.split('').entries())
      for (const [y, b] of letra[l].entries())
        for (let k = 0; k < 3; k++)
          if (b & (4 >> k)) pieza(crema, 0.208 * (i - 2) + 0.052 * (k - 1), 2.141 + 0.046 * (2 - y), 0.575, 0.052, 0.046, 0.016);
  }
  function balcon(conSombra: boolean, ancho: number) {
    pieza(madera, 0, 0.812, 0.17, ancho, 0.12, 1.151);
    for (let k = -4; k <= 4; k++) pieza(k % 2 ? '#c37839' : pino, (k * ancho) / 9, 0.885, 0.177, ancho / 9 - 0.014, 0.043, 1.137);
    const d = ancho / 2 - 0.078;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) pieza(madera, s * d, 1.079, -0.292 + k * 0.507, 0.065, 0.398, 0.062);
      pieza(bronce, s * d, 1.272, 0.177, 0.09, 0.071, 1.143);
      if (!conSombra) continue;
      for (const z of [-0.25, 0.573]) pieza(madera, s * (d - 0.056), 1.46, z, 0.091, 1.177, 0.095, cubo, 0, 0, -s * 0.137);
      pieza(oro, s * (d - 0.123), 1.066, 0.148, 0.217, 0.071, 0.66);
      pieza(madera, s * (d + 0.044), 2.019, 0.191, 0.135, 0.099, 1.183);
    }
    for (const x of [-0.2, 0.2]) pieza(madera, x, 1.079, 0.716, 0.062, 0.395, 0.061);
    for (const h of [1.041, 1.162]) pieza('#c4b397', 0, h, 0.713, ancho, 0.02, 0.021);
    pieza(bronce, 0, 1.273, 0.714, ancho, 0.064, 0.071);
    if (conSombra)
      for (let k = -5; k <= 5; k++) pieza(k % 2 ? pino : '#c6753b', ancho * 0.099 * k, 2.123, 0.191, ancho * 0.064, 0.126, 1.289);
  }
  function lavaderos() {
    const x = -0.409;
    pieza(roca[1], x, 1.016, 0.138, 0.778, 0.476, 0.778, poste);
    pieza('#c58761', x, 1.263, 0.138, 0.856, 0.114, 0.856, poste);
    pieza(verdeMar, x, 1.327, 0.138, 0.647, 0.028, 0.647, poste);
    for (const s of [-1, 1]) pieza(madera, x + s * 0.409, 1.55, 0.138, 0.089, 1.098, 0.097);
    pieza(oro, x, 2.038, 0.144, 1.05, 0.104, 0.113);
    pieza(bronce, x, 1.931, 0.138, 0.281, 0.123, 0.281, poste, medio);
    pieza('#fcdc8f', x, 1.675, 0.215, 0.024, 0.52, 0.034);
    pieza('#746059', x, 1.511, 0.218, 0.221, 0.214, 0.221, poste);
    for (const s of [-1, 1]) {
      pieza(crema, 0.234 + s * 0.203, 1.011, 0.393, 0.384, 0.392, 0.536);
      pieza('#349eae', 0.234 + s * 0.203, 1.207, 0.393, 0.274, 0.021, 0.363);
      pieza(s > 0 ? '#d44e43' : oro, 0.234 + s * 0.203, 1.129, 0.666, 0.232, 0.194, 0.028);
    }
    arbusto(0.688, 0.826, -0.228, 0.525);
  }
  function piscinas() {
    const a = CHARCOS.map(c => c.map(([x, z]): [number, number] => [(x + 82.61) * 0.155, (2.374 - z) * 0.117]));
    // Por delante pasa el vapor, en el mar de latón esmaltado.
    const superficie = losaPlana(
      [
        [-1.082, -0.766],
        [1.062, -0.766],
        [1.17, 0.837],
        [-1.21, 0.837],
      ],
      0.795,
      0.676,
      a,
    );
    pieza('#d8b576', 0, 0, 0, 1, 1, 1, superficie);
    superficie.dispose();
    pieza(roca[0], 0, 0.378, 0.02, 2.218, 0.624, 1.56);
    for (let i = -5; i <= 5; i++) {
      const h = 0.448 + 0.079 * sin(i * 1.517);
      pieza(roca[(i + 7) % 4], 0.214 * i, 0.399, 0.805, 0.322, h, 0.356, prisma, 0.17, i * 0.726);
      pieza(i % 3 ? olas[1] : olas[0], 0.217 * i, 0.195, 0.983, 0.301, 0.094, 0.084 + 0.151 * cos(i) ** 2, bola);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        pieza(roca[i], 1.061 * s, 0.391, 0.214 * i - 0.498, 0.278, 0.612, 0.386, prisma, 0.216 * i, 0.37);
      }
    for (const [i, v] of a.entries()) {
      const agua = losaPlana(v, 0.774, 0.68);
      pieza(['#188e97', '#45bec0', '#7dd9c9'][i], 0, 0, 0, 1, 1, 1, agua);
      agua.dispose();
      const cx = v.reduce((s, u) => s + u[0], 0) / v.length,
        cz = v.reduce((s, u) => s + u[1], 0) / v.length;
      for (let j = 0; j < 2; j++) pieza('#cbfff0', cx + 0.08 * j, 0.782, cz + 0.079 * j, 0.296 - 0.089 * j, 0.019, 0.027);
    }
    for (const z of [0.258, 0.471]) {
      for (const x of [0.744, 1.01]) pieza(crema, x, 0.893, z, 0.038, 0.251, 0.037);
      pieza(crema, 0.891, 1.018, z, 0.314, 0.036, 0.038);
    }
    for (const x of [-0.9, -0.263]) pieza(madera, x, 1.085, -0.623, 0.061, 0.676, 0.063);
    for (let i = 0; i < 8; i++) pieza(i % 2 ? pino : bronce, -1.014 + i * 0.117, 1.444, -0.593, 0.104, 0.065, 0.431);
    arbusto(0.623, 0.815, -0.524, 0.413);
  }
  function surcos() {
    for (let i = 0; i < 3; i++) {
      const h = 1.414 - 0.228 * i,
        z = -0.451 + i * 0.317;
      pieza('#6c4938', -0.257, h / 2, z, 1.376, h, 0.343);
      pieza(verde[i], -0.257, h, z, 1.366, 0.089, 0.323);
      for (let j = 0; j < 5; j++) pieza(verde[(j + i + 1) % 4], -0.779 + j * 0.266, h + 0.111, z, 0.229, 0.164, 0.25, bola);
    }
    pieza(crema, 0.512, 1.222, -0.265, 0.773, 0.713, 0.528);
    pieza('#eb7337', 0.51, 1.594, -0.265, 0.817, 0.091, 0.55);
    pieza('#205866', 0.523, 1.184, 0.011, 0.201, 0.476, 0.057);
    for (const s of [-1, 1]) pieza(verdeMar, 0.512 + 0.237 * s, 1.284, 0.013, 0.126, 0.174, 0.059);
  }
  function galeria() {
    const arco = new T.TorusGeometry(0.519, 0.254, 6, 14, PI);
    pieza('#5a3840', 0, 0.608, 0.291, 1, 1.524, 1, arco);
    arco.dispose();
    for (let i = 0; i < 13; i++) {
      const u = (i * PI) / 12;
      pieza(roca[i % 4], 0.731 * cos(u), 0.607 + 1.116 * sin(u), 0.295, 0.412, 0.523, 0.64, bola, 0, 0.331 * sin(i), u);
    }
    for (const s of [-1, 1]) {
      pieza(roca[0], s * 0.627, 0.388, 0.297, 0.546, 0.65, 0.49, prisma);
      pieza(olas[0], s * 0.423, 0.19, 0.53, 0.281, 0.052, 0.341, bola);
    }
    for (let i = -1; i <= 1; i++) pieza(olas[1], i * 0.105, 0.177, 0.146 + i * 0.211, 0.548 - 0.037 * i, 0.052, 0.067, bola);
  }

  const radio = 4.134;
  // El relieve central y las dos cornisas de la pared del Golfo.
  const cono = new T.CylinderGeometry(0.405, 0.528, 1, 24);
  pieza('#743c32', 0, 0.524, 0, 6.905, 0.855, 6.905, cono);
  pieza('#779243', 0, 0.989, 0, 6.156, 0.136, 6.156, cono);
  pieza('#7f5030', 0, 1.235, 0, 5.448, 0.403, 5.448, cono);
  pieza('#839842', 0, 1.462, 0, 4.59, 0.138, 4.59, cono);
  for (let i = 0; i < 38; i++) {
    const a = (PI * i) / 19,
      r = 2.432 + 0.11 * sin(1.237 * i);
    const h = 1.485 + 0.155 * cos(2.46 * i) + 0.239 * sin(i * 1.04);
    pieza(roca[2 + (i % 3)], r * sin(a), h * 0.5, r * cos(a), 0.674, h, 0.986, prisma, 0.134 * cos(i), a, -0.104 * sin(i));
    pieza(verde[i % 4], r * sin(a), h, r * cos(a), 0.747, 0.24, 0.787, redondo, 0, a);
    for (let k = 0; k < 2; k++) {
      const l = a + k * 0.095,
        b = 3.294 + 0.081 * sin(i * 0.579);
      pieza(k ? '#edb768' : '#d69950', b * sin(l), 0.86, b * cos(l), 0.366, 0.122, 0.384, cubo, 0, l);
    }
  }
  // Crestería al fondo. Los relieves a la vuelta quedan detrás de
  // la ladera, como en una pequeña decoración de teatro.
  pieza('#674a48', 0, 1.816, 0, 4.217, 0.891, 4.217, cono);
  for (let i = 0; i < 29; i++) {
    const a = (2 * PI * i) / 29;
    const r = 1.799 + 0.147 * cos(i * 2.15);
    const h = 2.527 + 0.239 * cos(i * 1.13) + 0.143 * cos(i * 2.217);
    pieza(
      ['#67504a', '#936148', '#865340'][i % 3],
      r * sin(a),
      h * 0.5,
      r * cos(a),
      0.992,
      h,
      1.16,
      prisma,
      -0.164 + 0.124 * cos(i),
      a,
    );
    pieza(['#75a045', '#54753c', '#9ca851'][i % 3], r * sin(a), h, r * cos(a), 0.972, 0.308, 1.011, redondo, -0.192, a);
    const x = sin(a) * 2.15,
      z = cos(a) * 2.15;
    pieza(roca[2 + (i % 2)], x, h * 0.597, z, 0.489, h * 0.642, 0.687, prisma, -0.293, a);
    if (i % 5 < 2) {
      pieza('#fff2cd', 1.739 * sin(a), h + 0.196, 1.739 * cos(a), 0.962, 0.228, 0.416, redondo, 0, a);
      pieza('#eeeadc', 1.706 * sin(a + 0.05), h + 0.279, 1.706 * cos(a + 0.05), 0.334, 0.268, 0.429, redondo, 0, a);
    }
  }
  cono.dispose();
  reunir(cilindro);
  const sectores = PARADAS_CAJA.map(({ id }, i) => {
    const g = new T.Group();
    g.rotation.y = i * DIENTE;
    g.position.set(sin(i * DIENTE) * radio, 0, cos(i * DIENTE) * radio);
    cilindro.add(g);
    if (id !== 'arco' && id !== 'maceta') {
      pieza('#52373a', 0, 0.416, -0.252, 1.993, 0.601, 1.136);
      pieza('#97a544', 0, 0.743, -0.249, 1.965, 0.11, 1.089);
    }
    if (id !== 'maceta')
      for (let k = -4; k <= 4; k++) {
        const h = id === 'arco' ? 0.45 : id === 'hotel' ? 0.664 : 0.684 + 0.154 * cos(2.186 * k + i * 0.836);
        const tierra = id === 'arco' ? -0.633 : id === 'hotel' ? 0.338 : 0.085 + 0.174 * sin(k + i * 2.347);
        const x = k * 0.243;
        pieza(roca[(i + k + 6) % 4], x, 0.116 + h / 2, tierra, 0.473, h, 0.973, prisma, 0, k * 0.973);
        pieza(roca[(i + 2 * k + 9) % 4], x, 0.253, tierra + 0.414, 0.547, 0.472, 0.497, bola, 0.327 * k);
        pieza(olas[k % 2 ? 0 : 1], x, 0.173, tierra + 0.658, 0.377, 0.055, 0.207, bola, 0, k * 0.407);
      }
    if (id === 'hotel') puntagrande();
    if (id === 'arco') galeria();
    if (id === 'pozo') lavaderos();
    if (id === 'maceta') piscinas();
    if (id === 'zamora') surcos();
    if (id === 'rio' || id === 'izquierdo') {
      balcon(true, id === 'rio' ? 1.147 : 1.55);
      for (const s of [-1, 1]) arbusto(0.917 * s, 0.831, 0.029, id === 'rio' ? 0.545 : 0.291);
      if (id === 'rio')
        for (let j = 0; j < 4; j++)
          pieza(roca[j], 0.814 - j * 0.344, 0.342, 0.721 + 0.14 * cos(j), 0.791, 0.782, 0.57, bola, 0, j * 0.57);
    }
    if (id === 'columnas') {
      for (let j = 0; j < 3; j++)
        for (let k = -3; k <= 3; k++) {
          const h = 1.137 + 0.217 * (2 - j) + 0.448 * cos(k * 0.653 + j * 0.583) + 0.242 * sin(2.33 * k + 1.4 * j);
          pieza(
            ['#483646', '#725356', '#5f4b51'][Math.abs(k + j) % 3],
            k * 0.269 + (j % 2) * 0.128,
            0.168 + h / 2,
            0.132 + j * 0.279,
            0.32,
            h,
            0.32,
            prisma,
            0,
            PI / 6,
            -0.067 * k,
          );
        }
    }
    if (id === 'puntas') {
      balcon(false, 1.187);
      for (const s of [-1, 1]) {
        pieza(crema, 0.621 * s, 1.186, -0.504, 0.735, 0.64, 0.446);
        pieza('#c9542c', 0.621 * s, 1.522, -0.504, 0.772, 0.095, 0.485);
        pieza(verdeMar, 0.598 * s, 1.142, -0.269, 0.204, 0.423, 0.059);
        for (const l of [-1, 1]) pieza(verdeMar, 0.621 * s + l * 0.212, 1.283, -0.278, 0.147, 0.165, 0.056);
        arbusto(0.822 * s, 0.838, 0.277, 0.392);
      }
    }
    if (id === 'gusmines') {
      for (let j = 0; j < 7; j++) {
        const u = 0.45 * sin(j * 0.438);
        pieza(roca[j % 4], u, 0.947 - j * 0.097, j * 0.153, 0.907 - j * 0.036, 0.279, 0.58, prisma, 0.086, 1.442 * j, 0.1);
        pieza(olas[0], u + 0.307, 0.191, 0.207 + j * 0.153, 0.246, 0.136, 0.248, bola);
      }
      arbusto(-0.6, 0.873, -0.071, 0.61);
      arbusto(0.724, 0.799, -0.278, 0.449);
    }
    reunir(g);
    return g;
  });
  poste.dispose();
  prisma.dispose();
  redondo.dispose();
  return { cilindro, sectores };
}
