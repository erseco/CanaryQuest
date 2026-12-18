import * as T from 'three';
import { GOLFO } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { ejeSendero, MIRADORES } from './sendero-plano';

type Altura = (x: number, z: number) => number;
const BASALTO = ['#463f43', '#5f5050', '#514850', '#49434a', '#3e3b41'];

/** Perfil exterior e intradós independientes. Queda una verdadera ventana
 * para ver el agua, abierta por los dos lados y fuera del terreno pisable. */
function arco(t: Taller) {
  const pos: number[] = [], color: number[] = [];
  function cara(a: number[], b: number[], c: number[], d: number[]) {
    pos.push(...a, ...b, ...c, ...c, ...d, ...a);
    for (let i = 0; i < 2; i++) {
      const { r, g, b } = new T.Color(BASALTO[Math.floor(t.azar() * BASALTO.length)]);
      for (let j = 0; j < 3; j++) color.push(r, g, b);
    }
  }
  let anterior: number[][] | undefined;
  for (const [x, base, alto] of [
    [-7.2, -2, 0.19], [-6.4, -2, 1.48], [-5.7, -2, 1.79], [-4.56, -2, 2.74],
    [-3.6, -1.6, 3.14], [-3.18, 0.64, 3.42], [-2.46, 1.71, 3.82],
    [-1.22, 2.1, 3.71], [-0.38, 2.42, 3.64], [0.44, 2.29, 3.29],
    [1.32, 2.33, 3.47], [2.28, 1.92, 3.46], [2.78, 1.21, 3.75],
    [3.58, 0.72, 3.76], [3.87, -2, 3.37], [5.31, -2, 2.97], [6.74, -2, 2.15], [7.6, -2, 1],
  ]) {
    const z = -0.5 + 0.035 * x * x;
    const corte = [[x, base, z + 1.1 + t.azar()], [x, alto, z + t.azar()],
      [x, alto + (t.azar() - 0.5) * 0.65, z - 1.4 - t.azar()],
      [x, base - t.azar() * 0.41, z - 1.94 - t.azar()]];
    if (anterior) {
      for (let j = 0; j < 4; j++) cara(anterior[j], corte[j], corte[(j + 1) % 4], anterior[(j + 1) % 4]);
    } else cara(corte[0], corte[1], corte[2], corte[3]);
    anterior = corte;
  }
  if (anterior) cara(anterior[3], anterior[2], anterior[1], anterior[0]);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const roca = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const vano = t.superficie(geo, roca, 35, 0, -11.31, 1, 1, 1, 1);
  geo.dispose();
  for (let i = 0; i < 53; i++) {
    const f = t.azar(), x = 40.7 + 4.1 * f + t.azar() * 2.2;
    const z = -10.87 + 6.24 * f + 0.58 * t.azar();
    t.pieza(t.formas.esfera, BASALTO[i % 5], x, -0.59, z, 0.85 + t.azar(),
      1.27 + t.azar() * (2.12 - 1.48 * f), 1.54, 0.4 * t.azar(), t.azar());
  }
  return vano;
}

function columnas(t: Taller) {
  const prisma = new T.CylinderGeometry(0.52, 0.54, 1, 6);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) {
    const x = -26.8 + (i + 0.5 * (j % 2)) * 0.876;
    const z = -5.3 - 0.771 * j + Math.cos(i * 0.4);
    const y = 0.39 + 0.57 * j + Math.sin(i * 1.1) * 0.45 + 0.51 * t.azar()
      - Math.max(0, Math.abs(x + 21.4) - 3.21) * 0.94;
    if (y < -0.12) continue;
    t.pieza(prisma, BASALTO[Math.floor(t.azar() * 5)], x, (y - 1.88) / 2, z, 1, y + 1.88, 1, 0.045, 0, 0.046);
    t.pieza(prisma, i % 2 ? '#877069' : '#746566', x - (y + 1.88) * 0.023, y,
      z + (y + 1.88) * 0.022, 0.94, 0.05, 0.94, 0.045, 0, 0.046);
  }
  prisma.dispose();
}

/** Fincas protegidas por muros de piedra seca y un afloramiento de lava
 * con signos de los minerales. El tamaño de los granos se exagera para leerlos. */
function finca(t: Taller, piedra: T.MeshStandardMaterial) {
  const { pieza, formas: { caja, esfera } } = t;
  const pared = t.superficie(caja, piedra, -26, 1.88, 5.79, 3.77, 1.87, 0.51, 2.83);
  for (let i = 0; i < 23; i++) {
    const x = -27.6 + 3.2 * t.azar();
    pieza(esfera, ['#5499e6', '#99c34d', '#dd8252', '#252532'][i % 4],
      x, 1.96 + 0.72 * t.azar(), 5.51, 0.057 + 0.076 * t.azar(), 0.092, 0.081, 0.32, t.azar());
  }
  for (let i = 0; i < 8; i++) {
    const x = -38.5 + 5.6 * (i % 4), z = 10.49 + 7.3 * Math.floor(i / 4), y = 2.06 + (i > 3 ? 0.6 : 0);
    const verde = i % 3 !== 2;
    pieza(caja, verde ? '#797c43' : '#985c48', x, y - 1.26, z, 5.59, 2.5, 7.3);
    pieza(caja, '#544846', x, y - 1.03, z - 3.66, 5.74, 2.94, 0.36);
    pieza(caja, '#60534f', x - 2.68, y - 0.9, z, 0.31, 2.86, 7.32);
    for (let j = 0; j < 9; j++) {
      pieza(esfera, BASALTO[j % 5], x - 2.43 + j * 0.61, y + 0.42, z - 3.68, 0.38, 0.16, 0.22);
    }
    for (let k = -2; k <= 2; k++) {
      pieza(caja, verde ? '#809049' : '#ad855a', x + k * 0.93, y, z, 0.57, 0.24, 6.42);
      if (verde) for (let j = -2; j <= 2; j++) {
        pieza(esfera, j % 2 ? '#63883d' : '#93a94f', x + k * 0.93, y + 0.12, z + j * 1.29,
          0.47, 0.24 + 0.46 * t.azar(), 0.73);
      }
    }
  }
  return pared;
}

function lavaderos(t: Taller, muro: T.MeshStandardMaterial) {
  const { pieza, formas: { caja, poste } } = t;
  const pilas = t.superficie(caja, muro, -61.65, 0.23, 3.16, 2.14, 1.25, 1.79, 3);
  const gris = '#ab9782';
  for (const x of [-62.65, -61.65, -60.65]) pieza(caja, gris, x, 0.97, 3.16, 0.14, 0.26, 1.76);
  for (const z of [2.35, 3.98]) pieza(caja, gris, -61.65, 0.97, z, 2.1, 0.23, 0.13);
  for (const x of [-62.14, -61.15]) {
    pieza(caja, '#518e85', x, 0.91, 3.22, 0.94, 0.09, 1.41);
    pieza(caja, '#b39e89', x, 1.014, 3.73, 0.84, 0.13, 0.5, -0.31);
    for (let j = 0; j < 5; j++) pieza(caja, '#8e7c6b', x, 1.04 + j * 0.027, 3.54 + 0.087 * j, 0.71, 0.04, 0.038);
  }
  const pozo = t.superficie(poste, muro, -61.64, 0.09, 1.19, 1.76, 2.47, 1.76, 2.86);
  pieza(poste, gris, -61.64, 1.32, 1.19, 1.79, 0.15, 1.79);
  pieza(poste, '#262834', -61.64, 1.405, 1.19, 1.28, 0.015, 1.28);
  for (const x of [-62.3, -60.98]) pieza(caja, '#6d4c37', x, 2.09, 1.2, 0.11, 1.45, 0.11);
  pieza(poste, '#926742', -61.64, 2.59, 1.2, 0.195, 1.78, 0.195, 0, 0, Math.PI / 2);
  pieza(poste, '#b9925c', -61.64, 1.95, 1.2, 0.034, 1.27, 0.034);
  for (let i = 0; i < 6; i++) pieza(poste, '#b38d58', -61.78 + i * 0.05, 2.59, 1.2, 0.24, 0.044, 0.24, 0, 0, Math.PI / 2);
  return [pilas, pozo];
}

export function costaDeLava(t: Taller, muro: T.MeshStandardMaterial, altura: Altura) {
  const { pieza, azar, formas: { esfera } } = t;
  const vano = arco(t);
  columnas(t);
  // Dientes de lava que avanzan más allá del pretil del mirador de El Río.
  for (let i = 0; i < 4; i++) {
    const x = 10.1 + i * 3.72;
    for (let j = 0; j < 10 - (i % 2) * 3; j++) {
      const r = 1.42 - 0.069 * j;
      pieza(esfera, BASALTO[j % 5], x + Math.sin(j * 0.45), -0.69, -5.09 - j * 1.14, r, r * 1.46, r * 1.3, 0, azar());
    }
  }
  for (let i = 0; i < 620; i++) {
    const x = -59 + 78 * azar(), z = ejeSendero(x).z + (i % 2 ? 1 : -1) * (2.75 + 7.24 * azar());
    if (x > -42 && x < -18 && z > 5.3 || x > 14 && z > 5) continue;
    if (MIRADORES.some(m => Math.abs(x - m.x) < 3.78 && z > m.borde - m.fondo - 1.3 && z < m.borde)) continue;
    const y = altura(x, z);
    if (y < -1.63) continue;
    const r = 0.29 + 0.74 * azar();
    pieza(esfera, BASALTO[i % 5], x, y - 0.22, z, r, r * 0.89, r, azar() * 0.68, azar() * 3.14);
    if (i % 3 || y < 0.21 || z < -1) continue;
    for (let k = 0; k < 4; k++) {
      pieza(esfera, i % 2 ? '#acaa6f' : '#9da355', x + 0.47 * Math.cos(k * 1.73), y + 0.19, z + 0.4 * Math.sin(k * 1.73),
        0.28 + 0.28 * azar(), 0.2 + 0.22 * azar(), 0.38, 0.17, azar());
    }
  }
  return [
    { nombre: GOLFO.miradores.arco.nombre, superficies: [vano] },
    { nombre: GOLFO.finca.nombre, superficies: [finca(t, muro)] },
    { nombre: GOLFO.lavaderos.nombre, superficies: lavaderos(t, muro) },
  ];
}
