import * as T from 'three';
import { grupo, type TallerSalon } from '../../pena/madera';
import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import { remero } from './tripulacion';

const { sin, cos, PI } = Math;
const pino = '#d6934e',
  tea = '#8e4024',
  laton = '#f7b84a',
  marfil = '#fff0c8',
  azul = '#206d79';
const lineas = [
  [-1.742, 0.028, 0.689],
  [-1.536, 0.281, 0.522],
  [-1.18, 0.462, 0.442],
  [-0.642, 0.543, 0.389],
  [-0.209, 0.581, 0.366],
  [0.229, 0.564, 0.362],
  [0.579, 0.532, 0.372],
  [0.954, 0.456, 0.407],
  [1.226, 0.359, 0.458],
  [1.449, 0.223, 0.521],
  [1.554, 0.086, 0.546],
];
/** Quilla, cintón de dos colores y tablazón interior. Las cuadernas
 * se apoyan a ambos lados de la cala del casco. */
function casco(o: TallerSalon, g: T.Group, color: string) {
  const { p, viga, unir, cilindro } = o;
  const perfiles: number[][][] = [];
  for (const [z, x, y] of lineas) {
    perfiles.push([
      [x * 0.48, -0.212, z],
      [x * 0.86, 0.022, z],
      [x * 0.957, y - 0.179, z],
      [x, y - 0.134, z],
      [x, y - 0.051, z],
      [x + 0.012, y, z],
      [x - 0.048, y, z],
      [x - 0.059, y - 0.114, z],
      [x * 0.759, 0.104, z],
      [0, 0.089, z],
    ]);
  }
  const colores = ['#8c3126', marfil, laton, color, marfil, tea, pino, '#af602d', '#9d5929'];
  const vertices: number[] = [],
    tintes: number[] = [],
    triangulos: number[] = [];
  for (const lado of [-1, 1])
    for (let i = 0; i < colores.length; i++) {
      const c = new T.Color(colores[i]);
      for (const [j, fila] of perfiles.entries()) {
        for (const punto of [fila[i], fila[i + 1]]) {
          vertices.push(punto[0] * lado, punto[1], punto[2]);
          tintes.push(c.r, c.g, c.b);
        }
        const n = vertices.length / 3;
        if (j) triangulos.push(n - 4, n - 3, n - 2, n - 2, n - 3, n - 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  geo.setIndex(triangulos);
  geo.computeVertexNormals();
  g.add(new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true })));
  for (const [z, x, y] of lineas.slice(1, -1)) {
    for (const d of [-1, 1]) {
      viga('#7e4326', [d * x * 0.628, 0.101, z], [d * (x - 0.059), y - 0.012, z], 0.05, 0.057);
      p(laton, x * d, y - 0.089, z, 0.033, 0.031, 0.034, o.bola);
    }
  }
  for (const i of [-2, -1, 0, 1, 2])
    p(i % 2 ? pino : '#c57635', i * 0.123, 0.124, 0, 0.117, 0.037, 2.52 - i * i * 0.206);
  for (const [z, l] of [
    [-1.026, 0.918],
    [-0.227, 1.097],
    [0.781, 0.919],
    [1.163, 0.718],
  ]) {
    p(tea, 0, 0.306, z, l, 0.078, 0.199);
    p(pino, 0, 0.342, z, l + 0.021, 0.039, 0.193);
    for (const d of [-1, 1]) p('#a2623e', d * l * 0.396, 0.364, z, 0.044, 0.009, 0.044, cilindro);
  }
  p(tea, 0, 0.263, -1.7, 0.075, 0.85, 0.092, o.cubo, -0.156);
  p(color, 0, 0.198, 1.549, 0.188, 0.669, 0.052);
  for (const d of [-1, 1]) {
    p(tea, d * 0.559, 0.408, 0.162, 0.11, 0.176, 0.19);
    p(laton, d * 0.559, 0.501, 0.162, 0.089, 0.073, 0.116, cilindro);
  }
  for (let i = 0; i < 3; i++)
    p(i === 1 ? '#e1a95e' : '#ac7833', 0, 0.409 + 0.028 * i, 1.196, 0.407, 0.359, 0.299, o.aro, PI / 2);
  unir(g);
}
export function mercancia(o: TallerSalon, padre: T.Group, cual: number) {
  const { p, cilindro, taza, unir } = o;
  const f = grupo(padre);
  p('#8f4926', 0, 0.039, 0, 0.664, 0.076, 0.488);
  for (const d of [-1, 1]) {
    p(pino, 0.309 * d, 0.192, 0, 0.051, 0.324, 0.494);
    for (let j = 0; j < 3; j++) p(j === 2 ? laton : pino, 0, 0.097 + 0.102 * j, d * 0.221, 0.662, 0.077, 0.044);
    for (const a of [-1, 1]) p(tea, d * 0.244, 0.194, a * 0.249, 0.087, 0.344, 0.031);
  }
  if (cual === 0)
    for (const d of [-1, 1]) {
      p('#fdc85d', d * 0.136, 0.229, 0, 0.266, 0.337, 0.266, cilindro);
      for (let j = 0; j < 3; j++) p('#cf8e3b', d * 0.136, 0.346 - 0.113 * j, 0, 0.271, 0.019, 0.271, cilindro);
      p('#ffe4a1', d * 0.136, 0.401, 0, 0.223, 0.016, 0.224, cilindro);
    }
  else {
    p('#724130', 0, 0.22, 0, 0.531, 0.281, 0.366);
    for (let i = 0; i < 16; i++)
      p(
        i % 3 ? '#8a4c33' : '#b7633a',
        -0.186 + (i % 4) * 0.123,
        0.351 + 0.033 * sin(i),
        -0.122 + Math.floor(i / 4) * 0.082,
        0.139,
        0.124,
        0.121,
        taza,
      );
    p('#ffedbf', -0.154, 0.398, -0.035, 0.243, 0.027, 0.369, o.cubo, -0.163, 0, -0.091);
  }
  unir(f);
  return f;
}
export function barquilla(o: TallerSalon, padre: T.Group, color = azul) {
  const g = grupo(padre);
  casco(o, g, color);
  return g;
}
export function lancha(o: TallerSalon, padre: T.Group) {
  const g = barquilla(o, padre),
    hombre = remero(o, g);
  const { p, unir } = o;
  const gallardete = grupo(g, 0, 0.51, -1.589);
  p('#813a29', 0, 0.285, 0, 0.03, 0.877, 0.03);
  for (const d of [-1, 1])
    p(d < 0 ? '#ec5432' : '#ffb03d', 0, 0.54 + d * 0.048, 0.122, 0.034, 0.103, 0.261, o.cubo, 0, 0.129);
  unir(gallardete);
  return {
    g,
    hombre,
    mover(j: LanchaCaletera, t: number) {
      hombre.mover(j, t);
      gallardete.rotation.y = 0.097 + 0.269 * sin(t * 4.631) + 0.108 * cos(7.167 * t);
      gallardete.rotation.z = 0.063 * sin(t * 2.479);
    },
  };
}
