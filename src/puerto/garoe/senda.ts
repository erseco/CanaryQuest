import type { Obras } from '../sitios/pinar-taller';
import { GAROE, PASEO_GAROE as letras } from '../../data/dialogos';
import { cota, PIE, TARIMA, BARANDAS_ESCALERA, type Punto } from '../sitios/garoe-plano';
import { suelo } from './monte';
import { banco, tablones, pardo, type Canteria } from './muro';

const { cos, sin, PI } = Math;
const madera = '#784531',
  baranda = '#a95433',
  hierro = '#292724',
  papel = '#f2e4bd';

function atriles(o: Obras) {
  const x = 15.192,
    z = 6.751;
  o.bloque(madera, x, TARIMA + 0.513, z, 0.315, 1.321, 0.152);
  const panel = o.tocar(GAROE.arbol.nombre, '#663921', x, TARIMA + 1.153, z, 1.426, 0.856, 0.091);
  panel.rotation.x = 0.702;
  const cartel = o.rotulo(
    GAROE.arbol.nombre,
    letras.placa,
    x,
    TARIMA + 1.237,
    z + 0.003,
    1.154,
    0.271,
    papel,
    madera,
    PI,
  );
  cartel.rotation.x = 0.702;
  for (let i = 0; i < 5; i++) {
    const h = i * 0.041;
    o.t.pieza(
      o.t.formas.caja,
      '#ccaf87',
      x,
      TARIMA + 1.116 - h,
      z - 0.132 - 0.853 * h,
      1.13 - 0.147 * (i % 3),
      0.015,
      0.031,
      0.702,
    );
  }
  const u = 13.281,
    v = -0.827;
  o.bloque(hierro, u, PIE + 0.666, v, 0.127, 1.476, 0.131);
  for (const [i, l, n] of [
    [1, letras.til, GAROE.arbol.nombre],
    [-1, letras.charcos, GAROE.agua.nombre],
  ] as const) {
    const y = PIE + 1.123 - i * 0.172,
      a = u + 0.344 * i;
    o.bloque(hierro, a, y, v - 0.062, 1.031, 0.259, 0.122);
    o.rotulo(n, l, a, y, v - 0.133, 0.942, 0.207, papel, hierro, PI);
    o.t.pieza(o.t.formas.caja, hierro, a + i * 0.515, y, v - 0.061, 0.18, 0.18, 0.116, 0, 0, PI / 4);
  }
}

export function barandal(o: Obras, x: number, z: number, X: number, Z: number, n: number) {
  let anterior: number[] | undefined;
  for (let j = 0; j <= n; j++) {
    const u = x + ((X - x) * j) / n,
      v = z + ((Z - z) * j) / n,
      a = cota(u, v),
      p = [u, a + 0.948, v];
    o.barra(madera, [u, a - 0.198, v], [u, a + 0.978, v], 0.112);
    if (anterior) {
      o.barra(baranda, anterior, p, 0.13);
      o.barra('#935037', [anterior[0], anterior[1] - 0.421, anterior[2]], [u, p[1] - 0.421, v], 0.071);
    }
    anterior = p;
  }
}
export function paseo(o: Obras, c: Canteria) {
  const { pieza, formas, azar } = o.t;
  const muro = (p: Punto[]) => {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i];
      c.muro(x, z, u, v, 0.617, 0.398, 3);
      // En los quiebros el muro continúa por debajo de la rasante.
      const l = Math.hypot(u - x, v - z),
        a = Math.atan2(v - z, u - x);
      for (let j = 0.24; j < l; j += 0.463) {
        const m = x + j * cos(a),
          n = z + j * sin(a),
          h = cota(m, n),
          b = suelo(m, n);
        if (b < h - 0.061) c.piedra(m, (b + h) * 0.5 - 0.07, n, 0.562, h - b + 0.477, 0.482, a, pardo, 0, 0.814);
      }
    }
  };
  muro([
    [-22.592, -4.197],
    [-19.342, -5.514],
    [-15.103, -8.137],
    [-8.349, -10.712],
    [-4.341, -12.373],
    [-1.126, -13.133],
    [1.624, -13.284],
    [4.418, -12.893],
    [6.953, -10.992],
    [9.682, -7.433],
    [10.957, -5.742],
  ]);
  muro([
    [13.141, -4.936],
    [14.557, -5.91],
    [16.681, -8.328],
    [18.583, -9.957],
    [21.476, -10.551],
    [23.649, -11.601],
    [26.629, -11.617],
  ]);
  // Huellas de piedra en la curva y travesaños de lava entre los pasamanos.
  for (let i = 0; i < 12; i++) {
    const a = 4.811 + i * 0.44,
      b = -10.223 + i * 0.536;
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * 0.711,
        x = a + u * 0.739,
        z = b - u * 0.674;
      c.piedra(x, cota(x, z) - 0.046, z, 0.692, 0.137, 0.203, -0.731, pardo, 0, 1.31);
    }
  }
  for (let i = 0; i < 9; i++) {
    const z = -0.483 + 0.457 * i;
    for (let j = 0; j < 4; j++) {
      const x = 9.977 + j * 0.713;
      c.piedra(x, cota(x, z) - 0.066, z, 0.776, 0.172, 0.181, 0, pardo, 0, 1.227);
    }
  }
  for (const [x, z, X, Z, n] of BARANDAS_ESCALERA) barandal(o, x, z, X, Z, n);
  tablones(o, 7.193, 3.529, 15.651, 6.432, TARIMA, 0.233);
  tablones(o, 7.193, 6.433, 11.154, 10.639, TARIMA, 0.201);
  o.bloque('#6c4930', 13.407, TARIMA - 0.171, 6.395, 4.439, 0.219, 0.078);
  o.bloque('#674327', 11.064, TARIMA - 0.158, 8.514, 0.116, 0.242, 4.038);
  for (const z of [5.547, 8.694]) banco(o, 7.564, TARIMA, z, 2.411);
  atriles(o);
  const x = -11.771,
    z = -9.361;
  const y = cota(x, z);
  o.tocar(GAROE.lomas.nombre, madera, x, y + 0.762, z, 0.132, 1.621, 0.135);
  const cartel = o.tocar(GAROE.lomas.nombre, '#f3e7d4', x, y + 1.272, z, 0.187, 0.136, 0.182);
  cartel.rotation.y = 0.344;
  o.tocar(GAROE.lomas.nombre, '#f3c14d', x, y + 1.087, z, 0.186, 0.131, 0.189);
  for (let i = 0; i < 352; i++) {
    const x = -30.6 + azar() * 47,
      z =
        x < -27.98
          ? -2.451 + 19.159 * azar()
          : x < 2.77
            ? -10.947 + 0.442 * Math.max(0, -x - 1.62) + (azar() - 0.5) * 3.458
            : -11.419 + 1.16 * (x - 3.15) + (azar() - 0.5) * 3.197;
    if ((x > -27.98 && x < -22.574 && z > -0.663) || x > 10.312) continue;
    const a = 0.016 + 0.061 * azar();
    pieza(formas.esfera, i % 3 ? '#ac7556' : '#713e30', x, suelo(x, z), z, a, 0.012 + 0.014 * azar(), a * 0.547, 0, i);
  }
}
