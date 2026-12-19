import * as T from 'three';
import { columna, fila, type Reparto } from '../../sistemas/Reparto';
import { tallerDePiezas } from '../piezas';

export const xDe = (i: number) => columna(i) - 4;
export const zDe = (i: number) => fila(i) - 3;
const { sin, cos, PI } = Math;

/** El tablero es una versión de juguete de Betancuria. El puente de
 * cantería cruza hacia la tienda, el de madera une las dos huertas. */
export function plaza(j: Reparto) {
  const g = new T.Group();
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const teja = new T.CylinderGeometry(0.5, 0.5, 1, 7);
  const rama = new T.IcosahedronGeometry(0.5, 1);
  const nogal = '#663a30',
    cera = '#b86839',
    oro = '#fcd475',
    piedra = '#a77555',
    cal = '#fff2d6',
    verde = '#19695a';
  let seed = 301;
  const azar = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Junquillos de la bandeja y esquineras.
  p(nogal, 0, -0.469, 0, 9.592, 0.407, 7.53);
  p('#d1904a', 0, -0.32, 0, 9.639, 0.085, 7.567);
  for (const lado of [-1, 1]) {
    p(cera, 4.611 * lado, -0.086, 0, 0.207, 0.375, 7.294);
    p(oro, 4.619 * lado, 0.106, 0, 0.041, 0.016, 7.284);
    p(cera, 0, -0.086, 3.613 * lado, 9.208, 0.375, 0.207);
    p(oro, 0, 0.106, 3.616 * lado, 9.192, 0.016, 0.041);
    for (const s of [-1, 1]) {
      p(nogal, 4.58 * lado, 0.071, 3.58 * s, 0.284, 0.217, 0.289, disco);
      p(oro, 4.58 * lado, 0.179, 3.58 * s, 0.146, 0.041, 0.146, disco);
    }
    p('#99664e', 2.509 * lado, -0.153, 0, 4, 0.196, 7);
  }
  function casa(x: number, z: number, torre: boolean, alto: boolean) {
    const b = torre ? 0.95 : alto ? 0.67 : 0.465;
    const tejas = torre ? '#cef0de' : '#bd5431';
    p(cal, x, b / 2, z, 0.778, b, 0.679);
    p(piedra, x, 0.076, z, 0.819, 0.14, 0.709);
    for (const s of [-1, 1]) {
      p('#a26946', x + s * 0.345, b / 2, z + 0.339, 0.074, b, 0.049);
      p(verde, x + s * 0.232, 0.277, z + 0.346, 0.12, 0.166, 0.032);
      p('#c2965d', x + s * 0.232, 0.182, z + 0.365, 0.146, 0.034, 0.063);
      for (let i = 0; i < 2; i++) p(cal, x + s * 0.232, 0.234 + i * 0.076, z + 0.365, 0.108, 0.015, 0.013);
    }
    p(verde, x, 0.171, z + 0.352, 0.211, 0.342, 0.023);
    p('#582e2e', x, 0.175, z + 0.366, 0.023, 0.34, 0.02);
    p('#ffd059', x + 0.054, 0.169, z + 0.393, 0.038, 0.038, 0.04, bola);
    if (torre) {
      for (const lado of [-1, 1]) {
        p('#543839', x + lado * 0.174, 0.742, z + 0.343, 0.184, 0.259, 0.023);
        p('#543839', x + lado * 0.174, 0.872, z + 0.343, 0.183, 0.027, 0.183, disco, PI / 2);
        p('#d69448', x + lado * 0.174, 0.73, z + 0.382, 0.129, 0.149, 0.112, bola);
        p('#996039', x + lado * 0.349, 0.67, z + 0.344, 0.097, 0.561, 0.074);
      }
      p('#b8835a', x, b, z, 0.834, 0.092, 0.777);
      p(cal, x, b + 0.061, z, 0.748, 0.073, 0.669);
      p(tejas, x, b + 0.107, z, 0.594, 0.382, 0.588, rama);
      p(nogal, x, b + 0.343, z, 0.044, 0.309, 0.044);
      p(nogal, x, b + 0.413, z, 0.179, 0.046, 0.048);
    } else {
      for (const s of [-1, 1]) {
        p('#9a4835', x, b + 0.039, z + s * 0.196, 0.922, 0.064, 0.475, undefined, s * 0.355);
        for (let i = 0; i < 10; i++)
          p(
            i % 2 ? tejas : '#df7342',
            x - 0.397 + i * 0.088,
            b + 0.076,
            z + s * 0.198,
            0.088,
            0.44,
            0.088,
            teja,
            PI / 2 + s * 0.355,
          );
      }
      p('#ed9552', x, b + 0.157, z, 0.112, 0.942, 0.112, teja, 0, 0, PI / 2);
      p(cal, x + 0.227, b + 0.188, z - 0.178, 0.124, 0.234, 0.141);
      p(nogal, x + 0.227, b + 0.32, z - 0.178, 0.149, 0.041, 0.173);
    }
  }
  function huerta(x: number, z: number, i: number) {
    p('#af693f', x, 0.073, z, 0.844, 0.163, 0.842);
    p('#df9b5b', x, 0.168, z, 0.896, 0.096, 0.896);
    p('#845443', x, 0.212, z, 0.748, 0.044, 0.749);
    p('#416242', x, 0.244, z, 0.824, 0.244, 0.858, bola);
    for (let k = 0; k < 8; k++) {
      const a = (PI * k) / 4,
        dx = x + 0.293 * sin(a),
        dz = z + 0.277 * cos(a);
      p(k % 2 ? '#36774d' : '#80a842', dx, 0.332, dz, 0.364, 0.346, 0.379, bola, 0, a);
      if (k % 2) p(i % 2 ? '#eb3264' : '#ffb326', dx, 0.48, dz, 0.244, 0.174, 0.209, bola);
    }
    p('#84492c', x, 0.478, z, 0.125, 0.506, 0.122, teja);
    for (let k = 0; k < 10; k++) {
      const a = (k * PI) / 5;
      p(
        k % 2 ? '#46834a' : '#76a844',
        x + 0.175 * sin(a),
        0.73 + 0.034 * cos(a * 3),
        z + 0.175 * cos(a),
        0.211,
        0.114,
        0.564,
        bola,
        0.322,
        a,
      );
    }
    p('#adbd45', x, 0.817, z, 0.25, 0.24, 0.25, bola);
  }

  for (let i = 0; i < j.suelo.length; i++) {
    const x = xDe(i),
      z = zDe(i),
      s = j.suelo[i];
    if (x === 0) {
      p('#965441', x, -0.266, z, 1.008, 0.048, 1);
      for (let n = 0; n < 6; n++) {
        const w = 0.155 + azar() * 0.166;
        p(
          ['#ac6950', '#d98952', '#835142', '#b67d50'][n % 4],
          (azar() - 0.5) * 0.8,
          -0.211,
          z + (azar() - 0.5) * 0.76,
          w,
          0.099 + azar() * 0.112,
          w * 1.231,
          bola,
          0,
          azar() * PI,
        );
      }
      if (s === '~') {
        for (const lado of [-1, 1])
          for (let n = 0; n < 3; n++)
            p(n % 2 ? piedra : '#bf8f63', lado * 0.471, -0.126, z + (n - 1) * 0.321, 0.109, 0.281, 0.306);
        if (z % 2)
          for (let k = 0; k < 6; k++)
            p(k % 2 ? '#92a344' : '#597339', 0.313, -0.082, z - 0.112, 0.09, 0.439, 0.104, bola, k * 0.164, k);
      } else {
        const tablas = s === '-';
        p(tablas ? nogal : '#685653', 0, -0.091, z, 1.043, 0.121, 0.983);
        for (let n = 0; n < 6; n++)
          p(
            tablas ? (n % 2 ? '#cd8343' : '#d99b59') : n % 2 ? '#baa088' : '#e0c3a0',
            (n - 2.5) * 0.166,
            -0.032,
            z,
            0.155,
            0.069,
            0.992,
          );
        for (const lado of [-1, 1]) {
          if (tablas) {
            p(nogal, 0, 0.088, z + lado * 0.462, 1.006, 0.072, 0.062);
            for (const pos of [-0.424, 0, 0.424]) p(cera, pos, 0.066, z + lado * 0.464, 0.076, 0.209, 0.081);
          } else
            for (let k = 0; k < 4; k++)
              p(k % 2 ? '#d8ae80' : '#e2bf92', (k - 1.5) * 0.252, 0.056, z + lado * 0.449, 0.242, 0.13, 0.094);
        }
      }
      continue;
    }
    const losa = ['#e9b879', '#f7d49e', '#efc38c', '#ffd79e'][Math.floor(azar() * 4)];
    p(s === 'T' ? verde : s === '#' ? '#ad7653' : losa, x, -0.081, z, 0.978, 0.162, 0.976);
    if (s === '#') {
      if ((x < 0 && z <= -2) || z === -3 || (x === 4 && z === 3))
        casa(x, z, x < 0 && z === -3 && x < -2.9 && j.suelo[i - 1] !== '#', z === -3);
      else huerta(x, z, i);
    } else if (s === 'T') {
      for (const lado of [-1, 1]) {
        p(oro, x + 0.441 * lado, 0.012, z, 0.036, 0.022, 0.907);
        p(oro, x, 0.012, z + lado * 0.441, 0.907, 0.022, 0.036);
      }
      p(oro, x, 0.017, z, 0.333, 0.032, 0.333, disco);
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        p('#ffec87', x + 0.31 * sin(a), 0.018, z + 0.31 * cos(a), 0.112, 0.057, 0.207, bola, 0, a);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        p(
          k % 2 ? '#e4b580' : '#fcddae',
          x - 0.355 + 0.71 * azar(),
          0.001,
          z - 0.422 + 0.842 * azar(),
          0.088 + 0.087 * azar(),
          0.006,
          0.058,
          bola,
          0,
          azar() * PI,
        );
      }
    }
  }
  reunir(g);
  for (const geom of [teja, disco, rama]) geom.dispose();
  return g;
}
