import type { Obras } from '../sitios/pinar-taller';
import type { Sitio } from '../maqueta';
import { ESTACA as t, PASEO_ESTACA as s } from '../../data/dialogos';
import { POSTE, RAMPA } from '../sitios/estaca-plano';
import { cinta, noray } from './muelles';
const { PI, cos, sin, atan2 } = Math;

export function pantalanes(o: Obras) {
  const {
    t: {
      formas: { poste, esfera, caja },
      azar,
      pieza,
    },
    bloque,
  } = o;
  function losa(x: number, z: number, a: number, b: number, y = 0) {
    bloque('#b8a797', (x + a) / 2, y - 1.024, (z + b) / 2, a - x, 2.035, b - z);
    bloque('#b1aaa0', (x + a) / 2, y - 0.059, (z + b) / 2, a - x, 0.117, b - z);
  }
  // Dársena occidental quebrada, con una rampa de varada frente a la playa.
  losa(-13.624, -9.41, -6.965, -5.015, -0.004);
  losa(-17.316, -6.121, -10.51, 4.197);
  losa(-20.481, 1.836, -15.218, 5.99, -0.007);
  losa(-19.742, 3.713, 8.589, 6.266, -0.003);
  bloque('#91877e', -5.556, -0.074, 5.097, 27.866, 0.137, 1.904);
  bloque('#e1d3b6', -6.257, -0.041, 3.863, 29.465, 0.095, 0.291);
  for (let i = 0; i < 34; i++) {
    const x = -19.397 + i * 0.826;
    bloque('#86705d', x, -0.036, 6.105, 0.802, 0.092, 0.273);
    for (let j = 0; j < 3; j++) {
      const r = 0.488 + azar() * 0.223;
      pieza(
        caja,
        ['#62585a', '#79695c', '#907b6c', '#544a47'][(i + j * 3) % 4],
        x,
        -0.528 + j * 0.155,
        7.463 - j * 0.312,
        r * 1.791,
        r * 1.721,
        r * 1.437,
        i * 1.91 + j,
        i + j,
        0.304 + j * 0.497,
      );
    }
    if (i % 5 === 1) noray(o, x, 3.652, 0, i === 31 ? '#9c4734' : '#254350');
  }
  for (const i of [-16.751, -12.685, -8.84, -4.108]) {
    for (let j = 0; j < 3; j++) bloque('#f8df99', i, 0.011, 4.47 + j * 0.387, 0.088, 0.017, 0.26);
  }
  // Dos vigas bajo la madera. Las tablas de entrada bajan lo mismo que la ruta.
  function pasarela(a: number, b: number, z: number, d: number, acceso: boolean) {
    const h = acceso ? -0.274 : -0.387;
    for (const e of [-1, 1]) {
      bloque('#654a40', (a + b) / 2, h - 0.167, z + 0.427 * d * e, b - a, 0.261, 0.146);
      for (let i = 0; i < 6; i++)
        pieza(poste, '#e1ece0', a + 0.972 + i * 2.176, h - 0.135, z + d * 0.57 * e, 0.216, 0.423, 0.216, 0.241, 0.287);
    }
    bloque('#654a40', (a + b) / 2, h - 0.132, z, b - a, 0.096, d - 0.066);
    for (let i = 0; i < 56; i++) {
      const w = (b - a) / 56,
        x = a + (i + 0.5) * w;
      bloque(
        ['#bd8e60', '#c89465', '#d4a972', '#ad764a'][Math.floor(azar() * 4)],
        x,
        h - 0.051,
        z,
        w - 0.009,
        0.102,
        d,
      );
      if (i % 9 === 1) bloque('#504637', x, h - 0.376, z, 0.192, 0.726, d + 0.138);
    }
    for (const x of [a + 0.24, b - 0.342])
      for (const e of [-1, 1]) {
        pieza(poste, '#456776', x, h - 0.257, z + e * d * 0.463, 0.168, 1.584, 0.168);
        pieza(poste, '#eee9d9', x, h + 0.486, z + e * d * 0.463, 0.202, 0.162, 0.213);
      }
  }
  pasarela(-7.712, 5.848, -2.766, 1.672, true);
  pasarela(-7.218, 6.057, -8.65, 1.05, false);
  const rampa = atan2(-0.274, 2.807);
  for (let i = 0; i < 14; i++) {
    const f = (i + 0.5) / 14;
    pieza(caja, '#cc9f69', -10.519 + 2.807 * f, -0.274 * f - 0.062, -2.766, 0.195, 0.122, 1.681, 0, 0, rampa);
  }
  for (const z of [-3.536, -1.993]) {
    o.barra('#ccdfd8', [-10.624, 0.656, z], [-7.625, 0.382, z], 0.074);
    for (const x of [-10.624, -7.625]) bloque('#678389', x, x < -10 ? 0.32 : 0.044, z, 0.073, 0.672, 0.073);
  }
  o.tocar(t.marina.nombre, '#35505a', POSTE.x, -0.318, POSTE.z, 0.391, 2.024, 0.391, poste);
  pieza(poste, '#edf0da', POSTE.x, POSTE.y - 0.064, POSTE.z, 0.427, 0.126, 0.427);
  // Sobre la rampa queda una barquilla apoyada en dos caballetes.
  const barco = t.seco.nombre;
  for (let i = 0; i < 2; i++) {
    const z = -0.655 + 1.021 * i;
    bloque('#985124', -11.784, 0.307, z, 1.525, 0.139, 0.169);
    for (const d of [-1, 1])
      pieza(caja, '#a26132', -11.784 + 0.562 * d, 0.201, z, 0.122, 0.463, 0.139, 0, 0, d * 0.241);
  }
  for (let i = 0; i < 21; i++) {
    const a = azar() * 6.28;
    pieza(
      caja,
      i % 2 ? '#c7934f' : '#e9c08f',
      -11.814 + 1.275 * cos(a),
      0.018,
      -0.044 + 1.573 * sin(a),
      0.092 + azar() * 0.188,
      0.032,
      0.064,
      0.03,
      i,
    );
  }
  o.tocar(barco, '#824426', -11.804, 0.29, 0.371, 1.478, 0.258, 0.348);
  o.rotulo(barco, s.varar, -11.717, 0.238, 0.574, 1.342, 0.358, '#fff3c2', '#814324');
  const l = 0.407;
  pieza(caja, '#847364', RAMPA.x + 1.319, -0.672, RAMPA.z, 3.267, 0.236, 2.324, 0, 0, -l);
  for (let j = 0; j < 14; j++) {
    const d = 0.074 + j * 0.208;
    pieza(
      caja,
      j < 6 ? '#655543' : j < 10 ? '#516041' : '#3e5a56',
      RAMPA.x + d,
      0.026 - d * Math.tan(l),
      RAMPA.z,
      0.088,
      0.052,
      2.176,
      0,
      0,
      -l,
    );
  }
  for (const z of [RAMPA.z - 1.19, RAMPA.z + 1.19])
    pieza(caja, '#c7af86', RAMPA.x + 1.364, -0.548, z, 3.237, 0.164, 0.153, 0, 0, -l);
  // Pescante al pie del muelle y caseta abierta para aparejos.
  const azul = '#32718a',
    mesa = '#db9849';
  bloque(azul, -9.912, 1.411, -5.341, 0.378, 2.982, 0.396);
  o.barra(azul, [-9.912, 1.7, -5.341], [-8.259, 3.468, -4.867], 0.119);
  o.barra('#dfa84f', [-10.238, 2.878, -5.432], [-7.741, 3.616, -4.739], 0.212);
  o.barra('#524944', [-7.741, 3.61, -4.739], [-7.741, 2.05, -4.739], 0.023);
  pieza(esfera, '#e98532', -7.741, 2.049, -4.739, 0.151, 0.239, 0.14);
  o.cal(-9.374, 1.186, -8.195, 3.383, 2.364, 1.832);
  bloque('#244354', -9.447, 1.031, -7.268, 2.219, 2.021, 0.067);
  for (let i = 0; i < 2; i++) {
    const d = i === 0 ? -1 : 1;
    bloque(azul, -9.449 + d * 1.316, 0.967, -7.194, 0.493, 1.953, 0.12);
    for (let j = 0; j < 7; j++) bloque('#83c6cb', -9.449 + d * 1.316, 0.117 + 0.277 * j, -7.122, 0.459, 0.037, 0.036);
  }
  for (let i = 0; i < 4; i++)
    pieza(esfera, i % 2 ? '#638975' : '#518c91', -9.835 + i * 0.342, 0.239, -7.192, 0.243, 0.254, 0.266, 0, i, 0.375);
  o.rotulo(barco, s.caseta, -9.387, 2.14, -7.147, 2.846, 0.497, '#fff6c1', azul);
  bloque(mesa, -9.357, 2.414, -8.017, 3.762, 0.13, 2.548);
  for (let j = 0; j < 6; j++) {
    const x = -9.676 + 0.296 * j;
    cinta(o, '#e9cf95', x, -6.887, x + 0.199, -7.361, 0.224, 0.036, 0.031);
  }
  const amarres: Sitio['amarres'] = [
    [0, -5.57, 0.246, 0.024],
    [1, -1.86, 0.577, -0.04],
    [0, 1.15, 0.282, -0.065],
    [2, 4.312, 0.078, PI * 0.485],
    [2, -4.846, -5.525, 0.214],
    [0, -1.632, -5.861, 0.037],
    [0, 2.168, -5.842, -0.016],
    [0, 4.833, -5.783, PI],
    [0, -4.393, -11.252, 0.007],
    [1, -1.06, -11.417, 0.014],
    [0, 5.352, -11.194, -0.022],
    [1, 10.614, -10.433, PI / 2],
    [0, 11.021, -7.166, PI / 2],
    [2, 11.364, -3.412, -0.178],
  ];
  return amarres;
}
