import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BANCO, CASA, CURVA, ROJO, TERRAZA } from '../sitios/pena-plano';
import { PASEO_PENA, PENA } from '../../data/dialogos';
import { palmeraDelValle } from '../sitios/palmeral';
import { borde, cota, acceso } from './andenes';

const { sin, cos, PI, hypot } = Math;

/** El drago y las piteras comparten el nervio central. Sólo se
 * doblan las puntas. Las hojas del drago salen en ramos más finos. */
function roseta(o: Obras, x: number, y: number, z: number, r: number, drago = false) {
  const n = drago ? 23 : 17;
  const verdes = drago ? ['#1b6354', '#518a55', '#97ad4b', '#71954c'] : ['#206054', '#387966', '#659876', '#348b79'];
  for (let i = 0; i < n; i++) {
    const u = i / n,
      w = drago ? 0.071 : 0.139,
      h = 0.146 + u * 0.932,
      l = 0.968 - u * 0.619;
    const a = drago ? -0.261 : 0.069;
    const g = new T.BufferGeometry();
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          0,
          0,
          0,
          -w,
          h * 0.489,
          l * 0.468,
          0,
          h * 0.64,
          l * 0.454,
          0,
          0,
          0,
          0,
          h * 0.64,
          l * 0.454,
          w,
          h * 0.489,
          l * 0.468,
          -w,
          h * 0.489,
          l * 0.468,
          0,
          h + a,
          l,
          0,
          h * 0.64,
          l * 0.454,
          0,
          h * 0.64,
          l * 0.454,
          0,
          h + a,
          l,
          w,
          h * 0.489,
          l * 0.468,
        ],
        3,
      ),
    );
    g.setAttribute(
      'flexion',
      new T.Float32BufferAttribute([0, 0.17, 0.086, 0, 0.086, 0.17, 0.17, 0.55, 0.086, 0.086, 0.55, 0.17], 1),
    );
    g.scale(r, r, r);
    g.computeVertexNormals();
    o.t.fronda(g, verdes[(i + 2) % 4], x, y, z, i * 2.3999);
    g.dispose();
  }
}

function dragonal(o: Obras) {
  const x = -10.129,
    z = 4.577;
  const color = '#9c8565',
    t = o.t;
  const tronco = o.tocar(PENA.drago.nombre, color, x, CASA + 0.963, z, 0.878, 2.426, 0.875, t.formas.poste);
  tronco.rotation.z = 0.12;
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4,
      r = j === 6 ? 0.19 : 1.168;
    const u = x - 0.136 + r * cos(a),
      v = z + r * sin(a),
      h = CASA + 2.336 + 0.17 * cos(j * 2.016) + (j === 6 ? 0.677 : 0);
    const c = j % 3 ? '#ae9b77' : '#907959';
    o.barra(c, [x - 0.113, CASA + 1.516, z], [u, h - 0.046, v], 0.384);
    for (const lado of [-1, 1]) {
      const px = u + cos(a + lado * 1.103) * 0.383,
        pz = v + sin(a + lado * 1.103) * 0.383;
      o.barra(color, [u, h - 0.164, v], [px, h + 0.39, pz], 0.214);
      t.pieza(t.formas.esfera, '#58682e', px, h + 0.428, pz, 0.427, 0.275, 0.461);
      roseta(o, px, h + 0.416, pz, 0.849, true);
    }
  }
}

function flores(o: Obras, x: number, y: number, z: number, r: number, blancas = false) {
  const {
    pieza,
    formas: { esfera },
  } = o.t;
  pieza(esfera, blancas ? '#55753a' : '#3e7236', x, y + 0.324 * r, z, r, 0.61 * r, 0.839 * r, 0, x, z * 0.008);
  for (let i = 0; i < 8; i++) {
    const a = 2.39 * i,
      d = r * (0.25 + i * 0.065);
    const u = x + sin(a) * d,
      v = z + cos(a) * d,
      h = y + r * (0.932 - 0.286 * (d / r) ** 2);
    pieza(
      esfera,
      blancas ? '#fff9d6' : i % 3 ? '#ca2946' : '#f06129',
      u,
      h,
      v,
      0.144 * r,
      0.095 * r,
      0.141 * r,
      0,
      a,
      0.153,
    );
    if (blancas) pieza(esfera, '#ffb11d', u, h + 0.084 * r, v, 0.065 * r, 0.041 * r, 0.065 * r);
  }
}

function coches(o: Obras) {
  const { t } = o;
  const goma = '#302932',
    llanta = '#a6afa7';
  for (const [x, z, c, furgon] of [
    [34.886, 25.244, '#fff6df', true],
    [39.35, 25.497, '#3f7798', false],
    [44.037, 24.397, '#bd4937', false],
  ] as const) {
    const y = cota(x, z),
      giro = 0.441 + (x - 36) * 0.023;
    const poner = (
      color: string,
      a: number,
      b: number,
      d: number,
      w: number,
      h: number,
      l: number,
      forma = t.formas.caja,
      rx = 0,
    ) =>
      t.pieza(
        forma,
        color,
        x + a * cos(giro) + d * sin(giro),
        y + b,
        z + d * cos(giro) - a * sin(giro),
        w,
        h,
        l,
        0,
        giro,
        rx,
      );
    const alto = furgon ? 2.176 : 1.531,
      largo = furgon ? 4.741 : 3.978;
    poner(c, 0, 0.687, 0, 1.836, 0.743, largo);
    poner('#31505f', 0, (alto + 0.95) * 0.5, 0.276, 1.677, alto - 0.95, largo - 1.071);
    poner(c, 0, alto, 0.276, 1.751, 0.131, largo - 0.978);
    if (furgon) poner(c, 0, 1.513, 0.974, 1.836, 1.279, 2.702);
    poner(goma, 0, 0.446, -largo / 2, 1.849, 0.178, 0.128);
    poner(goma, 0, 0.746, -largo / 2, 0.67, 0.242, 0.067);
    for (const lado of [-1, 1]) {
      poner('#ffdd9e', lado * 0.631, 0.849, -largo / 2, 0.419, 0.171, 0.087);
      poner(c, lado * 0.81, (alto + 0.97) * 0.5, 0.036, 0.106, alto - 0.926, 0.123);
      for (const rueda of [-1, 1]) {
        poner(goma, lado * 0.836, 0.357, rueda * largo * 0.311, 0.689, 0.269, 0.689, t.formas.poste, PI / 2);
        poner(llanta, lado * 0.985, 0.357, rueda * largo * 0.311, 0.421, 0.047, 0.421, t.formas.poste, PI / 2);
      }
    }
  }
}
function llegada(o: Obras) {
  const { t } = o;
  coches(o);
  o.bloque('#593826', 39.652, ROJO + 0.91, 3.717, 0.16, 2.278, 0.16);
  o.bloque('#593826', 42.112, ROJO + 0.91, 3.717, 0.16, 2.278, 0.16);
  o.tocar(PENA.palmas.nombre, '#864426', 40.88, ROJO + 1.633, 3.747, 3.31, 1.063, 0.227);
  o.rotulo(PENA.palmas.nombre, PASEO_PENA.rotulo, 40.88, ROJO + 1.634, 3.873, 3.219, 0.59, '#fff3c9', '#754023');
  const ex = 27.994,
    ez = 10.647;
  t.pieza(t.formas.poste, '#685440', ex, ROJO - 0.044, ez, 10.62, 0.884, 10.62);
  for (const j of [-2, -1, 0, 1, 2]) {
    const x = ex + 5.774 * cos(j * 0.243),
      z = ez + 5.774 * sin(j * 0.243);
    o.tocar(PENA.palmas.nombre, '#ac7953', x, ROJO + 0.306, z, 0.872, 0.773, 0.872, t.formas.poste);
    t.pieza(t.formas.poste, '#473f3c', x, ROJO + 0.638, z, 0.921, 0.127, 0.921);
    roseta(o, x, ROJO + 0.645, z, 0.689);
  }
  for (const [x, z, h] of [
    [24.611, 9.544, 5.342],
    [29.753, 9.976, 4.604],
    [26.422, 13.053, 6.248],
    [24.899, 12.436, 3.287],
  ]) {
    palmeraDelValle(t, x, cota(x, z) - 0.231, z, h);
  }
  for (let j = 0; j < 15; j++) {
    const a = j * 2.399,
      r = 3.024 + 1.34 * t.azar();
    const x = ex + r * cos(a),
      z = ez + r * sin(a);
    flores(o, x, cota(x, z) - 0.088, z, 0.557 + 0.32 * t.azar(), j % 4 !== 0);
  }
}

export function plantar(o: Obras) {
  const { t } = o;
  llegada(o);
  dragonal(o);
  const {
    pieza,
    formas: { esfera },
    azar,
  } = t;
  // El jardín superior ocupa la cubierta, por debajo de las dos chimeneas.
  for (const [x, z, h] of [
    [4.741, -6.8, 5.217],
    [-3.385, -8.843, 4.721],
    [8.156, -8.093, 3.201],
    [-6.125, -5.631, 3.421],
  ]) {
    palmeraDelValle(t, x, CASA - 0.091, z, h);
  }
  for (let i = 0; i < 42; i++) {
    const x = azar() * 17.47 - 8.31,
      z = -4.374 - azar() * (8.591 - 0.223 * Math.abs(x));
    if (i % 4 === 0) roseta(o, x, CASA - 0.046, z, 0.649 + 0.383 * azar());
    else if (i % 4 === 1) flores(o, x, CASA - 0.049, z, 0.473 + 0.394 * azar(), true);
    else
      pieza(
        esfera,
        i % 3 ? '#6a8845' : '#46703d',
        x,
        CASA + 0.124,
        z,
        0.923,
        0.373 + azar() * 0.314,
        0.733,
        0.089,
        x,
        0.123,
      );
  }
  for (let j = 0; j < 3; j++) {
    flores(o, 10.924 - 0.416 * j, CASA - 0.013, -7.76 - 0.469 * j, 0.527, true);
    roseta(o, 11.917, CASA - 0.035, -4.169 - 1.632 * j, 0.812);
    flores(o, 11.583, CASA, -5.096 - 1.422 * j, 0.415, j === 2);
  }
  for (let i = 0; i < 15; i++) flores(o, i * 1.137 - 8.278, CASA - 0.347, 4.617, 0.65, i % 4 === 0);
  for (const [x, z, r] of [
    [-21.373, -5.885, 0.95],
    [-18.462, -5.526, 0.764],
    [-18.68, -12.669, 1.136],
    [-17.01, -13.534, 1.096],
    [-21.74, -11.996, 0.951],
    [-26.47, 0.341, 1.213],
    [-13.83, 11.483, 1.366],
    [18.88, -3.497, 1.144],
    [23.43, -3.71, 1.643],
    [29.66, -1.778, 1.268],
    [32.262, 0.136, 1.012],
    [21.687, 2.123, 1.742],
    [17.31, 0.715, 0.747],
  ]) {
    roseta(o, x, cota(x, z) - 0.201, z, r);
    flores(o, x + 0.295, cota(x + 0.295, z + 0.593) - 0.294, z + 0.593, r * 0.591);
  }
  for (const [x, z, h] of [
    [-23.105, 1.771, 6.254],
    [-20.09, 0.973, 4.889],
    [-17.241, 7.23, 6.936],
    [16.971, 3.46, 6.483],
    [22.967, 1.323, 4.467],
    [33.216, 3.189, 3.852],
    [8.469, 12.875, 5.492],
    [6.243, 14.007, 5.761],
  ]) {
    palmeraDelValle(t, x, cota(x, z) - 0.496, z, h);
  }
  for (let k = 0; k < 562; k++) {
    const x = -46 + 101 * azar(),
      z = -14 + 53 * azar(),
      d = borde(x, z).d;
    if (
      d < 1.103 ||
      hypot(x - 28, z - 10.647) < 6.71 ||
      (x > -12 && x < 14 && z < 5.912) ||
      (z < 0 && x > 22 && x < 34) ||
      (x > 28 && z >= 16 && z < 32) ||
      (x > 30 && Math.abs(acceso(x, z)) < 13.36)
    )
      continue;
    const y = cota(x, z),
      r = 0.384 + Math.min(2.091, d * 0.485) * azar();
    if (y < -4) continue;
    pieza(
      esfera,
      ['#97a744', '#4b7f46', '#678841', '#3b6433', '#868348', '#536d3c'][k % 6],
      x,
      y - r * 0.293,
      z,
      r,
      r * (0.771 + 0.362 * azar()),
      r * 0.823,
      0.124,
      x,
      0.139,
    );
  }
  for (const [x, z] of [
    [-19.463, 12.097],
    [-28.716, 6.182],
    [-9.132, 17.177],
    [3.282, 17.864],
    [0.667, 15.294],
  ]) {
    palmeraDelValle(t, x, cota(x, z) - 0.864, z, 4.483);
  }
  // Piedras visibles y asiento corrido bajo el talud.
  pieza(esfera, '#62524b', 28.474, BANCO + 0.766, -7.572, 0.714, 1.347, 1.377, 0, 0.111, 0.227);
  o.tocar(PENA.risco.nombre, '#b1a088', 28.32, BANCO + 0.485, -8.98, 1.462, 0.148, 0.636);
  for (const x of [27.928, 28.801]) o.bloque('#504341', x, BANCO + 0.215, -8.968, 0.213, 0.463, 0.531);
  // Líquenes en el pretil, con una orla irregular más clara.
  for (let j = 0; j < 16; j++) {
    const x = -24.884 + 0.994 * azar(),
      y = CURVA + 0.144 + 0.322 * azar();
    const naranja = j % 3 !== 0;
    const r = 0.031 + azar() * 0.047;
    for (let k = 0; k < 7; k++) {
      const px = x + r * cos(k * 2.39),
        py = y + 0.765 * r * sin(k * 2.39);
      pieza(esfera, naranja ? '#f7b041' : '#e8dbc4', px, py, -11.329, r * 0.76, r * 0.586, 0.018, 0, 0, k);
      pieza(esfera, naranja ? '#d97519' : '#bcbd9e', px, py, -11.321, r * 0.583, r * 0.431, 0.021, 0, 0, k);
    }
  }
  for (const [x, y, z, w, nombre] of [
    [15.157, CASA, -9.991, 2.212, PENA.roques.nombre],
    [-24.375, CURVA, -11.535, 2.958, PENA.revuelta.nombre],
    [-7.611, TERRAZA, -18.865, 2.54, PENA.puntas.nombre],
    [-10.742, TERRAZA, -18.865, 2.25, PENA.maceta.nombre],
  ] as const) {
    const altura = y + (nombre === PENA.revuelta.nombre ? 0.719 : 1.217);
    o.tocar(nombre, '#8e4c28', x, altura, z, w, 0.135, 0.205);
    const chapa = o.tocar(nombre, '#d4a557', x, altura + 0.104, z + 0.131, 0.837, 0.052, 0.319);
    chapa.rotation.x = 0.248;
    if (nombre === PENA.maceta.nombre) {
      for (const [u, v, r] of [
        [-0.204, -0.038, 0.106],
        [0.067, -0.051, 0.078],
        [0.172, 0.076, 0.057],
      ]) {
        t.pieza(esfera, '#147782', x + u, altura + 0.138 - v * 0.248, z + 0.131 + v, r * 2.7, 0.057, r * 1.52, 0.248);
      }
      continue;
    }
    for (let i = 0; i < 3; i++)
      o.bloque('#80502d', x, altura + 0.159 - 0.018 * i, z + 0.062 + i * 0.076, 0.585 - 0.063 * i, 0.017, 0.028);
  }
}
