import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Taller } from '../maqueta';
import { PASEO, TERRAZA } from './maceta-plano';
import { baranda } from './puntagrande';

function arriate(t: Taller, x: number, y: number, z: number, radio: number) {
  const { pieza, formas: { esfera, poste } } = t;
  pieza(poste, '#a08c75', x, y + 0.125, z, radio * 1.65, 0.27, radio * 1.65);
  pieza(poste, '#53463e', x, y + 0.268, z, radio * 1.45, 0.035, radio * 1.45);
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4, r = radio * (i < 9 ? 0.67 : 0.32);
    const h = (i < 9 ? 0.38 : 0.65) * radio;
    pieza(esfera, ['#75924d', '#a8bb59', '#78884b', '#528552'][i % 4],
      x + r * Math.cos(a), y + 0.25 + 0.51 * h, z + r * Math.sin(a),
      r * 0.63, h, 0.13, 0, -a, i < 9 ? -1.02 : -0.49);
  }
}

/** La HI-561 llega por detrás de los aparcamientos. La caseta queda en el
 * lado interior de la calzada, separada de las mesas que se asoman al mar. */
function caseta(t: Taller, muro: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja, esfera } } = t;
  const y = PASEO;
  pieza(caja, '#59575a', -86.68, y - 0.71, 33.67, 4.65, 1.41, 24.27);
  for (const x of [-88.93, -84.43]) {
    pieza(caja, '#e1d4ae', x, y, 33.74, 0.071, 0.015, 24.47);
    pieza(caja, '#554b49', x + (x < -86 ? -0.31 : 0.31), y - 0.76, 33.56, 0.49, 1.93, 24.54);
  }
  for (let i = 0; i < 9; i++)
    pieza(caja, '#e7dfc9', -86.68, y + 0.002, 22.54 + 2.64 * i, 0.082, 0.016, 1.04);
  superficie(caja, muro, -75.08, y - 0.88, 24.97, 17.45, 1.75, 6.85, 3.36);
  pieza(caja, '#aa9e8d', -75.14, y, 24.96, 17.43, 0.1, 6.85);
  const x = -76, z = 25.72;
  pieza(caja, '#4b484c', x, y + 0.265, z, 7.46, 0.54, 4.27);
  pieza(caja, '#fffdf5', x, y + 1.47, z, 7.44, 1.97, 4.25);
  pieza(caja, '#b4c97b', x, y + 2.53, z, 7.81, 0.18, 4.61);
  pieza(caja, '#d6d1b3', x, y + 2.62, z, 7.37, 0.048, 4.19);
  for (const i of [-2.7, -1.19, 1.17]) {
    pieza(caja, '#544133', x + i, y + 1.41, z - 2.13, 1.06, 1.12, 0.12);
    pieza(caja, '#33404c', x + i, y + 1.41, z - 2.18, 0.88, 0.95, 0.06);
    for (const lado of [-1, 1]) {
      const u = x + i + lado * (i < -2 ? 0.24 : 0.76);
      pieza(caja, '#805539', u, y + 1.41, z - 2.22, 0.47, 1, 0.09);
      for (let j = 0; j < 8; j++)
        pieza(caja, '#ba8660', u, y + 1.045 + j * 0.1, z - 2.27, 0.378, 0.042, 0.05, 0.24);
    }
  }
  pieza(caja, '#493d37', x + 2.85, y + 1.07, z - 2.17, 1.33, 2.1, 0.16);
  pieza(esfera, '#c0a766', x + 2.54, y + 1, z - 2.27, 0.071, 0.068, 0.085);
  for (const [u, largo] of [[-77.32, 7.15], [-69.8, 3.42]]) {
    superficie(caja, muro, u, y + 0.29, 22.14, largo, 0.56, 0.41, 2.61);
    pieza(caja, '#ebe4cf', u, y + 0.61, 22.14, largo + 0.1, 0.11, 0.46);
    for (let j = 0; j < 27; j++) {
      const a = u + (j / 26 - 0.5) * largo, h = 0.64 + 0.29 * Math.sin(j * 3.3) + 0.14 * Math.cos(j);
      pieza(esfera, ['#9ea859', '#7f9647', '#b48f4f'][j % 3], a, y + 0.22, 22.7 + Math.cos(j) * 0.27,
        0.45, h, 0.61, 0, j * 1.87);
      if (j % 4 === 3) pieza(esfera, '#de6847', a, y + h, 22.69, 0.21, 0.19, 0.21);
    }
  }
  for (const u of [-82.64, -70.86, -67.62]) arriate(t, u, y, 24.5, 0.94);
}

export function terraza(t: Taller, muro: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja, poste, esfera } } = t;
  caseta(t, muro);
  // El repecho baja sin peldaños hacia el pozo. Los dos pasamanos
  // siguen la pendiente y terminan antes del rellano de las pilas.
  const largo = 5.85, salto = PASEO - 0.4;
  for (const z of [4.49, 7.59]) {
    const giro = -Math.atan2(salto, largo);
    pieza(caja, '#ccae87', -64.925, PASEO - salto / 2 - 0.037, z, Math.hypot(salto, largo), 0.12, 0.33, 0, 0, giro);
    for (let j = 0; j <= 4; j++) {
      const f = 0.029 + 0.2355 * j;
      pieza(poste, '#815334', -67.85 + f * largo, PASEO - salto * f + 0.31, z, 0.113, 1.13, 0.113);
    }
    for (const h of [0.38, 0.784])
      pieza(caja, '#ac764b', -64.925, PASEO - salto / 2 + h, z, Math.hypot(salto, largo) - 0.24, 0.09, 0.08, 0, 0, giro);
  }
  arriate(t, -82.5, PASEO, 11.358, 0.502);
  arriate(t, -77.64, PASEO, 11.358, 0.466);
  const y = TERRAZA;
  // Los muretes encuadran la rampa y dejan paso por el centro.
  for (const [z, d] of [[9.45, 2.32], [13.66, 2.25]]) {
    superficie(caja, muro, -67.07, (y - 0.32) / 2, z, 1.49, y + 0.32, d, 2.94);
    pieza(caja, '#a97d58', -67.07, y - 0.016, z, 1.37, 0.079, d - 0.11);
  }
  pieza(caja, '#564644', -67.09, 1.16, 11.57, 1.5, 2.76, 2.02);
  arriate(t, -67.12, y, 13.72, 0.65);
  // Pequeño arco de lava sobre el pedestal del paseo.
  pieza(caja, '#3f3940', -67.15, y + 0.113, 9.47, 1.06, 0.21, 1.62);
  for (let j = 0; j < 13; j++) {
    const a = Math.PI * j / 12;
    pieza(esfera, j % 3 ? '#37363e' : '#474045', -67.12 + Math.cos(a * 2) * 0.061,
      y + 0.16 + 0.91 * Math.sin(a) + 0.22 * Math.sin(a * 2), 9.47 + 0.56 * Math.cos(a),
      0.28, 0.19 + 0.1 * Math.cos(3 * a), 0.22, a, 0.3);
  }
  baranda(t, -67.66, 8.18, -62.01, 8.18, y);
  baranda(t, -61.99, 8.18, -61.99, 14.81, y);
  baranda(t, -61.99, 14.81, -67.76, 14.81, y);
  const madera = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  // Un solo blanco táctil con la geometría real del cañizo y las mesas.
  const piezas: T.BufferGeometry[] = [];
  function anadir(geo: T.BufferGeometry, tono: string) {
    const color = new T.Color(tono);
    const n = geo.attributes.position.count;
    const datos = new Float32Array(3 * n);
    for (let j = 0; j < n; j++) color.toArray(datos, 3 * j);
    geo.setAttribute('color', new T.BufferAttribute(datos, 3));
    piezas.push(geo);
  }
  for (const z of [9.58, 13.56]) {
    const x = -64.84, h = y + (z < 10 ? 2.31 : 2.55);
    for (const lado of [-1, 1]) {
      for (const i of [-1, 1]) {
        const alto = h - y;
        pieza(poste, '#90623a', x + 1.42 * i, y + alto * 0.5, z + 0.655 * lado,
          0.127, alto + 0.09, 0.127, -0.195 * lado);
      }
      pieza(caja, '#754634', x, h, z + 0.407 * lado, 3.43, 0.134, 0.154);
      pieza(caja, '#ad784d', x, y + 0.465, z + 0.655 * lado, 2.42, 0.084, 0.413);
      for (const i of [-1, 1]) pieza(caja, '#72503b', x + 0.83 * i, y + 0.228, z + 0.655 * lado, 0.12, 0.46, 0.32);
    }
    for (let j = 0; j < 23; j++) {
      const vara = poste.clone().scale(0.135, 2.52 + Math.sin(j * 23.4) * 0.09, 0.138);
      vara.rotateX(Math.PI / 2 + 0.033).translate(x + (j - 11) * 0.155, h + 0.106, z);
      anadir(vara, ['#d4ae71', '#b68a53', '#a97946'][j % 3]);
    }
    for (const dx of [-0.77, 0.77]) pieza(caja, '#5b4840', x + dx, y + 0.42, z, 0.14, 0.817, 0.73);
    anadir(caja.clone().scale(2.42, 0.11, 0.891).translate(x, y + 0.83, z), '#b57845');
    for (const i of [-1, 1]) {
      pieza(caja, '#158d88', x + 0.68 * i, y + 0.892, z, 0.47, 0.013, 0.83);
      pieza(poste, '#fff2ce', x + 0.68 * i, y + 0.919, z, 0.404, 0.048, 0.404);
      pieza(poste, '#e3b24d', x + 0.28 * i, y + 0.991, z + 0.14, 0.156, 0.216, 0.156);
    }
  }
  const lote = mergeGeometries(piezas);
  const conjunto = superficie(lote, madera, 0, 0, 0, 1, 1, 1, 1);
  lote.dispose();
  for (const pieza of piezas) pieza.dispose();
  return { mesas: [conjunto], madera };
}
