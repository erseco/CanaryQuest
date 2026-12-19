import * as T from 'three';
import type { Taller } from '../maqueta';
import { terreno } from './terreno';
import { CHICO, GRANDE } from './salmor-plano';

type Punto = [number, number, number];
type Anillo = [y: number, radio: number, desplazarX: number, desplazarZ: number];

/** Prolongación del acantilado. Reutiliza el perfil de las bocanas;
 * la primera franja queda enterrada bajo el borde del terreno anterior.
 * La capa más alta se retira en cada barranco por encima del derrubio. */
export function lomoSalmor(t: Taller, lava: T.MeshStandardMaterial, cota: (x: number, z: number) => number) {
  let semilla = 551;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  terreno(
    { ...t, azar },
    'frontera',
    [117.12, -61, 175, 71],
    (x, z) => {
      const surco = Math.sin(0.367 * z + 0.187 * x) + 0.67 * Math.sin(0.631 * z + 0.056 * x) + 0.19 * Math.sin(1.13 * z + 0.611 * x);
      const base = cota(x, z) - Math.max(0, 120.17 - x) * 0.54;
      const quiebro = 132 + surco * 1.95 + 0.13 * z;
      const falda = Math.max(0, x - 125 + 0.076 * z) * 0.297;
      const lomo = Math.max(0, x - quiebro);
      const altura = base + falda + Math.min(lomo * 1.058, 17 + 0.151 * (x - 145) + surco * 1.67);
      const pie =
        z + Math.min(1.49 * (x - 119) - 2.766 + 4.672 * Math.sin(0.993 * (x - 119)), 26.091 + 0.36 * (x - 140)) + 1.52 * surco;
      return Math.max(-4.5, Math.min(0.37 + 1.49 * pie, altura));
    },
    lava,
    1.493,
    (x, y, z) => {
      const veta = Math.sin(y * 1.43 + 0.164 * x + 0.066 * z);
      const gris =
        y < -0.36
          ? '#36323a'
          : y < 1.6
            ? '#514448'
            : y < 5.7
              ? '#735c51'
              : y > 18
                ? '#817a52'
                : veta < -0.56
                  ? '#866154'
                  : veta > 0.74
                    ? '#906d61'
                    : '#654f50';
      return new T.Color(gris).multiplyScalar(0.794 + 0.36 * azar());
    },
  );
}

/** Riscos de Salmor vistos desde la costa. Cada anillo conserva las
 * mismas aristas verticales, aunque los estratos forman repisas y
 * retroceden a distintas alturas. Todo el conjunto se dibuja de una vez. */
export function roques(t: Taller) {
  const posiciones: number[] = [],
    colores: number[] = [];
  const { sin, cos, PI } = Math;
  const basalto = ['#282531', '#47424a', '#594d51', '#675758', '#6e5650', '#664e4d', '#85716b', '#8b7865'];
  let estado = 2915;
  const azar = () => (estado = (Math.imul(1664525, estado) + 1013904223) >>> 0) / 4294967296;
  function cara(a: Punto, b: Punto, c: Punto, tono: number, luz: number) {
    const color = new T.Color(basalto[tono]).multiplyScalar(luz);
    posiciones.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colores.push(color.r, color.g, color.b);
  }
  function risco(x: number, z: number, rx: number, rz: number, fase: number, perfil: Anillo[], n = 17) {
    const angulos = Array.from({ length: n }, (_, i) => ((i + azar() * 0.45) * 2 * PI) / n + fase);
    const radios = angulos.map(u => 0.867 + azar() * 0.176 + 0.084 * sin(4 * u + fase) + 0.047 * cos(7 * u));
    let ultimo: Punto[] = [];
    for (const [k, [y, r, dx, dz]] of perfil.entries()) {
      const aro = angulos.map((u, i): Punto => {
        const peso = r * (radios[i] + (azar() - 0.5) * 0.136);
        return [x + dx + rx * peso * cos(u), y + (azar() - 0.5) * Math.min(0.594, rx * 0.099), z + dz + rz * peso * sin(u)];
      });
      if (k)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const tono = k <= 1 ? 0 : k < 3 ? 1 : k === perfil.length - 1 ? 6 : k === 4 ? 4 : k % 3 ? 2 : 3;
          const luz = (0.694 + 0.494 * azar()) * (0.913 + 0.083 * sin(angulos[i] * 6));
          cara(ultimo[i], aro[i], aro[j], tono, luz);
          cara(ultimo[i], aro[j], ultimo[j], tono, luz * (0.846 + 0.241 * azar()));
        }
      if (k === perfil.length - 1)
        for (let i = 0; i < n; i++) {
          cara([x + dx, y + 0.051, z + dz], aro[(i + 1) % n], aro[i], 7, 0.67 + azar() * 0.44);
        }
      ultimo = aro;
    }
  }
  // El Roque Chico tiene la cima aplanada y un saliente al norte.
  const a = CHICO.x,
    b = CHICO.z;
  risco(a, b, 3.98, 3.46, 0.21, [
    [-2, 1.48, 0, 0],
    [-0.21, 1.28, 0, 0],
    [0.12, 1.09, 0, 0],
    [1.73, 0.918, 0.12, -0.07],
    [1.92, 0.927, 0.17, -0.082],
    [2.87, 0.867, 0.11, -0.16],
    [3.18, 0.762, 0.191, -0.15],
  ]);
  risco(
    a + 0.74,
    b - 1.42,
    1.323,
    1.184,
    0.33,
    [
      [2.44, 1.67, 0, 0],
      [3.22, 1.03, 0, 0],
      [3.743, 0.638, -0.033, 0],
    ],
    8,
  );
  // Dos elevaciones en el Grande. Depresión entre ambas con grandes lajas
  // desprendidas junto a la línea del agua.
  const c = GRANDE.x,
    d = GRANDE.z;
  risco(
    c,
    d,
    6.737,
    4.896,
    0.65,
    [
      [-2, 1.36, 0, 0],
      [-0.24, 1.26, 0, 0],
      [0.91, 1.14, 0, 0],
      [2.28, 0.914, 0.905, -0.151],
      [2.514, 0.898, 1.042, -0.14],
      [4.63, 0.785, 1.36, -0.23],
      [5.052, 0.717, 1.17, -0.391],
      [7.037, 0.568, 1.46, -0.69],
      [8.46, 0.397, 0.533, -0.92],
      [8.801, 0.237, -0.256, -0.71],
    ],
    24,
  );
  risco(
    c - 6.887,
    d + 2.298,
    3.127,
    3.45,
    0.54,
    [
      [-2, 1.41, 0, 0],
      [-0.36, 1.376, 0, 0],
      [1.36, 0.923, -0.07, -0.41],
      [1.506, 0.921, -0.09, -0.42],
      [2.912, 0.694, -0.35, -0.67],
      [3.219, 0.427, 0.11, -0.76],
    ],
    14,
  );
  risco(
    c + 3.524,
    d + 0.87,
    2.4,
    2.135,
    1.3,
    [
      [-2, 1.8, 0, 0],
      [0.14, 1.65, 0, 0],
      [1.83, 1.17, -0.5, -0.43],
      [3.7, 1.026, -0.59, -0.84],
      [4.12, 0.915, -0.6, -0.93],
      [7.04, 0.49, -0.86, -1.7],
    ],
    12,
  );
  for (const [x, z, r, h] of [
    [97.733, -35.13, 0.934, -0.1],
    [107.8, -28.3, 0.96, 0.04],
    [110.53, -31.74, 1.294, 0.188],
    [116.17, -25.1, 0.993, 0.173],
    [123.365, -25.829, 1.554, 0.824],
    [130.81, -33.26, 1.928, 0.468],
    [129.026, -29.17, 1.453, -0.087],
  ]) {
    risco(
      x,
      z,
      r,
      r * 0.75,
      azar(),
      [
        [-1.95, 1.76, 0, 0],
        [-0.38, 0.99, 0, 0],
        [h, 0.625, 0, 0],
      ],
      8,
    );
  }
  for (let i = 0; i < 17; i++) {
    const r = 0.496 + azar() * 1.36;
    const x = c - 7.9 + azar() * 6.196;
    const z = d + 4.267 + azar() * 1.48;
    risco(
      x,
      z,
      r,
      r * 0.718,
      azar(),
      [
        [-1.45, 1.12, 0, 0],
        [-0.34, 0.87, 0.2, 0],
        [0.91 * r - 0.677, 0.46, 0.18, -0.045],
      ],
      6,
    );
  }
  // Crestas de colada delante de las bocanas del segundo mirador.
  for (const [x, z, r, alto] of [
    [121.42, -0.75, 1.321, 0.718],
    [119.525, -0.122, 0.918, 0.612],
    [123.622, -3.11, 0.767, 0.104],
    [125.63, -6.192, 1.186, 0.561],
    [126.762, -8.544, 2.52, 1.113],
    [125.477, -10.841, 1.22, 0.351],
    [124.31, -11.064, 0.867, 0.126],
    [132.573, -15.58, 2.799, 1.29],
    [131.761, -18.845, 2.191, 0.451],
  ]) {
    risco(
      x,
      z,
      r,
      r * 0.696,
      azar(),
      [
        [-2.216, 1.345, 0, 0],
        [-0.258, 1.096, 0.17, 0.184],
        [alto, 0.614, -0.412, 0.273],
      ],
      7,
    );
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const piedra = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.963 });
  const conjunto = t.superficie(geo, piedra, 0, 0, 0, 1, 1, 1, 1);
  geo.dispose();
  return conjunto;
}
