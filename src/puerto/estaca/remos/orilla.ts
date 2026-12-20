import type { Group } from 'three';
import { BAJAS } from '../../../sistemas/LanchaCaletera';
import { grupo, type TallerSalon } from '../../pena/madera';
import { cargador } from './tripulacion';
import { barquilla } from './bote';
import { aFlote } from './olas';

const { sin, cos, PI } = Math;
const piedras = ['#403438', '#5e4138', '#64473c', '#4d3e42', '#363440', '#574448'];
const tea = '#97512a',
  pino = '#e1a160',
  cal = '#fff6d6',
  azul = '#206075';
function bajos(o: TallerSalon, g: Group) {
  const { p, bola, unir, azar } = o;
  for (const [k, b] of BAJAS.entries()) {
    const r = b.r;
    p('#244352', b.x, -0.246, -b.s, 2.371 * r, 0.746, 2.303 * r, bola, 0.112, k * 0.479);
    p(piedras[k], b.x, 0.147, -b.s, 1.763 * r, 1.515 * r, 1.519 * r, bola, 0.36, k, 0.158);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.39,
        x = b.x + r * 0.647 * cos(a),
        z = -b.s + r * 0.644 * sin(a);
      const h = 0.314 + azar() * 0.874;
      p(piedras[i % 6], x, 0.117, z, 0.428 + 0.49 * azar(), h, 0.574, bola, 0.52 * azar(), a);
      p('#aa7761', x, h * 0.243 + 0.161, z, 0.354, 0.129, 0.52, bola, 0.373 * azar(), a, 0.192);
    }
    for (let i = 0; i < 5; i++) {
      const x = b.x + 0.141 * sin(i * 1.873),
        z = -b.s + 0.236 * cos(i * 2.141);
      p(i % 2 ? '#a79358' : '#d19759', x, 0.413, z, 0.522 * r, 0.443 * r, 0.343 * r, bola, 0.841, k, 0.076);
    }
  }
  unir(g);
}
function talud(o: TallerSalon, padre: Group, d: number) {
  const { p, bola, cubo, unir, azar } = o;
  const g = grupo(padre);
  for (let i = 0; i < 64; i++) {
    const s = i * 0.918 - 9.132,
      z = -s;
    const quiebro = sin(s * 0.406) + 0.273 * cos(s * 1.527);
    const borde = 8.195 + 0.825 * quiebro + Math.max(0, s - (d > 0 ? 16 : 27)) * 0.746;
    const h = 3.331 + 1.663 * sin(s * 0.221) + azar() * 3.778;
    const x = d * (borde + 1.744);
    p(piedras[i % 6], x, 0.207, z, 4.193, h, 3.124, bola, azar() * 0.267, i, 0.282 * d);
    p(
      i % 3 ? '#ac6238' : '#8c5136',
      x + 1.359 * d,
      h * 0.488,
      z,
      4.842,
      h * 0.925,
      4.218,
      bola,
      0.228,
      i * 0.349,
      0.44 * d,
    );
    p(
      i % 4 ? '#784a3c' : '#563638',
      x + 4.339 * d,
      1.146,
      z,
      6.351,
      h * 2.694,
      6.986,
      bola,
      0.384,
      i * 0.874,
      0.161 * d,
    );
    for (let j = 0; j < 4; j++) {
      const px = d * (borde - 0.273 + azar() * 0.535),
        pz = z + azar() * 1.311;
      p(
        piedras[(j + i) % 6],
        px,
        0.047,
        pz,
        0.711 + 0.812 * azar(),
        0.498 + azar(),
        0.763 + 0.558 * azar(),
        bola,
        azar(),
        j,
        0.58,
      );
      if (j === 0) p('#acddc7', px - 0.394 * d, 0.035, pz, 0.403, 0.081, 0.48, bola, 0.111, j);
    }
    for (let j = 0; j < 5; j++) {
      const a = j * 1.265;
      p(
        ['#aeb854', '#63823b', '#7b9033', '#9a9b39', '#736e2e'][j],
        x + 0.285 * cos(a),
        h * 0.488,
        z + 0.211 * sin(a),
        0.363,
        0.885 + azar() * 0.641,
        0.39,
        bola,
        0.594 * sin(a),
        i * 0.317,
        -0.413 * cos(a),
      );
    }
    if (i % 3 === 0) p('#cf864d', x + 3.315 * d, h * 0.567, z, 3.184, 0.312, 3.624, cubo, 0.044, 0.18, d * 0.208);
  }
  unir(g);
}
function espigon(o: TallerSalon, padre: Group) {
  const { p, cilindro, cubo, aro, unir, bola } = o;
  const g = grupo(padre);
  p('#534544', 0, -0.224, 7.165, 19.383, 1.219, 6.872);
  for (let i = 0; i < 24; i++)
    p(piedras[i % 6], -8.841 + 0.767 * i, 0.291, 3.893, 1.641, 0.919, 1.411, bola, i, i * 0.842);
  p('#745248', 0, 0.154, 3.995, 7.517, 0.775, 3.62);
  for (let i = 0; i < 22; i++) p(i % 3 ? '#867164' : '#9b795f', -3.562 + i * 0.338, 0.393, 2.108, 0.321, 0.569, 0.416);
  for (let i = 0; i < 14; i++) p(i % 3 ? tea : pino, 0, 0.673, 2.032 + 0.21 * i, 7.571, 0.145, 0.191);
  for (const d of [-1, 1]) {
    for (const x of [1.046, 3.546]) {
      p(tea, x * d, 0.394, 1.962, 0.228, 1.385, 0.234, cilindro);
      p('#e8bf7b', x * d, 1.092, 1.962, 0.236, 0.127, 0.234, cilindro);
      for (let i = 0; i < 3; i++) p('#d8a363', x * d, 0.827 + 0.051 * i, 1.962, 0.351, 0.322, 0.293, aro, PI / 2);
    }
    for (let i = 0; i < 5; i++) {
      const x = d * (2.283 + (i % 2) * 0.713),
        z = 2.484 + 0.563 * Math.floor(i / 2);
      p(pino, x, 1.064, z, 0.678, 0.672, 0.563);
      for (const y of [0.873, 1.122, 1.327]) p('#b66535', x, y, z, 0.712, 0.091, 0.581);
      for (const j of [-1, 1]) p(tea, x + 0.195 * j, 1.397, z, 0.093, 0.027, 0.577);
    }
    for (let i = 0; i < 4; i++) {
      const x = d * (1.297 + i * 2.311);
      p(i === 2 ? '#e1ba86' : cal, x, 1.712, 6.831, 2.172, 2.774, 2.973);
      for (const l of [-1, 1]) p('#ad4b31', x, 3.28, 6.833 + l * 0.724, 2.351, 0.161, 1.617, cubo, l * 0.312);
      p(azul, x - 0.388, 0.999, 5.324, 0.597, 1.796, 0.075);
      for (const y of [1.579, 2.384]) p(azul, x + 0.382, y, 5.317, 0.621, 0.513, 0.097);
    }
  }
  unir(g);
  return cargador(o, grupo(g, 0.79, 0.724, 2.532), 0, 0, PI, '#db6a42');
}
// Pailebote que asoma por la banda de estribor, más allá del segundo bote.
function vela(o: TallerSalon, padre: Group) {
  const b = barquilla(o, padre, '#cd4b32');
  const { p, unir, viga } = o;
  p(tea, 0, 1.594, -0.408, 0.083, 3.086, 0.082);
  viga(tea, [0, 3.019, -0.408], [0, 2.441, 1.613], 0.065);
  for (let i = 0; i < 15; i++) {
    const z = -0.327 + 0.126 * i,
      h = 2.168 - 0.034 * i;
    p(
      i % 3 ? cal : '#f3d9ac',
      0.181 * sin(i * 0.225),
      0.771 + h * 0.5,
      z,
      0.059,
      h,
      0.149,
      o.cubo,
      0.011,
      0.147 * cos(i * 0.225),
    );
  }
  unir(b);
  return b;
}
export function rocaYOrilla(o: TallerSalon, padre: Group) {
  const g = grupo(padre);
  bajos(o, g);
  talud(o, g, -1);
  talud(o, g, 1);
  const muelle = espigon(o, g),
    barco = vela(o, g);
  return (s: number, t: number) => {
    muelle(t, s < 5 ? 0.954 : 0);
    aFlote(
      barco,
      8.52 + 0.496 * sin(t * 0.211),
      35.078 + 0.883 * cos(t * 0.226),
      t,
      0.733,
      -1.152 + 0.09 * sin(t * 0.373),
    );
  };
}
