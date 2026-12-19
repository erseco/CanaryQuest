import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { BANCOS, FILAS } from './carmen-plano';

export const cal = '#fdf2d9',
  vino = '#84442a',
  roble = '#bc6f36',
  miel = '#eeac5c',
  dorado = '#e9ae43',
  bronce = '#70441f';
const vineado = '#ae5d30',
  piedra = '#cfb295',
  arena = '#f3dcc3';
const { sin, cos, hypot, PI } = Math;
export type Punto3 = [number, number, number];

export function tallerCarmen() {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const elipse = new T.IcosahedronGeometry(0.5, 1);
  const aro = new T.TorusGeometry(0.469, 0.031, 7, 32),
    arco = new T.TorusGeometry(0.455, 0.045, 7, 24, PI);
  const vaso = new T.CylinderGeometry(0.42, 0.54, 1, 13);
  function palo(color: string, [x, y, z]: Punto3, [a, b, c]: Punto3, d: number, forma: T.BufferGeometry = poste) {
    const l = hypot(a - x, b - y, c - z);
    if (l < 1e-6) return;
    p(color, (x + a) / 2, (y + b) / 2, (z + c) / 2, d, l, d, forma, Math.asin((c - z) / l), 0, -Math.atan2(a - x, b - y));
  }
  function cerrar() {
    for (const g of [cubo, poste, elipse, aro, arco, vaso, bola]) g.dispose();
  }
  return { p, reunir, palo, cubo, poste, elipse, aro, arco, vaso, bola, cerrar };
}

export type TallerCarmen = ReturnType<typeof tallerCarmen>;

export function nave(o: TallerCarmen, sala: T.Group) {
  const { p, palo, reunir, poste, cubo, arco } = o;
  p('#74412b', 0, -0.254, -2.548, 9.669, 0.384, 12.254);
  p('#a9876a', 0, -0.044, -2.548, 9.66, 0.08, 12.254);
  // Terrazo, cenefa y dos peldaños de piedra hacia el presbiterio.
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 20; j++) {
      const x = (i - 7.5) * 0.597,
        z = (j - 9.5) * 0.609 - 2.548;
      const c = [arena, '#e7c7ae', '#efd3b2', '#ebcdb3', '#f4dac1'][(i * 3 + j * j + 7 * i * j) % 5];
      p(c, x, -0.036, z, 0.586, 0.072, 0.6);
      if (j >= 6 && i > 5 && i < 10) {
        for (let k = 0; k < 4; k++) {
          const a = i * 53 + j * 83 + k * 728;
          p(
            k % 2 ? '#cca988' : '#fff4d7',
            x + 0.217 * sin(a),
            0.002,
            z + 0.201 * cos(a * 3.13),
            0.04,
            0.002,
            0.023,
            cubo,
            0,
            a,
          );
        }
      }
    }
  for (const s of [-1, 1]) {
    for (const [a, d, c] of [
      [0.779, 0.068, '#427783'],
      [0.906, 0.051, '#984733'],
    ] as const)
      p(c, s * a, 0.007, -0.606, d, 0.009, 8.084);
    for (let k = 0; k < 19; k++) {
      const z = 3.155 - k * 0.423;
      p('#a55b40', s * 0.848, 0.008, z, 0.062, 0.007, 0.062, cubo, 0, PI / 4);
    }
    p(piedra, s * 2.816, 0.157, 3.271, 3.89, 0.311, 0.217);
    p(roble, s * 2.816, 0.329, 3.271, 3.922, 0.054, 0.244);
    p(vino, s * 0.941, 0.32, 3.244, 0.298, 0.641, 0.297);
  }
  p('#a46643', 0, 0.018, 2.833, 1.597, 0.036, 0.678);
  for (let i = 0; i < 12; i++) p(miel, (i - 5.5) * 0.125, 0.039, 2.833, 0.098, 0.012, 0.608);
  for (let i = 0; i < 2; i++) {
    const z = -4.832 - 0.37 * i;
    p(piedra, 0, 0.098 + 0.188 * i, (z - 8.43) * 0.5, 9.329, 0.188, z + 8.43);
    p('#fff4d1', 0, 0.194 + 0.188 * i, z, 9.341, 0.04, 0.203);
    p('#b57744', 0, 0.124 + 0.188 * i, z + 0.01, 9.316, 0.028, 0.05);
  }
  p(cal, 0, 2.823, -8.591, 9.629, 5.646, 0.345);
  for (let i = -16; i <= 16; i++) {
    const h = (16.64 - Math.abs(i)) * 0.123;
    p(cal, i * 0.29, 5.643 + h / 2, -8.588, 0.293, h, 0.358);
    if (i === -16 || i === 16) continue;
    p(i % 2 ? roble : vineado, i * 0.29, 5.598 + h, -8.025, 0.294, 0.206, 0.944);
  }
  p('#e6caaa', 0, 0.597, -8.401, 9.186, 0.437, 0.116);
  p(vino, 0, 0.86, -8.378, 9.233, 0.074, 0.154);
  for (const s of [-1, 1]) {
    const x = s * 4.667;
    for (let i = 0; i < 4; i++) {
      const cz = -7.014 + i * 2.9705;
      p(cal, x, 0.962, cz, 0.314, 1.924, 2.971);
    }
    p(piedra, x - s * 0.133, 0.196, -2.55, 0.162, 0.369, 11.893);
    p(roble, x - s * 0.147, 0.405, -2.55, 0.177, 0.056, 11.899);
    p(cal, x, 4.792, -2.558, 0.314, 1.514, 11.888);
    for (let k = 1; k < 4; k++) p(cal, x, 2.975, -8.428 + k * 2.945, 0.316, 2.145, 1.698);
    p(cal, x, 2.975, -8.093, 0.316, 2.145, 1.037);
    p(cal, x, 2.975, 2.946, 0.316, 2.145, 0.883);
    for (let k = 0; k < 4; k++) {
      const z = -6.951 + k * 2.945;
      const a = s * 4.469;
      p('#96d2db', x + s * 0.021, 2.952, z, 0.057, 2.057, 1.279);
      p('#dcf4ea', x - s * 0.015, 3.379, z, 0.067, 1.348, 1.274);
      for (let j = -6; j <= 6; j++) {
        const d = Math.abs(j) * 0.098;
        const h = 0.71 - Math.sqrt(0.668 ** 2 - d * d);
        p(cal, a + s * 0.112, 4.098 - h / 2, z + 0.098 * j, 0.221, h + 0.102, 0.102);
      }
      p('#f3fcdf', x - s * 0.065, 3.414, z, 0.054, 0.719, 1.136);
      p(vino, a, 3.397, z, 1.415, 1.474, 1.465, arco, 0, (-s * PI) / 2);
      for (const h of [-1, 1]) {
        p(miel, a, 3.376, z + h * 0.641, 0.167, 0.133, 0.163);
        p(roble, a, 2.639, z + h * 0.645, 0.114, 1.515, 0.107);
        palo(miel, [a, 3.362, z], [a, 3.799, z + 0.446 * h], 0.044);
      }
      p(roble, a, 3.38, z, 0.119, 0.081, 1.277);
      p(roble, a, 2.94, z, 0.094, 2.095, 0.055);
      p(arena, a, 1.896, z, 0.457, 0.129, 1.683);
      p(miel, a, 1.843, z, 0.479, 0.054, 1.709);
    }
    p(roble, x - s * 0.162, 5.419, -2.549, 0.348, 0.396, 11.897);
    p('#c29770', x - s * 0.015, 2.773, 3.386, 0.373, 5.558, 0.095);
    p(vino, x - 0.042 * s, 5.503, 3.399, 0.462, 0.171, 0.194);
    p(vino, x - 0.042 * s, 0.093, 3.394, 0.434, 0.187, 0.178);
    p(miel, x - s * 0.224, 5.177, -2.432, 0.263, 0.102, 11.995);
    palo(vino, [0, 7.598, -7.819], [s * 4.746, 5.458, -7.819], 0.289, cubo);
    palo(miel, [0, 7.457, -7.684], [s * 4.611, 5.395, -7.684], 0.062, cubo);
  }
  p(vino, 0, 5.447, -7.856, 9.319, 0.339, 0.349);
  p(miel, 0, 5.293, -7.822, 9.351, 0.068, 0.403);
  reunir(sala, false);

  for (const s of [-1, 1]) {
    const x = s * BANCOS.x;
    for (const z of FILAS) {
      const a = BANCOS.ancho;
      p('#b58964', x, 0.006, z, a + 0.138, 0.007, 0.747);
      p('#85503a', x, 0.473, z, a, 0.113, 0.493);
      for (const j of [-1, 0, 1]) p(j ? roble : vineado, x, 0.537, z + j * 0.154, a, 0.039, 0.142);
      p(vino, x, 0.738, z + 0.214, a, 0.387, 0.128, cubo, 0.154);
      p(roble, x, 0.76, z + 0.159, a, 0.202, 0.047, cubo, 0.154);
      p(miel, x, 0.94, z + 0.247, a + 0.086, 0.106, 0.157, cubo, 0.154);
      for (const lado of [-1, 1]) {
        const ladoX = x + lado * (a / 2 - 0.046);
        p(vino, ladoX, 0.428, z, 0.137, 0.802, 0.428);
        p(roble, ladoX, 0.779, z + 0.044, 0.159, 0.178, 0.492);
        p('#d78748', ladoX, 0.874, z + 0.05, 0.163, 0.087, 0.532);
        p(vino, ladoX, 0.084, z, 0.183, 0.143, 0.638);
        p(dorado, ladoX, 0.711, z + 0.282, 0.058, 0.063, 0.029, poste, PI / 2);
      }
      p('#693c29', x, 0.21, z + 0.052, a, 0.123, 0.114);
    }
  }
  reunir(sala);
}
