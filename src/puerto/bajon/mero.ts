import type * as T from 'three';
import type { Animal } from '../../sistemas/Crestas';
import { grupo } from '../pena/madera';
import { formarPez, orientar } from './aletas';
const { cos, sin, PI } = Math;
const pardo = '#ad5533',
  lomo = '#8d3926',
  escama = '#fcce78',
  barbilla = '#ffd9a1',
  aleta = '#c05f33',
  borde = '#fbbb6f',
  pico = '#4a2224';
export function mero(g: T.Group) {
  const pez = grupo(g);
  const { p, detalle, carne, pico: espina, reunir, ojo, cerrar } = formarPez();
  // Cuerpo alto, opérculos, frente y labio superior.
  p(lomo, -0.174, 0.065, 0, 1.975, 1.024, 0.838, carne);
  p(pardo, -0.097, -0.037, 0, 1.963, 0.952, 0.824, carne);
  p('#f3a268', 0.058, -0.304, 0, 1.651, 0.501, 0.681, carne);
  p('#c66b40', 0.657, 0.043, 0, 1.126, 0.815, 0.817, carne, 0, 0, -0.196);
  p(barbilla, 0.532, -0.266, 0, 0.892, 0.408, 0.696, carne);
  p('#622824', 0.993, -0.183, 0, 0.647, 0.175, 0.633, carne, 0, 0, 0.153);
  p('#f7a262', 1.06, -0.035, 0, 0.433, 0.161, 0.613, carne, 0, 0, 0.076);
  p(pardo, -0.992, 0.025, 0, 0.562, 0.525, 0.354, carne);
  p(aleta, -0.661, 0.51, 0, 0.807, 0.548, 0.123, detalle, 0, 0, 0.016);
  for (let i = 0; i < 11; i++) {
    const x = 0.539 - i * 0.094;
    const y = 0.461 + 0.099 * cos((i - 6) * 0.282);
    espina(aleta, x, y, 0, 0.146, 0.299, 0.113, 0.461);
    espina(borde, x - 0.057, y + 0.108, 0, 0.054, 0.086, 0.041, 0.461);
  }
  for (let i = 0; i < 6; i++) espina(lomo, -0.494 - i * 0.089, 0.571 - 0.051 * i, 0, 0.035, 0.291, 0.067, 0.723);
  p(aleta, -0.685, -0.391, 0, 0.532, 0.282, 0.143, detalle, 0, 0, 0.157);
  const manchas = [
    [0.08, 0.167, 0.196],
    [-0.209, 0.233, 0.132],
    [-0.128, 0.093, 0.149],
    [-0.409, 0.119, 0.139],
    [-0.347, -0.137, 0.132],
    [-0.64, 0.148, 0.118],
    [-0.678, 0.209, 0.073],
    [-0.789, -0.046, 0.167],
    [-0.522, -0.036, 0.084],
    [0.143, -0.12, 0.09],
    [0.277, 0.305, 0.123],
    [0.231, 0.372, 0.059],
    [-0.189, 0.394, 0.153],
  ];
  for (const lado of [-1, 1]) {
    const z = lado * 0.34;
    p('#893421', 0.467, 0.002, z, 0.395, 0.713, 0.172, carne, 0, 0, -0.298);
    p('#d37439', 0.51, 0.018, z * 1.018, 0.385, 0.672, 0.191, carne, 0, 0, -0.256);
    p('#f3ab64', 0.54, -0.068, z * 1.205, 0.068, 0.328, 0.04, detalle, 0, 0, -0.376);
    ojo(0.893, 0.177, lado * 0.335, 0.245);
    p(pico, 1.128, 0.039, lado * 0.244, 0.052, 0.04, 0.05, detalle);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 2 * PI;
      p(
        i % 3 ? escama : borde,
        0.767 + 0.169 * sin(a),
        -0.023 + 0.089 * cos(a),
        lado * (0.381 + 0.027 * sin(a)),
        0.044 + 0.043 * (i % 2),
        0.052,
        0.08,
        detalle,
      );
    }
    for (const [x, y, d] of manchas) {
      const u = (x + 0.174) / 0.991,
        v = (y - 0.055) / 0.521;
      const zz = 0.415 * Math.sqrt(Math.max(0.02, 1 - u * u - v * v));
      p(escama, x, y, lado * zz, d, 0.71 * d, 0.095, detalle, 0.16, lado * x * 0.48, x * 3.14);
    }
  }
  reunir(pez, false);
  const boca = grupo(pez, 0.764, -0.267);
  p(barbilla, 0.285, 0.057, 0, 0.727, 0.214, 0.687, carne, 0, 0, 0.197);
  p('#ffae74', 0.565, 0.151, 0, 0.201, 0.147, 0.614, carne);
  reunir(boca, false);
  const cola = grupo(pez, -1.105, 0.036);
  // La caudal del mero es redondeada.
  p(borde, -0.384, 0, 0, 0.666, 0.867, 0.145, carne);
  p(lomo, -0.333, 0, 0, 0.707, 0.824, 0.174, carne);
  p(aleta, -0.169, 0, 0, 0.474, 0.549, 0.177, detalle);
  for (let k = -3; k <= 3; k++) p(pardo, -0.362, 0.088 * k, 0, 0.559, 0.034, 0.186, detalle, 0, 0, -k * 0.216);
  reunir(cola, false);
  const aletas = [-1, 1].map(s => {
    const ala = grupo(pez, 0.323, -0.069, s * 0.413);
    p(borde, -0.234, -0.113, 0, 0.629, 0.357, 0.101, detalle, 0, 0, 0.36);
    p(pardo, -0.194, -0.109, 0, 0.613, 0.322, 0.127, detalle, 0, 0, 0.324);
    for (let i = 0; i < 4; i++) p(aleta, -0.265, -0.053 - 0.05 * i, 0, 0.39, 0.021, 0.129, detalle, 0, 0, i * 0.197);
    reunir(ala, false);
    return ala;
  });
  cerrar();
  function mover(a: Animal, t: number) {
    orientar(pez, a, 1.064);
    cola.rotation.y = 0.466 * sin(t * 4.416);
    cola.rotation.z = 0.063 * cos(t * 3.875);
    boca.rotation.z = -0.064 - 0.134 * (1 + sin(2.94 * t));
    for (let i = 0; i < aletas.length; i++) {
      aletas[i].rotation.y = (2 * i - 1) * (0.484 + 0.393 * cos(3.018 * t));
      aletas[i].rotation.z = 0.19 * sin(3.018 * t);
    }
  }
  return { pez, mover };
}
