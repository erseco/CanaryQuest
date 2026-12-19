import * as T from 'three';
import { tallerDePiezas } from '../piezas';
const { PI, cos, sin } = Math;

/** El sol y la luna identifican las dos puntas aunque la fila dé la vuelta. */
export function tapete() {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const taza = new T.CylinderGeometry(0.514, 0.378, 1, 24);
  const aro = new T.TorusGeometry(0.5, 0.076, 7, 28);
  const mesa = new T.Group();
  const nogal = '#5b3128',
    cera = '#b76c3d',
    oro = '#ffcd68',
    paño = '#147063',
    lino = '#fff0c4';
  p(nogal, 0, -0.441, 0, 15.51, 0.797, 10.577);
  for (let i = 0; i < 18; i++) p(['#914930', '#a75335', '#975133'][i % 3], (i - 8.5) * 0.844, -0.119, 0, 0.837, 0.119, 10.48);
  p('#512d2b', 0, -0.079, 0, 11.754, 0.18, 9.615);
  p(paño, 0, -0.009, 0, 11.44, 0.121, 9.367);
  for (const l of [-1, 1]) {
    p(cera, 5.818 * l, 0.094, 0, 0.234, 0.326, 9.669);
    p(cera, 0, 0.094, 4.783 * l, 11.811, 0.326, 0.219);
    p('#dc9144', 5.816 * l, 0.259, 0, 0.055, 0.018, 9.621);
    p('#dc9144', 0, 0.259, 4.788 * l, 11.824, 0.017, 0.05);
    p('#b5b174', l * 5.511, 0.057, 0, 0.024, 0.016, 8.844);
    p('#b5b174', 0, 0.057, 4.411 * l, 11.021, 0.016, 0.026);
    for (const lado of [-1, 1]) {
      p(nogal, 5.765 * l, 0.162, 4.761 * lado, 0.476, 0.34, 0.463, disco);
      p(oro, 5.765 * l, 0.313, 4.761 * lado, 0.262, 0.064, 0.262, disco);
    }
    for (let i = -16; i <= 16; i++) p('#759e79', i * 0.299, 0.059, 2.526 * l, 0.186, 0.021, 0.036);
    for (const lado of [-1, 1]) p('#76bc8e', 5.129 * lado, 0.064, 2.526 * l, 0.164, 0.023, 0.163, undefined, 0, PI / 4);
  }
  p('#82432e', 0, 0.134, 4.393, 10.446, 0.223, 0.171);
  p('#eeb557', 0, 0.249, 4.392, 10.363, 0.022, 0.069);
  p('#8c583d', 0, 0.147, -4.195, 8.092, 0.235, 0.133);
  // Dos cortados y un terrón en el borde de la mesa.
  for (const l of [-1, 1]) {
    const x = 6.565 * l,
      z = l * 2.822;
    p('#ecd7ae', x, 0.029, z, 1.628, 0.145, 1.628, disco);
    p('#24726b', x, 0.116, z, 1.234, 0.09, 1.234, disco);
    p(lino, x, 0.147, z, 1.172, 0.092, 1.172, disco);
    p(lino, x, 0.538, z, 1.006, 0.732, 1.006, taza);
    p('#683121', x, 0.914, z, 0.919, 0.037, 0.919, disco);
    p('#d18448', x, 0.937, z, 0.823, 0.019, 0.823, disco);
    p('#f3d09d', x - 0.016, 0.943, z, 0.764, 0.013, 0.752, disco);
    for (let i = 0; i < 3; i++) p('#b86435', x + 0.033 * i, 0.951, z + (i - 1) * 0.172, 0.371, 0.024, 0.072, bola, 0, 0.33);
    p(lino, x + 0.516 * l, 0.543, z + 0.106, 0.492, 0.492, 0.49, aro, 0, -0.268 * l);
    p('#ebaa51', x - 0.528 * l, 0.158, z + 0.337, 0.343, 0.142, 0.252, undefined, 0, 0.451);
  }
  reunir(mesa);
  function marca(lado: -1 | 1) {
    const g = new T.Group();
    p(lado === -1 ? '#8f4028' : '#293556', 0, 0, 0, 0.813, 0.086, 0.813, disco);
    if (lado === -1) {
      p(oro, 0, 0.051, 0, 0.319, 0.051, 0.319, disco);
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        p('#ffdf74', 0.268 * sin(a), 0.063, 0.268 * cos(a), 0.096, 0.039, 0.159, bola, 0, a);
      }
    } else {
      p('#fff4ca', -0.015, 0.052, 0, 0.55, 0.062, 0.546, disco);
      p('#293556', 0.091, 0.089, -0.085, 0.467, 0.026, 0.467, disco);
      p(oro, 0.144, 0.123, -0.065, 0.117, 0.028, 0.117, undefined, 0, PI / 4);
    }
    reunir(g, false);
    return g;
  }
  const foco = new T.Group();
  p(oro, 0, 0, 0, 1.314, 0.062, 2.205);
  p('#cf7127', 0, 0.042, 0, 1.208, 0.024, 2.098);
  reunir(foco, false);
  const indicio = new T.Group();
  p(oro, 0, 0, 0, 0.243, 0.077, 0.243, disco);
  p('#fff4d8', 0, 0.037, 0, 0.137, 0.023, 0.137, disco);
  reunir(indicio, false);
  const marcaSol = marca(-1),
    marcaLuna = marca(1);
  for (const f of [disco, taza, aro]) f.dispose();
  return { mesa, marcaSol, marcaLuna, foco, indicio };
}
