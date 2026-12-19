import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Puesto } from './mercado-plano';

type Banco = ReturnType<typeof tallerDePiezas>;
const { sin, cos, PI } = Math;
const lados = [-1, 1];
const tabla = '#98512a',
  nogal = '#663a27',
  pino = '#ce8948',
  orillo = '#ffe3a3',
  crudo = '#fcf1d4';
const tela = { huerta: '#228775', horno: '#c34c38', miel: '#476d9e' };

function sombra(b: Banco, id: Puesto) {
  const { pieza: p, cubo } = b;
  const paño = tela[id];
  for (const s of lados) {
    for (const z of [-0.743, 1.005]) {
      p(nogal, s * 1.964, 1.246, z, 0.083, 2.482, 0.093);
      p(tabla, s * 1.964, 0.135, z, 0.148, 0.258, 0.167);
      p(pino, s * 1.964, 2.245, z, 0.124, 0.196, 0.134);
      p(nogal, s * 1.716, 2.199, z, 0.078, 0.796, 0.081, cubo, 0, 0, -s * 0.797);
    }
    p(tabla, s * 1.964, 2.535, 0.114, 0.095, 0.113, 2.051, cubo, 0.154);
    p(nogal, 0, 2.548 - s * 0.145, 0.148 + s * 0.875, 4.114, 0.128, 0.112);
    p(nogal, s * 1.874, 0.429, 0.923, 0.108, 0.858, 0.137);
  }
  p(tabla, 0, 1.028, -0.799, 3.951, 2.086, 0.092);
  for (let i = 0; i < 15; i++) p(i % 3 ? tabla : '#ad693b', 0.258 * (i - 7), 1.045, -0.736, 0.247, 2.068, 0.048);
  p(nogal, 0, 0.342, -0.695, 3.933, 0.126, 0.089);
  p(nogal, 0, 1.469, -0.695, 3.934, 0.076, 0.073);
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.327;
    p(i % 2 ? crudo : paño, x, 2.603, 0.158, 0.329, 0.059, 2.295, cubo, 0.154);
  }
  p(orillo, 0, 2.787, -0.969, 4.268, 0.079, 0.084);
  p(paño, 0, 2.419, 1.287, 4.257, 0.118, 0.068);
  // Mantel, listones y bordado del faldón de cada mesa.
  p(nogal, 0, 0.633, 0.801, 3.769, 0.152, 0.777);
  p(orillo, 0, 0.737, 0.809, 4.004, 0.088, 0.884);
  p(paño, 0, 0.791, 0.812, 4.056, 0.042, 0.918);
  p(paño, 0, 0.496, 1.255, 4.046, 0.639, 0.049);
  for (const y of [0.231, 0.289, 0.714]) p(crudo, 0, y, 1.288, 4.041, 0.023, 0.024);
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.302;
    p(i % 2 ? orillo : crudo, x, 0.509, 1.296, 0.167, 0.167, 0.022, cubo, 0, 0, PI / 4);
    p(i % 2 ? paño : id === 'miel' ? '#eda82d' : '#f6aa32', x, 0.509, 1.313, 0.086, 0.086, 0.017, cubo, 0, 0, PI / 4);
  }
}

/** Las tres enseñas se reconocen desde el otro extremo de la Alameda. */
function enseña(b: Banco, id: Puesto) {
  const { pieza: p, cubo, bola } = b;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 18).rotateX(PI / 2);
  const h = 2.576;
  p(nogal, 0, h, 1.327, 0.885, 0.885, 0.097, disco);
  p(orillo, 0, h, 1.388, 0.823, 0.823, 0.076, disco);
  p(tela[id], 0, h, 1.429, 0.739, 0.739, 0.062, disco);
  for (const s of lados) p('#ffefc0', s * 0.306, h, 1.469, 0.043, 0.045, 0.036, bola);
  if (id === 'huerta') {
    p('#ff9f15', 0, h - 0.049, 1.49, 0.409, 0.391, 0.068, disco);
    p('#f9ef99', -0.058, h + 0.024, 1.539, 0.062, 0.124, 0.047, bola, 0, 0, -0.565);
    for (const a of lados) p('#bce752', a * 0.082, h + 0.177, 1.494, 0.222, 0.098, 0.067, bola, 0, 0, 0.499 * a);
  } else if (id === 'horno') {
    p('#f3b348', 0, h, 1.494, 0.585, 0.259, 0.087, disco, 0, 0, 0.483);
    for (const k of [-1, 0, 1]) p(crudo, k * 0.128, h + 0.014 + k * 0.066, 1.553, 0.041, 0.161, 0.032, cubo, 0, 0, -0.369);
  } else {
    for (const [x, y] of [
      [0, 0.106],
      [-0.111, -0.093],
      [0.111, -0.093],
    ]) {
      const hex = new T.CylinderGeometry(0.121, 0.121, 1, 6).rotateX(PI / 2);
      p('#ffc547', x, h + y, 1.491, 1, 1, 0.068, hex);
      p('#c66b16', x, h + y, 1.53, 0.614, 0.614, 0.044, hex);
      hex.dispose();
    }
  }
  disco.dispose();
}

function volante(b: Banco, id: Puesto) {
  const { pieza: p, bola } = b;
  const g = new T.Group();
  g.position.set(0, 2.424, 1.306);
  const curva = new T.CylinderGeometry(0.5, 0.5, 1, 10, 1, false, -PI / 2, PI).rotateX(PI / 2);
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.327;
    const c = i % 2 ? crudo : tela[id];
    p(c, x, -0.059, 0, 0.327, 0.126, 0.057);
    p(c, x, -0.116, 0, 0.327, 0.226, 0.055, curva);
    p(i % 2 ? tela[id] : orillo, x, -0.156, 0.027, 0.059, 0.058, 0.022, bola);
  }
  b.reunir(g);
  curva.dispose();
  return g;
}

function cajon(b: Banco, x: number, w: number) {
  const { pieza: p, bola } = b;
  p('#7d472a', x, 0.846, 0.783, w, 0.074, 0.744);
  for (const s of lados) {
    for (const u of lados) {
      const extremo = x + s * (w / 2 - 0.055);
      p(pino, extremo, 0.942, 0.785 + u * 0.323, 0.079, 0.268, 0.078);
      p(tabla, extremo + s * 0.024, 0.964, 0.787, 0.068, 0.174, 0.67);
    }
    for (const y of [0.889, 0.997]) {
      p(pino, x, y, 0.783 + s * 0.351, w, 0.074, 0.046);
      for (const a of lados) p(nogal, x + (w / 2 - 0.048) * a, y, 1.162, 0.023, 0.026, 0.027, bola);
    }
  }
}

function naranja(b: Banco, x: number, y: number, z: number, r: number, conHoja: boolean, g: T.BufferGeometry) {
  const { pieza: p, bola } = b;
  p(conHoja ? '#ff8b1a' : '#ef711d', x, y, z, 2 * r, 1.892 * r, 2 * r, g);
  if (!conHoja) return;
  p('#71461c', x, y + r * 0.926, z, 0.166 * r, 0.399 * r, 0.156 * r);
  for (const i of lados)
    p(
      i === 1 ? '#98bf46' : '#408641',
      x + i * 0.365 * r,
      y + 1.092 * r,
      z,
      0.917 * r,
      0.245 * r,
      0.553 * r,
      bola,
      0.528,
      i * 0.57,
      i * 0.449,
    );
}

function huerta(b: Banco) {
  const { pieza: p, bola } = b;
  const g = new T.IcosahedronGeometry(0.5, 1);
  cajon(b, -1.082, 1.453);
  cajon(b, 0.314, 1.194);
  cajon(b, 1.434, 0.932);
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 6; i++)
      naranja(b, -1.622 + i * 0.218, 1.031 + 0.015 * sin(i + 6 * j), 0.572 + j * 0.211, 0.118, (i + j) % 3 === 0, g);
    for (let i = 0; i < 5; i++) {
      const x = -0.094 + i * 0.203;
      const c = (i + j) % 3 ? '#d34428' : '#f55a2d';
      p(c, x, 0.987, 0.58 + j * 0.209, 0.241, 0.205, 0.226, bola);
      p('#58953a', x, 1.071, 0.582 + j * 0.209, 0.125, 0.075, 0.119, bola);
      p('#acc546', x + 0.019, 1.112, 0.582 + j * 0.209, 0.031, 0.072, 0.036);
    }
  }
  for (let i = 0; i < 4; i++)
    naranja(b, -1.435 + 0.247 * i, 1.174 + 0.014 * i, 0.812 + 0.099 * sin(i * 2), 0.128, i % 2 === 1, g);
  naranja(b, -1.076, 1.319, 0.883, 0.14, true, g);
  g.dispose();
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      p(
        i % 2 ? '#84b44e' : '#467f38',
        1.224 + 0.402 * (j % 2) + 0.113 * sin(a),
        1.099,
        0.631 + 0.313 * Math.floor(j / 2) + 0.113 * cos(a),
        0.183,
        0.391,
        0.126,
        bola,
        0.722,
        a,
      );
    }
  // Ristras de pimientos secándose sobre los listones del fondo.
  for (const s of lados) {
    for (let j = 0; j < 2; j++) {
      const x = s * (1.55 - j * 0.293);
      p(orillo, x, 1.797, -0.435, 0.024, 1.413, 0.027);
      for (let i = 0; i < 6; i++) {
        const lado = i % 2 ? 1 : -1;
        p(
          i % 2 ? '#c73a24' : '#e1602f',
          x + lado * 0.058,
          2.085 - i * 0.17 - 0.078 * j,
          -0.462,
          0.146,
          0.305,
          0.149,
          bola,
          -0.35,
          0,
          lado * 0.517,
        );
      }
    }
  }
}

function horno(b: Banco, redondo: T.BufferGeometry) {
  const { pieza: p, cubo, bola } = b;
  const pan = (x: number, y: number, z: number, giro: number) => {
    p('#c97b34', x, y, z, 0.717, 0.309, 0.349, redondo, 0, giro);
    for (const a of [-1, 0, 1]) {
      p(
        '#ffe4a0',
        x + a * 0.162 * cos(giro),
        y + 0.136 - 0.022 * Math.abs(a),
        z - a * 0.162 * sin(giro),
        0.043,
        0.035,
        0.178,
        bola,
        0,
        giro - 0.359,
        a * -0.314,
      );
    }
  };
  cajon(b, -1.118, 1.428);
  for (let i = 0; i < 4; i++) pan(-1.594 + i * 0.304, 1.052 + 0.021 * (i % 2), 0.787, 1.375);
  for (let i = 0; i < 3; i++) pan(-1.431 + i * 0.311, 1.249, 0.761, 1.316);
  pan(-0.078, 0.966, 0.808, 0.7);
  // Las dos mitades comparten una tabla de madera con mango.
  p(pino, 1.074, 0.859, 0.847, 1.202, 0.078, 0.658);
  p(tabla, 1.763, 0.859, 0.841, 0.231, 0.054, 0.107);
  p('#8e412a', 1.852, 0.878, 0.841, 0.04, 0.013, 0.043, bola);
  for (const s of lados) {
    const z = 0.842 + s * 0.16;
    p('#a9552a', 1.074, 0.954, z, 0.944, 0.161, 0.371, redondo);
    p('#ffe5a0', 1.074, 0.982, z, 0.915, 0.117, 0.343, redondo);
    p(s === 1 ? '#bd391d' : '#deb37d', 1.074, 1.018, z, 0.868, 0.085, 0.275, redondo);
    for (let j = 0; j < 16; j++) {
      const u = j * 0.565;
      p(
        s === 1 ? '#ff8b38' : '#ffce94',
        0.77 + j * 0.041,
        1.053 - (0.009 * Math.abs(8 - j)) / 8,
        z + 0.074 * sin(u),
        0.062,
        0.018,
        0.036,
        bola,
      );
    }
  }
  for (const s of lados) {
    p(tabla, s * 1.268, 1.997, -0.181, 0.989, 0.073, 0.098);
    for (let j = -1; j <= 1; j++) {
      const x = s * 1.268 + 0.287 * j;
      p(orillo, x, 1.64, -0.171, 0.021, 0.731, 0.024);
      for (let i = 0; i < 3; i++) {
        const y = 1.838 - 0.269 * i;
        p(s === 1 ? '#a53521' : '#c69767', x, y, -0.149, 0.194, 0.273, 0.186, redondo, 0, 0, i % 2 ? -0.106 : 0.071);
        p('#fff4ce', x, y - 0.134, -0.143, 0.053, 0.041, 0.045, cubo, 0, 0, 0.371);
      }
    }
  }
}

function miel(b: Banco, lata: T.BufferGeometry) {
  const { pieza: p, bola } = b;
  const trapo = '#fff3c9';
  const tarro = (x: number, y: number, z: number, i: number) => {
    p(i % 2 ? '#ba5717' : '#dd8420', x, y + 0.158, z, 0.279, 0.307, 0.279, lata);
    p('#f3bc47', x, y + 0.294, z, 0.244, 0.065, 0.244, lata);
    p(trapo, x, y + 0.157, z, 0.286, 0.103, 0.285, lata);
    p(i % 2 ? '#9c301c' : '#d56812', x, y + 0.158, z + 0.143, 0.095, 0.086, 0.016, bola);
    p('#734323', x, y + 0.348, z, 0.262, 0.074, 0.262, lata);
    p('#f8df99', x, y + 0.319, z, 0.295, 0.042, 0.298, lata);
    p('#ffe9ad', x - 0.086, y + 0.227, z + 0.115, 0.019, 0.106, 0.019);
  };
  p(pino, 0, 0.987, -0.553, 3.713, 0.098, 0.368);
  p(tabla, 0, 1.447, -0.521, 3.757, 0.091, 0.411);
  for (const s of lados)
    for (let i = 0; i < 4; i++) {
      tarro(s * (0.611 + 0.327 * i), 1.498, -0.507, i);
      tarro(s * (0.582 + 0.34 * i), 1.036, -0.517, i + 1);
    }
  for (let i = 0; i < 5; i++) {
    const x = 0.496 + 0.526 * (i % 3) + 0.254 * Math.floor(i / 3);
    const y = 0.833 + 0.253 * Math.floor(i / 3);
    p(i % 2 ? '#cb7d29' : '#de9d38', x, y + 0.124, 0.82, 0.545, 0.251, 0.545, lata);
    p('#ffdc80', x, y + 0.24, 0.82, 0.521, 0.048, 0.521, lata);
    for (const a of [0.026, 0.213]) p('#b87728', x, y + a, 0.82, 0.548, 0.019, 0.548, lata);
  }
  p('#a45929', -1.071, 0.844, 0.815, 1.408, 0.055, 0.709);
  // Cuña con corteza y ojos. La miel llega a la cara superior.
  const cuña = new T.CylinderGeometry(0.55, 0.55, 1, 16, 1, false, -0.513, 1.026);
  for (const [color, y, h] of [
    ['#d99435', 0.903, 0.045],
    ['#fff2b0', 0.997, 0.188],
    ['#ffe27b', 1.089, 0.032],
  ] as const) {
    p(color, -0.518, y, 0.791, 1.346, h, 1.067, cuña, 0, -PI / 2);
    for (const s of lados) p(color, -0.773, y, 0.791 + s * 0.182, 0.633, h, 0.016, b.cubo, 0, s * 0.619);
  }
  for (let i = 0; i < 4; i++)
    p('#dba54e', -0.764 - 0.077 * i, 0.952 + 0.081 * (i % 2), 0.802 + (0.246 + 0.077 * i) * 0.711, 0.037, 0.032, 0.034, bola);
  for (let i = 0; i < 11; i++) p('#ff9f19', -0.735 - 0.031 * i, 1.111, 0.805 + 0.086 * sin(i * 0.858), 0.092, 0.029, 0.052, bola);
  tarro(-1.526, 0.874, 0.816, 1);
  cuña.dispose();
}

/** Tablero, género y armazón forman una malla. El volante queda
 * suspendido de la varilla delantera y gira alrededor de ella. */
export function puestoDeDomingo(id: Puesto) {
  const b = tallerDePiezas();
  const g = new T.Group();
  sombra(b, id);
  enseña(b, id);
  switch (id) {
    case 'huerta':
      huerta(b);
      break;
    case 'horno': {
      const miga = new T.IcosahedronGeometry(0.5, 1);
      horno(b, miga);
      miga.dispose();
      break;
    }
    case 'miel': {
      const lata = new T.CylinderGeometry(0.5, 0.5, 1, 9);
      miel(b, lata);
      lata.dispose();
      break;
    }
  }
  b.reunir(g);
  const borde = volante(b, id);
  g.add(borde);
  b.bola.dispose();
  b.cubo.dispose();
  return { g, borde };
}
