import type { Obras } from '../sitios/pinar-taller';
import { TIMIJIRAQUE as t, PASEO_TIMIJIRAQUE as s } from '../../data/dialogos';
import { cantera, type Cantera, type Punto, negro, lava, ocre, pardo } from './cantera';
import { CALLE as Y, via } from '../sitios/timijiraque-plano';
const { sin, cos, PI } = Math;
export function antigua(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { esfera, caja },
    azar,
  } = o.t;
  c.tramo(-1.657, via(-1.657), 24.477, via(24.477), Y - 0.017, Y - 0.017, 4.117, '#786962', 0.296);
  const ang = Math.atan(0.245);
  for (const l of [-1, 1]) {
    c.tramo(-1.41, via(-1.41) + 1.62 * l, 23.01, via(23.01) + 1.62 * l, Y + 0.011, Y + 0.011, 0.062, '#e8cea1', 0);
  }
  const n = t.colada.nombre;
  o.rotulo(n, s.antigua, 6.273, Y + 1.749, via(6.273) - 1.517, 1.763, 0.452, '#fff5cd', '#765437', ang);
  o.barra('#47444a', [6.273, Y, via(6.273) - 1.551], [6.273, Y + 1.834, via(6.273) - 1.551], 0.087);
  c.muro(2.208, via(2.208) + 1.817, 23.365, via(23.365) + 1.817, Y + 0.682, Y + 0.682, Y - 0.267);
  c.muro(22.539, via(22.539) - 1.68, 22.539, via(22.539) + 1.896, Y + 0.528, Y + 0.528, Y - 0.192);
  // Detrás de los pilares, la playa y los callaos se pierden en la sombra.
  c.muro(4.283, via(4.283) + 0.22, 23.711, via(23.711) + 0.22, Y, Y, -1.214);
  c.tramo(3.622, via(3.622) - 1.046, 24.379, via(24.379) - 1.046, Y - 0.173, Y - 0.173, 2.426, '#483839', 5.016);
  for (let i = 0; i < 12; i++) {
    const x = 23.18 + azar() * 3.781;
    c.roca(x, 1.875, via(x) + 1.751, 1.084, 2.563, 1.553, pardo, x);
  }
  c.tramo(3.216, via(3.216) + 0.938, 23.66, via(23.66) + 0.938, Y - 0.114, Y - 0.114, 2.489, '#574d49', 0.623);
  for (let i = 0; i < 8; i++) {
    const x = 4.46 + i * 2.351;
    const z = via(x) + 1.834;
    pieza(caja, '#6a5a51', x, 1.173, z, 0.511, 3.263, 0.746, 0, ang);
    for (const [h, w, d] of [
      [-0.203, 0.725, 1.032],
      [2.484, 0.813, 0.867],
    ])
      pieza(caja, '#8e7965', x, h, z, w, 0.357, d, 0, ang);
  }
  for (let i = 0; i < 127; i++) {
    const x = 3.271 + azar() * 28.063;
    const z = via(x) + 2.184 + azar() * 1.476;
    c.roca(
      x,
      -0.634 + azar() * 0.421,
      z,
      0.296 + azar() * 0.741,
      0.356 + azar() * 0.698,
      0.448 + azar() * 0.657,
      negro,
      azar(),
      5,
    );
  }
  const corte = cantera(o);
  const veta = (x: number) => Y + 0.693 + 0.051 * (x - 13.29) + 0.212 * sin(1.553 * x) + 0.091 * sin(4.372 * x);
  const perfil = (x: number, y: number, d = 0): Punto => [
    x,
    y,
    via(x) - 2.309 - 0.098 * (y - Y) + 0.131 * sin(2.193 * x) + d,
  ];
  const claro = ['#ffedbc', '#f9d29b', '#f2d89e', '#faf2ce'];
  // Veta de arena organógena entre fragmentos de lava y almohadillas.
  for (let i = 0; i < 70; i++) {
    const x = 4.941 + i * 0.391,
      u = x + 0.393,
      y = veta(x),
      h = veta(u);
    corte.cara(c.elige(ocre), perfil(x, Y - 1.19), perfil(x, y), perfil(u, h), perfil(u, Y - 1.19));
    corte.cara(
      c.elige(claro),
      perfil(x, y, 0.019),
      perfil(x, y + 0.937, 0.019),
      perfil(u, h + 0.937, 0.019),
      perfil(u, h, 0.019),
    );
    corte.cara(c.elige(lava), perfil(x, y + 0.922), perfil(x, Y + 6.394), perfil(u, Y + 6.394), perfil(u, h + 0.922));
    for (let j = 0; j < 4; j++) {
      const v = x + azar() * 0.394;
      corte.roca(
        ...perfil(v, y - 0.145 + azar() * 0.201, 0.061),
        0.081 + 0.12 * azar(),
        0.073 + 0.102 * azar(),
        0.16,
        [...ocre, ...lava],
        ang,
        5,
      );
    }
  }
  for (let i = 0; i < 35; i++) {
    const x = 4.819 + i * 0.818;
    for (let k = 0; k < 4; k++) {
      const u = x + (k % 2) * 0.376,
        h = veta(u) + 0.958 + k * 0.716 + azar() * 0.117;
      const [a, y, z] = perfil(u, h, 0.093);
      corte.roca(
        a,
        y,
        z,
        0.523 + azar() * 0.277,
        0.577 + azar() * 0.123,
        0.357 + azar() * 0.269,
        k > 2 ? pardo : lava,
        ang,
        8,
      );
      if (k < 2) corte.roca(a + 0.083, y + 0.022, z + 0.209, 0.463, 0.404, 0.428, k % 2 ? negro : pardo, ang);
    }
    const l = veta(x) + 3.712;
    corte.roca(...perfil(x, l, -0.088), 0.936, 0.361, 0.852, ocre, ang);
    corte.roca(...perfil(x, l + 1.23, -0.512), 1.348, 1.304, 1.192, negro, ang);
  }
  // Fragmentos de conchas y callaos asoman en el corte, a diferentes alturas.
  for (let j = 0; j < 96; j++) {
    const x = 10.461 + azar() * 7.298,
      h = veta(x) + 0.252 + azar() * 0.395;
    const [a, y, z] = perfil(x, h, 0.113);
    pieza(esfera, c.elige([...claro, '#975339']), a, y, z, 0.058, 0.032, 0.039, 0, ang, (azar() - 0.5) * 0.527);
    if (j % 8 === 0)
      for (let k = -3; k <= 3; k++) {
        const f = k * 0.411;
        pieza(
          esfera,
          k % 2 ? '#fdfccc' : '#ebb87e',
          a + 0.081 * sin(f),
          y + 0.061 * cos(f),
          z + 0.025 - 0.02 * sin(f),
          0.019,
          0.051,
          0.041,
          0,
          ang,
          -f,
        );
      }
  }
  corte.cerrar(n);
  o.tocar(n, '#554842', 14.116, veta(14.116) + 1.146, via(14.116) - 1.86, 0.579, 0.474, 0.374, esfera);
  o.tocar(n, '#342f37', 13.567, veta(13.567) + 1.427, via(13.567) - 1.918, 0.588, 0.482, 0.483, esfera);
  o.rotulo(n, s.fosil, 10.787, Y + 0.981, via(10.787) - 1.406, 0.845, 0.273, '#ffecbd', '#8b5137', ang);
  o.barra('#523521', [10.787, Y, via(10.787) - 1.453], [10.787, Y + 1.089, via(10.787) - 1.453], 0.054);
  const cartel = t.vencejo.nombre;
  const x = 22.414,
    z = via(x);
  o.tocar(cartel, '#805136', x, Y + 0.986, z, 0.146, 1.824, 0.189);
  o.tocar(cartel, '#214450', x - 0.152, Y + 1.523, z, 0.096, 0.763, 1.442);
  for (const i of [-1, 1]) {
    o.barra('#ffdb98', [x - 0.211, Y + 1.465, z], [x - 0.211, Y + 1.681, z + i * 0.271], 0.05);
    o.barra('#ffdb98', [x - 0.211, Y + 1.681, z + i * 0.271], [x - 0.211, Y + 1.606, z + i * 0.568], 0.042);
  }
  pieza(esfera, '#f8f2dc', x - 0.219, Y + 1.473, z, 0.065, 0.136, 0.076, PI / 4);
}
