import * as T from 'three';
import { AGUACATE, QUESO, SECTORES } from '../../sistemas/Arepas';
import { tallerDePiezas } from '../piezas';
import { ingredientes } from './masa';

const { PI, sin, cos } = Math;
const dorada = '#e99c2d',
  yema = '#ffcc44',
  teja = '#c65735',
  menta = '#2c9085',
  nogal = '#723e2a',
  mango = '#dc964c',
  hierro = '#374355',
  blanco = '#ffefc7',
  vino = '#833127',
  noche = '#232c3d';

export function tablaCocina() {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 48);
  const bol = new T.CylinderGeometry(0.565, 0.401, 1, 24);
  const aro = new T.TorusGeometry(0.5, 0.017, 7, 48);
  const elipse = new T.IcosahedronGeometry(0.5, 1);
  function grano(x: number, y: number, z: number, r: number, a: number) {
    p(dorada, x, y, z, r * 0.567, 0.369 * r, 0.843 * r, elipse, 0, a);
    p(yema, x, 0.066 * r + y, z, r * 0.483, 0.376 * r, 0.802 * r, elipse, 0, a);
    p('#fff1ad', x, 0.264 * r + y, z, r * 0.166, 0.075 * r, 0.516 * r, bola, 0, a);
  }
  const fondo = new T.Group();
  p(nogal, 0, -1.198, 0, 38, 0.636, 36);
  for (let i = -9; i <= 9; i++) {
    const k = i * 1.77;
    p(['#a95d39', '#b7683b', '#b36038'][(i + 9) % 3], 0, -0.927, k, 32, 0.136, 1.743);
    for (let j = 0; j < 7; j++)
      p(
        i % 2 ? '#9a4f34' : '#cb7242',
        7.119 * sin(i * 8.34 + j * 15.46),
        -0.857,
        k + 0.69 * sin(j * 6.817 + i),
        1.724 + 1.251 * sin(i + j),
        0.016,
        0.031,
        bola,
        0,
        0.03 * cos(j),
      );
  }
  // Paño grande de dos orillos con cuadros de hilo trenzado.
  for (let i = -6; i <= 6; i++)
    for (let j = -5; j <= 5; j++) {
      const impar = Math.abs(i % 2) + Math.abs(j % 2);
      p([menta, '#7fba98', blanco][impar], i * 0.862, -0.813, j * 0.862, 0.866, 0.06, 0.866);
    }
  for (let i = 0; i < 30; i++)
    for (const s of [-1, 1])
      p(blanco, (i - 14.5) * 0.371, -0.809, s * 4.841, 0.186 + 0.098 * sin(i), 0.051, 0.331 + 0.081 * cos(i * 4.119));
  // Dos mazorcas y sus hojas a la izquierda, tomates a la derecha.
  for (const s of [-1, 1]) {
    const x = -5.891 + 0.326 * s,
      z = -2.276 + 0.96 * s;
    for (let i = -1; i <= 1; i++)
      p(i ? '#6d963e' : '#8baa42', x + 0.371 * i, -0.583, z + 0.407, 0.692, 0.289, 2.348, bola, 0, s * 0.556 + i * 0.381);
    p('#cf7624', x, -0.331, z, 0.832, 0.848, 2.052, elipse, 0, s * 0.556);
    for (let i = -2; i <= 2; i++)
      for (let j = -3; j <= 3; j++) {
        const u = i * 0.143,
          v = j * 0.226;
        grano(
          x + u * cos(0.556) + v * sin(0.556) * s,
          -0.343 + 0.395 * Math.sqrt(1 - i * i * 0.116 - j * j * 0.049),
          z + v * cos(0.556) - u * sin(0.556) * s,
          0.275,
          s * 0.556,
        );
      }
    for (let i = 0; i < 5; i++) grano((-4.596 + 0.247 * i) * s, -0.711, -3.589 + 0.773 * sin(i * 2.519), 0.294, 0.743 * i);
  }
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.5 * i + 0.513,
      x = 5.478 + 0.702 * sin(a),
      z = -1.582 + 0.679 * cos(a);
    p(i % 2 ? '#dd4934' : '#df3320', x, -0.253, z, 1.366, 1.209, 1.342, elipse);
    for (let k = 0; k < 5; k++)
      p(
        '#538442',
        x + 0.133 * cos(1.256 * k),
        0.308,
        z + 0.133 * sin(1.256 * k),
        0.187,
        0.156,
        0.66,
        bola,
        0.116,
        PI / 2 - 1.256 * k,
      );
    p('#ff8858', x - 0.28, 0.19, z + 0.238, 0.161, 0.13, 0.317, elipse, 0.465, -0.277, 0.463);
  }
  reunir(fondo, true);

  const tabla = new T.Group();
  p(nogal, 0, -0.537, 0, 7.991, 0.334, 7.991, disco);
  p('#bc6f35', 0, -0.292, 0, 7.837, 0.524, 7.837, disco);
  p('#e6a558', 0, -0.109, 0, 7.723, 0.221, 7.723, disco);
  p(nogal, 0, 0.01, 0, 6.965, 6.965, 0.465, aro, PI / 2);
  p('#ffcd84', 0, 0.009, 0, 6.688, 6.688, 0.374, aro, PI / 2);
  for (let j = 0; j < 32; j++) {
    const a = (j * PI) / 16;
    p('#f5bc68', 3.689 * sin(a), 0.019, 3.689 * cos(a), 0.189, 0.044, 0.154, cubo, 0, a + PI / 4);
  }
  for (let i = 0; i < 95; i++) {
    const a = i * 2.3999,
      r = 1.647 + (1.626 * ((i * 523) % 59)) / 59;
    p(i % 2 ? '#fff5d2' : '#ffe0a2', r * sin(a), 0.024, r * cos(a), 0.093 + 0.044 * sin(i), 0.043, 0.094 + 0.046 * cos(i), bola);
  }
  reunir(tabla);
  const granos = Array.from({ length: SECTORES }, (_, i) => {
    const g = new T.Group();
    const a = (2 * PI * i) / SECTORES;
    p('#85472c', 0, 0.012, 0, 0.898, 0.051, 0.898, disco);
    p('#f6e1ab', 0, 0.044, 0, 0.786, 0.786, 0.329, aro, PI / 2);
    grano(0, 0.177, 0, 0.859, 0.172);
    reunir(g);
    g.position.set(2.57 * sin(a), 0.051, 2.57 * cos(a));
    g.rotation.y = a;
    tabla.add(g);
    return g;
  });

  const budare = new T.Group();
  p(noche, 0, -0.569, 0, 6.956, 0.401, 6.956, disco);
  p(teja, 0, -0.388, 0, 6.961, 0.129, 6.961, disco);
  for (let i = 0; i < 35; i++)
    p('#ffb242', 3.418 * sin((i * 2 * PI) / 35), -0.354, 3.418 * cos((i * 2 * PI) / 35), 0.267, 0.183, 0.263, bola);
  p(noche, 0, -0.214, 0, 7.163, 0.308, 7.163, disco);
  p(hierro, 0, -0.079, 0, 7.049, 0.157, 7.049, disco);
  p('#5e6872', 0, 0.033, 0, 6.928, 6.929, 0.277, aro, PI / 2);
  for (const s of [-1, 1]) {
    p(noche, 3.712 * s, -0.183, 0, 1.194, 1.617, 0.367, aro, PI / 2);
    p(vino, 4.259 * s, -0.147, 0, 0.37, 0.334, 1.439, cubo);
    p(teja, 4.259 * s, -0.046, 0, 0.387, 0.219, 1.395, cubo);
    for (const z of [-0.487, 0.487]) p(yema, 4.267 * s, 0.079, z, 0.102, 0.049, 0.103, disco);
  }
  for (let i = 0; i < 21; i++) {
    const z = (i - 10) * 0.306;
    p('#434d5b', 0, 0.003, z, 2 * Math.sqrt(10.261 - z * z), 0.005, 0.046);
  }
  reunir(budare);

  const plato = new T.Group();
  p('#216f7b', 0, -0.351, 0, 6.862, 0.637, 6.862, disco);
  p(blanco, 0, -0.163, 0, 7.26, 0.329, 7.26, disco);
  for (let j = 0; j < 2; j++) p(menta, 0, 0.015, 0, 6.907 - j * 1.154, 6.907 - j * 1.154, 0.329, aro, PI / 2);
  for (let i = 0; i < 28; i++) {
    const a = (i * PI) / 14;
    p(i % 2 ? menta : teja, 3.165 * sin(a), 0.021, 3.165 * cos(a), 0.312, 0.044, 0.312, cubo, 0, a + 0.7854);
  }
  reunir(plato);
  const cuencos = [QUESO, AGUACATE].map((id, i) => {
    const g = new T.Group(),
      c = i ? teja : menta;
    p(i ? vino : '#285c67', 0, -0.439, 0, 1.913, 0.711, 1.922, bol);
    p(c, 0, -0.082, 0, 2.093, 0.308, 2.096, bol);
    p(blanco, 0, 0.106, 0, 2.191, 2.191, 0.898, aro, PI / 2);
    p(i ? '#fead68' : '#80c7b1', 0, 0.077, 0, 1.983, 0.027, 1.981, disco);
    reunir(g);
    const lleno = ingredientes(id);
    lleno.scale.setScalar(0.629);
    lleno.position.y = 0.124;
    lleno.rotation.y = (i ? 1 : -1) * 0.434;
    g.add(lleno);
    g.position.set(i ? 3.381 : -3.381, 0, 2.813);
    return g;
  });
  const pala = new T.Group();
  p('#829599', 0, 0, -1.166, 1.619, 0.077, 1.746);
  p('#c3cdd0', 0, 0.008, -1.936, 1.636, 0.083, 0.212);
  for (let i = 0; i < 3; i++) p('#596f78', 0.32 * (i - 1), 0.044, -1.073, 0.117, 0.012, 0.989);
  p('#7b8686', 0, 0.126, 0.284, 0.566, 0.1, 1.395, cubo, -0.207);
  p(nogal, 0, 0.366, 1.716, 0.447, 0.24, 1.743, cubo, -0.162);
  for (const z of [1.052, 2.159]) p(dorada, 0, 0.497 + 0.164 * (z - 1.716), z, 0.115, 0.073, 0.117, disco);
  reunir(pala);
  const vapor = Array.from({ length: 3 }, () => {
    const g = new T.Group();
    for (let j = 0; j < 13; j++) {
      const a = j * 0.551,
        r = 0.082 + 0.086 * sin((PI * j) / 13);
      p('#fff4d8', 0.164 * sin(a), 0.068 * j, -0.076 * j, r, 0.297, r, elipse, -0.721, 0, -0.725 * cos(a));
    }
    reunir(g, false);
    return g;
  });
  const bandeja = new T.Group();
  p(nogal, 0, -0.602, 0, 8.981, 0.437, 7.223);
  p('#cb6c40', 0, -0.261, 0, 8.612, 0.239, 6.853);
  for (const s of [-1, 1]) {
    p(mango, s * 4.286, -0.183, 0, 0.213, 0.559, 7.18);
    p(mango, 0, -0.183, s * 3.411, 8.921, 0.559, 0.236);
  }
  for (const [x, z] of [
    [-1.939, -1.271],
    [1.936, -1.271],
    [0, 1.74],
  ]) {
    p(blanco, x, -0.047, z, 3.633, 0.203, 3.633, disco);
    p(menta, x, 0.066, z, 3.274, 3.274, 0.486, aro, PI / 2);
    for (const s of [-1, 1]) p(teja, x + 0.934 * s, 0.093, z - 0.876, 0.267, 0.06, 0.279, cubo, 0, 0.785);
  }
  reunir(bandeja);
  for (const g of [disco, bol, aro, elipse]) g.dispose();
  return { fondo, tabla, granos, budare, plato, cuencos, pala, vapor, bandeja };
}
