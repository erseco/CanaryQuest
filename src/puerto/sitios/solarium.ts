import * as T from 'three';
import type { Taller } from '../maqueta';
import { ALTA } from './caleta-plano';

/** Lajas de la pared bajo El Horno, portón en el risco y aro del solárium.
 * Todo se hornea con el resto de piezas de la costa. */
export function paredDelSolarium({ formas: { caja, esfera, poste }, pieza, ventanas }: Taller) {
  const basalto = ['#545159', '#4b4c52', '#726b66', '#423d41', '#575353', '#665951'];
  // El muro retrocede tras la puerta y acaba en un afloramiento sobre el vaso.
  const borde = [[-11.69, 2.98, 2.39], [-8.41, 0.514, 2.62], [-5.4, -0.02, 2.84],
    [-2.49, -0.26, 2.91], [1.73, -0.89, 2.745], [4.78, -1.08, 2.08]];
  for (let k = 1; k < borde.length; k++) {
    const [x, z, y] = borde[k - 1], [xx, zz, yy] = borde[k];
    const a = -Math.atan2(zz - z, xx - x), largo = Math.hypot(xx - x, zz - z);
    const f = Math.round(largo / 0.721), w = largo / f;
    for (let i = 0; i < f; i++) {
      const t = (i + 0.5) / f;
      const alto = y + t * (yy - y) - ALTA;
      const px = x + (xx - x) * t, pz = z + (zz - z) * t;
      pieza(caja, '#343443', px - Math.sin(a) * 0.273, ALTA + alto / 2 - 0.186, pz - Math.cos(a) * 0.273,
        w + 0.064, alto + 0.37, 0.51, 0, a);
      // Relleno de la curva hasta el talud. Al oeste lo cubre la propia calle.
      if (k > 1) {
        const fondo = Math.min(1.48, (px + 8.6) * 0.211 + 0.41);
        pieza(caja, '#544344', px, ALTA - 0.389 + alto / 2, pz - fondo - 0.27,
          w + 0.098, alto + 0.607, fondo * 2, 0, a);
        pieza(esfera, basalto[(k + i) % 6], px, ALTA + 0.516, pz - fondo - 0.098,
          w * 1.379, alto * (0.879 + 0.156 * Math.sin(px * 2)), fondo + 0.286, 0, a, i * 0.103);
      }
      for (let j = 0; j < 5; j++) {
        const color = basalto[(k + 7 * i + 2 * j + i * j) % basalto.length];
        const d = 0.073 + 0.06 * Math.sin(i * 42.37 + j * 32.5);
        pieza(caja, color, px + Math.sin(a) * d + 0.133 * Math.sin(i + j * 3.61),
          ALTA + alto * (j + 0.5) / 5, pz + Math.cos(a) * d, w * (1.01 + d), alto / 5,
          0.293, -0.034, a, Math.cos(j * 7 + i) * 0.099);
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    pieza(esfera, basalto[i % 6], 4.77 + i * 0.42, 0.66, -1.501 + 0.21 * i,
      1.11, 1.962 - 0.114 * i, 0.889, -0.093, 0.207, 0.356 - i * 0.121);
  }
  for (let i = 0; i < 13; i++) {
    const a = i / 12 * Math.PI;
    pieza(esfera, basalto[i % 6], -3.711 + 1.618 * Math.cos(a), ALTA + 1.985 * Math.sin(a),
      -0.209, 0.81, 0.814, 0.748, a, 0.63 * i, a);
  }
  const x = -3.724;
  pieza(caja, '#211f27', x, ALTA + 0.887, 0.484, 1.71, 1.834, 0.188);
  for (let i = 0; i < 10; i++) {
    pieza(caja, ['#ab6938', '#915435', '#9d592f'][i % 3], x + (i - 4.5) * 0.151,
      ALTA + 0.879, 0.584, 0.143, 1.692, 0.05);
  }
  for (const lado of [-1, 1]) {
    for (const y of [0.278, 1.467]) {
      pieza(caja, '#473e3a', x + lado * 0.569, ALTA + y, 0.632, 0.416, 0.074, 0.052);
      pieza(esfera, '#d6ad68', x + lado * 0.422, ALTA + y, 0.662, 0.03, 0.03, 0.015);
    }
    pieza(poste, '#ceb072', x + lado * 0.088, ALTA + 0.941, 0.66, 0.034, 0.199, 0.045);
  }
  pieza(caja, '#332f35', x, ALTA + 1.843, 0.593, 1.962, 0.176, 0.299);
  pieza(poste, '#222933', x, ALTA + 2.104, 0.601, 0.088, 0.513, 0.088);
  pieza(caja, '#202531', x, ALTA + 2.328, 0.632, 0.658, 0.477, 0.215, 0.37);
  ventanas.push([x, ALTA + 2.281, 0.769, 0.538, 0.312, 0.067]);

  // Salvavidas con cuatro bandas blancas en el parterre.
  const ax = -1.59, ay = ALTA + 1.623, az = 7.066;
  pieza(poste, '#414d53', ax, ALTA + 1, az - 0.15, 0.099, 1.837, 0.099);
  pieza(caja, '#f4e3ba', ax, ay, az - 0.109, 0.829, 0.872, 0.064);
  const codo = new T.TorusGeometry(0.315, 0.086, 6, 6, Math.PI * 0.36);
  const banda = new T.TorusGeometry(0.315, 0.089, 6, 3, Math.PI * 0.14);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI * (k * 0.5 - 0.18);
    pieza(codo, '#f34425', ax, ay, az, 1, 1, 1, 0, 0, a);
    pieza(banda, '#fffdf1', ax, ay, az, 1, 1, 1, 0, 0, a + Math.PI * 0.36);
  }
  codo.dispose();
  banda.dispose();
}
