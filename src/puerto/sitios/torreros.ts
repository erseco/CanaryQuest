import * as T from 'three';
import type { Taller } from '../maqueta';
import { TORRE } from './orchilla-plano';

const y = TORRE.y;
const gris = '#605b59', piedra = '#716965', forja = '#344349', junquillo = '#3a654d';
const { PI, cos, sin } = Math;

/** Huecos enmarcados en cantería con la clave en resalto. Se dibujan en
 * el plano de su fachada para conservar el detalle también en los testeros. */
function hueco(t: Taller, x: number, z: number, giro: number, tipo: 'puerta' | 'ventana' | 'postigo') {
  const { caja } = t.formas;
  const poner = (color: string, a: number, h: number, b: number, w: number, alto: number, d: number) => {
    t.pieza(caja, color, x + a * cos(giro) + b * sin(giro), y + h, z + b * cos(giro) - a * sin(giro),
      w, alto, d, 0, giro);
  };
  const puerta = tipo === 'puerta', chica = tipo === 'ventana';
  const w = chica ? 0.53 : 0.886, alto = chica ? 1.09 : 1.74, h = 2.19 - alto / 2;
  for (const lado of [-1, 1]) poner(gris, lado * (0.057 + w / 2), h, 0.017, 0.123, alto + 0.14, 0.113);
  poner(piedra, 0, 2.238, 0.025, w + 0.44, 0.155, 0.14);
  poner(gris, 0, 2.336, 0.039, w * 0.77, 0.086, 0.126);
  poner(piedra, 0, 2.356, 0.063, 0.205, 0.168, 0.12);
  poner(piedra, 0, h - alto / 2, 0.04, w + 0.29, 0.1, 0.19);
  poner(junquillo, 0, h, 0.021, w, alto, 0.069);
  if (!puerta) {
    for (const lado of [-1, 1]) {
      poner('#759a69', lado * w * 0.25, h, 0.058, w * 0.46, alto - 0.14, 0.031);
      for (let i = 0; i < 4; i++) poner('#527b5a', lado * w * 0.25, h + alto * 0.25 - i * 0.052, 0.077,
        0.29 * w, 0.023, 0.028);
    }
    return;
  }
  for (const lado of [-1, 1]) {
    const a = lado * w * 0.25;
    poner('#507d5b', a, 0.84, 0.063, w * 0.365, 0.57, 0.028);
    for (let j = 0; j < 3; j++) t.ventanas.push([x + a * cos(giro) + 0.054 * sin(giro), y + 1.32 + j * 0.32,
      z - a * sin(giro) + 0.054 * cos(giro), giro ? 0.038 : 0.318, 0.24, giro ? 0.318 : 0.038]);
    poner('#d4a654', lado * 0.082, 1.135, 0.094, 0.052, 0.063, 0.06);
  }
  poner('#bdb5a2', 0, 0.18, 0.103, 1.1, 0.41, 0.25);
}

export function viviendas(t: Taller, pared: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja, poste, piramide } } = t;
  const fachadas: T.Mesh[] = [];
  for (const [x, z, w, d, h] of [
    [-0.38, -9.5, 5.52, 16.6, 3.18], [7.09, -4.37, 3.86, 6.34, 2.78],
  ]) {
    fachadas.push(superficie(caja, pared, x, y + h / 2, z, w, h, d, 2.64));
    pieza(caja, gris, x, y + 0.19, z, w + 0.09, 0.46, d + 0.09);
    pieza(caja, '#57616a', x, y + h - 0.28, z, w + 0.213, 0.113, d + 0.213);
    pieza(caja, '#878380', x, y + h, z, w + 0.16, 0.086, d + 0.16);
    pieza(caja, '#c7baa3', x, y + h + 0.038, z, w - 0.24, 0.027, d - 0.26);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const dh = (h - 0.57) / 8;
      for (let i = 0; i < 8; i++) {
        const lado = i % 2 ? 0.24 : 0.362;
        pieza(caja, i % 2 ? gris : piedra, x + a * (w / 2 - lado / 2 + 0.035), y + 0.42 + dh * (i + 0.5),
          z + b * (d / 2 - lado / 2 + 0.035), lado, dh, lado);
      }
    }
  }
  for (const x of [-2.156, -0.38, 1.394]) hueco(t, x, -1.2, 0, x < 0 && x > -1 ? 'puerta' : 'postigo');
  for (const z of [-16.49, -14.734, -12.854, -6.68, -5.075, -3.76, -2.336]) {
    hueco(t, -3.14, z, -PI / 2, z === -14.734 || z === -3.76 ? 'ventana' : z < -8 ? 'puerta' : 'postigo');
  }
  for (const z of [-16.01, -12.41, -9.82, -4.8, -2.71]) hueco(t, 2.38, z, PI / 2, z === -2.71 ? 'puerta' : 'ventana');
  for (const x of [6.24, 7.94]) hueco(t, x, -1.2, 0, 'ventana');
  for (const z of [-2.33, -4.37, -6.37]) hueco(t, 9.02, z, PI / 2, z === -4.37 ? 'puerta' : 'ventana');
  for (const x of [-2.04, -0.38, 1.28]) hueco(t, x, -17.8, PI, 'postigo');

  // Cancela del patio y rejas con lanzas y volutas de hierro.
  const voluta = new T.TorusGeometry(0.074, 0.011, 4, 9);
  for (const z of [-7.46, -1.256]) {
    pieza(caja, gris, 3.77, y + 0.215, z, 2.8, 0.43, 0.18);
    for (const h of [0.47, 0.674, 1.684, 1.862]) pieza(caja, forja, 3.77, y + h, z, 2.77, 0.041, 0.036);
    for (let i = 0; i < 15; i++) {
      const x = 2.5 + 0.181 * i;
      pieza(poste, forja, x, y + 1.184, z, 0.031, 1.522, 0.031);
      pieza(piramide, forja, x, y + 1.98, z, 0.044, 0.111, 0.044);
      if (i < 14) pieza(voluta, forja, x + 0.09, y + 1.77, z, 1, 1, 1);
    }
  }
  voluta.dispose();
  for (let i = 0; i < 4; i++) {
    // Módulos solares en la azotea. Las celdas quedan entre los junquillos.
    const z = -13.1 + 2.11 * i;
    pieza(caja, '#c7cace', -1.16, y + 3.46, z, 2.51, 0.081, 1.91, 0.19);
    for (let k = -1; k <= 1; k++) pieza(caja, '#25435c', -1.16 + 0.79 * k, y + 3.513, z, 0.765, 0.049, 1.81, 0.19);
    pieza(caja, '#69747a', -1.16, y + 3.364, z - 0.77, 2.346, 0.42, 0.09);
  }
  return fachadas;
}

/** Cubierta de recogida y brocal. Se ve el agua al acercarse. */
export function aljibe(t: Taller, pared: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja } } = t;
  const base = superficie(caja, pared, 7.22, y + 0.352, -14.17, 3.641, 0.72, 4.422, 2.5);
  for (const x of [5.43, 9.01]) pieza(caja, gris, x, y + 0.778, -14.17, 0.142, 0.166, 4.48);
  for (const z of [-16.35, -11.99]) pieza(caja, gris, 7.22, y + 0.778, z, 3.72, 0.165, 0.142);
  const brocal = new T.CylinderGeometry(0.59, 0.61, 0.599, 16, 1, true);
  const boca = superficie(brocal, pared, 7.22, y + 1, -12.716, 1, 1, 1, 1.784);
  brocal.dispose();
  const borde = new T.TorusGeometry(0.565, 0.097, 6, 20);
  pieza(borde, piedra, 7.22, y + 1.303, -12.716, 1, 1, 1, PI / 2);
  borde.dispose();
  const agua = new T.CylinderGeometry(0.596, 0.599, 0.04, 18);
  pieza(agua, '#2b7078', 7.22, y + 1.173, -12.716, 1, 1, 1);
  agua.dispose();
  for (const a of [-1, 1]) pieza(caja, '#bdb5a2', 7.22 + 0.8 * a, y + 0.78, -14.58, 0.04, 0.087, 2.73, 0, -0.4 * a);
  return [base, boca];
}
