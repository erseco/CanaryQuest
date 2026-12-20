import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { perfilSenda } from '../sitios/barba-plano';
import { BARBA } from '../../data/dialogos';
const { sin, cos, abs, max } = Math;
const lava = ['#3c3841', '#554847', '#584c49', '#756255', '#686167', '#453f41'];
const ocre = ['#994b32', '#a36748', '#af6e48', '#8b5a40', '#ad7c57', '#d0a179'];

/** El borde marino de las coladas se interrumpe en los pequeños arenales.
 * Morro Negro cierra por el NE la playita del Barranco de los Conejos. */
export function malpais(o: Obras) {
  const {
    t: { pieza, azar },
  } = o;
  const volcan = new T.DodecahedronGeometry(1, 0);
  function piedras(x: number, z: number, r: number, h: number, y: number) {
    const f = 0.725 + 0.64 * azar();
    pieza(
      volcan,
      lava[Math.floor(azar() * lava.length)],
      x,
      y,
      z,
      r,
      h,
      r * f,
      0.48 * azar(),
      5 * azar(),
      0.468 * azar(),
    );
  }
  for (let x = -129; x < 57; x += 0.342 + azar() * 0.363) {
    if (abs(x + 99.083) < 3.765 || abs(x + 53.391) < 4.056 || abs(x + 76.641) < 2.78 || (x > -8.019 && x < 26.28))
      continue;
    const s = perfilSenda(x);
    const punta = max(0, 1 - abs(x + 46.31) * 0.39) * 2.19 + max(0, 1 - abs(x + 65.23) * 0.344) * 1.48;
    const b = x >= -18 ? 0 : x >= -30 ? -0.39 : s.z + s.ancho + 0.427;
    const r = 0.461 + azar() * 0.637;
    piedras(x, b + 1.314, r * 0.867, 0.796 + azar() * 0.684 + s.y * 0.51, -0.687 + s.y * 0.437);
    piedras(x + azar() * 0.361, b + 2.6 + punta + azar() * 0.68, r * 1.17, r * (0.627 + 0.51 * azar()), -0.912);
    if (x < -30 && s.y > 0.67) piedras(x, b + 0.789, 0.546, 1.26, s.y - 0.844);
    if (azar() < 0.48) piedras(x, b + 4.18 + punta + azar() * 2.91, r * 0.892, r * 0.65, -1.285);
  }
  for (let i = 0; i < 33; i++) {
    const k = i / 33,
      z = -2 + 9.89 * k,
      r = 0.878 + azar() * 0.94;
    piedras(
      -46.221 + azar() * 0.836 + 0.78 * sin(k * 7.289),
      z,
      r,
      (1.848 + 0.698 * azar()) * (1 - k * 0.47),
      0.224 - k * 0.916,
    );
  }
  o.tocar(BARBA.conejos.nombre, '#493f44', -46.427, 1.091, 1.137, 1.73, 2.52, 1.482, volcan);
  for (let i = 0; i < 44; i++) {
    const x = -65.98 + azar() * 4.25,
      z = -6.66 + azar() * 7.8;
    piedras(x, z, 0.58 + azar() * 1.08, 0.962 + azar() * 1.06, 0.228 - z * 0.153 - 1.736);
  }
  for (let i = 0; i < 88; i++) {
    const lado = i % 2 === 0;
    const x = lado ? -8.526 - azar() * 8.07 : 26.82 + azar() * 6.98;
    const z = 1.36 + azar() * 9.31;
    piedras(x, z, 0.32 + azar() * 0.83, 1.327 - 0.053 * z, -0.718 - 0.039 * z);
  }
  // Cantos de las orillas, incluidos los dos lados de la cala del pozo.
  for (const [x, z, n, signo] of [
    [-78.791, -1.23, 11, -1],
    [-74.261, -1.24, 11, 1],
    [-57.36, 0.1, 17, -1],
    [-49.21, 0.17, 14, 1],
    [-8.093, 1.054, 17, -1],
    [10.866, 0.648, 4, 1],
  ]) {
    for (let j = 0; j < n; j++) {
      const r = 0.206 + 0.418 * azar();
      piedras(x + signo * (0.273 + 0.38 * sin(j * 0.749)), z + j * 0.316, r, r * 0.726, -0.331 - 0.065 * j);
    }
  }
  for (let j = 0; j < 68; j++) {
    const x = -121 + 2.709 * j,
      zz = -43 - 3 * sin(x * 0.14),
      r = 6 + azar() * 4;
    pieza(
      volcan,
      ocre[j % 6],
      x,
      -0.741 + sin(x * 0.154),
      zz,
      r,
      4.27 + azar() * 5.13,
      r * 0.661,
      0.1,
      0.547,
      0.188 * cos(x),
    );
    if (j % 2 === 0)
      pieza(
        volcan,
        '#ab7564',
        x + 3.114,
        -1.962,
        zz - 8.69,
        r * 1.52,
        10 + 6 * cos(x * 0.094),
        r * 1.36,
        0.282,
        0.372,
        0.128 * sin(x),
      );
  }
  volcan.dispose();
}

/** Tabaibas bajas y macollas de hojas estrechas detrás del camino. */
export function ladera(o: Obras) {
  const {
    t: {
      pieza,
      azar,
      formas: { esfera, caja },
    },
  } = o;
  for (let i = 0; i < 186; i++) {
    const x = -123 + azar() * 90.396,
      s = perfilSenda(x);
    const z = s.z - s.ancho - 0.758 - azar() * 3.83;
    if (abs(x + 99.65) < 4.7 || abs(x + 69.36) < 2.173 || abs(x + 55.47) < 2.18) continue;
    const r = 0.161 + azar() * 0.427,
      y = s.y + 0.182 + 0.102 * (s.z - s.ancho - z);
    const verde = i % 3 ? '#79813e' : '#8c9746';
    pieza(esfera, verde, x, y, z, r, r * 0.75, r * 0.932);
    for (let j = 0; j < 3; j++) {
      const a = 2.094 * j + i * 1.634;
      pieza(
        esfera,
        j % 2 ? '#b8b559' : '#a2ad55',
        x + r * 0.62 * cos(a),
        y + r * 0.436,
        z + r * 0.61 * sin(a),
        0.586 * r,
        0.62 * r,
        0.606 * r,
      );
      if (i % 7 === 0)
        pieza(
          caja,
          '#f3bf52',
          x + r * 0.8 * cos(a),
          y + r * 0.982,
          z + r * 0.73 * sin(a),
          0.093,
          0.078,
          0.09,
          0.19,
          1.51,
        );
    }
  }
}
