import * as T from 'three';
import { AMARRE, type Mercancia } from '../sistemas/Pescante';
import { tallerDePiezas } from './piezas';

/** Casco de madera con arrufo en ambos extremos. El origen es el piso
 * de la falúa, a media eslora. La proa apunta a +X. */
export function falua() {
  const bote = new T.Group();
  const { pieza, bola, cubo, reunir } = tallerDePiezas();
  const liston = '#a56236', marfil = '#fff0bd', azul = '#117e84';
  const cobre = '#d89844', rojo = '#c74a30';
  const bandas: [number, number, string][] = [
    [-0.83, 0.1, '#11394a'], [-0.54, 0.62, '#184b5a'], [-0.34, 0.84, azul],
    [-0.17, 0.97, marfil], [-0.04, 1, rojo], [0.07, 1.01, marfil],
    [0.18, 1.02, liston], [0.245, 1.04, '#edaf58'], [0.25, 0.917, '#995331'],
    [0.11, 0.91, '#85442c'], [-0.12, 0.88, '#6d4936'],
  ];
  const seccion = (i: number, j: number, lado: number) => {
    const f = i / 8 - 1, [alto, ancho] = bandas[j];
    const v = Math.max(0.01, 1 - Math.abs(f) ** 3);
    return [
      f * (2.34 + 0.28 * alto), alto + 0.29 * f ** 4,
      0.905 * lado * ancho * Math.sqrt(v) * (1 - 0.07 * f),
    ];
  };
  const vert: number[] = [], colores: number[] = [];
  for (let j = 0; j < bandas.length - 1; j++) for (const lado of [-1, 1]) for (let i = 0; i < 16; i++) {
    const a = seccion(i, j, lado), b = seccion(i + 1, j, lado);
    const c = seccion(i + 1, j + 1, lado), d = seccion(i, j + 1, lado);
    if (lado === 1) vert.push(...a, ...b, ...c, ...c, ...d, ...a);
    else vert.push(...a, ...d, ...c, ...c, ...b, ...a);
    const { r, g, b: blue } = new T.Color(bandas[j][2]);
    for (let k = 0; k < 6; k++) colores.push(r, g, blue);
  }
  const casco = new T.BufferGeometry();
  casco.setAttribute('position', new T.Float32BufferAttribute(vert, 3));
  casco.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  casco.computeVertexNormals();
  const obra = new T.Mesh(casco, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.77, side: T.DoubleSide }));
  obra.castShadow = obra.receiveShadow = true;
  bote.add(obra);
  for (let i = -10; i <= 10; i++) {
    const f = i / 11.6, ancho = 1.58 * Math.sqrt(1 - Math.abs(f) ** 3);
    pieza(i % 2 ? '#c9894f' : '#dfa258', i * 0.198, -0.049, 0, 0.191, 0.098, ancho);
  }
  for (const lado of [-1, 1]) {
    pieza(liston, lado * 2.3, 0.08, 0, 0.16, 1.05, 0.21, cubo, 0, 0, -lado * 0.24);
    pieza(cobre, lado * 2.42, 0.59, 0, 0.174, 0.098, 0.232);
    pieza(liston, lado * 1.91, 0.215, 0, 0.36, 0.1, 1.22);
    pieza('#744025', 0.24, 0.305, lado * 0.788, 3.28, 0.073, 0.069);
    pieza('#d48542', 1.66, 0.305, lado * 0.788, 0.81, 0.077, 0.19, bola);
    for (const x of [-0.68, 0.69]) {
      pieza(cobre, x, 0.19, lado * 0.872, 0.082, 0.31, 0.114);
      pieza('#402718', x, 0.332, lado * 0.872, 0.096, 0.05, 0.12);
    }
  }
  const aro = new T.TorusGeometry(0.22, 0.037, 6, 24);
  for (let i = 0; i < 3; i++)
    pieza('#f6cb82', 1.97, 0.307 + 0.042 * i, 0, 0.7, 1.14, 1, aro, Math.PI / 2);
  aro.dispose();
  reunir(bote, false);
  return bote;
}

/** Bulto y eslingas cuelgan de una anilla situada en el origen. */
export function mercancia(id: Mercancia) {
  const grupo = new T.Group(), piso = -AMARRE;
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const aro = new T.TorusGeometry(0.093, 0.027, 6, 16);
  const lazo = '#efd49a', madera = '#9b5b32', hierro = '#463b37';
  pieza('#603d2e', 0, piso + 0.043, 0, 0.94, 0.086, 0.8);
  for (const z of [-0.396, 0.396]) {
    for (let i = 0; i < (id === 'legumbres' ? 3 : 1); i++)
      pieza(i % 2 ? '#db9648' : '#bd7438', 0, piso + 0.13 + i * 0.11, z, 0.96, 0.099, 0.047);
    for (const x of [-0.421, 0.421]) {
      const h = id === 'legumbres' ? 0.41 : 0.19;
      pieza(madera, x, piso + h / 2, z, 0.084, h, 0.063);
      pieza(hierro, x, piso + h - 0.05, z * 1.09, 0.041, 0.035, 0.016);
    }
  }
  if (id === 'legumbres') {
    for (const x of [-0.21, 0.21]) {
      pieza('#d7a45e', x, piso + 0.37, 0, 0.55, 0.65, 0.88, bola);
      pieza('#fae3a8', x, piso + 0.64, 0, 0.23, 0.25, 0.26, bola);
      pieza('#80522f', x, piso + 0.618, 0, 0.21, 0.06, 0.229);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        pieza('#734226', x + 0.16 * Math.cos(a), piso + 0.585, 0.2 * Math.sin(a), 0.085, 0.082, 0.115, bola);
      }
    }
  } else if (id === 'tejas') {
    for (let j = 0; j < 5; j++) for (const lado of [-1, 1]) {
      const x = lado * 0.223, y = piso + 0.193 + j * 0.105;
      pieza(j % 2 ? '#c4502a' : '#df6535', x, y, 0, 0.425, 0.089, 0.762);
      for (let i = -1; i <= 1; i++) pieza('#fd9356', x + i * 0.153, y + 0.042, 0, 0.036, 0.048, 0.778);
    }
  } else {
    for (let j = 0; j < 3; j++) {
      const y = piso + 0.235 + j * 0.18;
      pieza('#ece0c8', 0, y, 0, 0.886, 0.166, 0.693);
      for (const x of [-0.173, 0.173]) pieza('#3e757d', x, y, 0, 0.093, 0.171, 0.71);
    }
  }
  for (const x of [-0.328, 0.328]) for (const z of [-0.41, 0.41]) {
    pieza(lazo, x, piso + 0.358, z, 0.039, 0.71, 0.047);
    pieza(lazo, x / 2, piso + 0.859, z / 2, 0.039, 0.61, 0.041, cubo, -Math.sign(z) * 0.72, 0,
      Math.sign(x) * 0.84);
  }
  pieza('#e7a54a', 0, 0, 0, 1, 1, 1, aro);
  aro.dispose();
  reunir(grupo);
  return grupo;
}
