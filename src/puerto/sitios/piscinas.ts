import type { Taller } from '../maqueta';
import { ALTA, BAJA, BORDES, VASOS } from './caleta-plano';
import { llenarVasos } from './vasos';

export function piscinas(t: Taller, reloj: { value: number }) {
  const { pieza, formas: { caja, poste } } = t;
  const agua = llenarVasos(t, reloj, VASOS, BORDES, [0.76, 0.61, 0.33], {
    fondo: '#47c1e3', fondoLuz: '#105779', agua: '#70ddfb', borde: '#514d4d',
  });
  // Peldaños sumergidos paralelos al paño recto del vaso junto al mirador.
  const [a, b] = [VASOS[0][8], VASOS[0][9]];
  const giro = Math.atan2(a[1] - b[1], b[0] - a[0]) + Math.PI;
  for (let k = 0; k < 4; k++) {
    const d = 0.116 + k * 0.232;
    const x = (a[0] + b[0]) / 2 - Math.sin(giro) * d;
    const z = (a[1] + b[1]) / 2 - Math.cos(giro) * d;
    const y = ALTA - 0.16 - k * 0.153;
    pieza(caja, ['#9ec3bd', '#75c1c6', '#53b5cf', '#319dbe'][k], x, y - 0.102, z, 2.36, 0.204, 0.237, 0, giro);
    pieza(caja, '#296a80', x - Math.sin(giro) * 0.096, y + 0.007, z - Math.cos(giro) * 0.096, 2.37, 0.016, 0.038, 0, giro);
  }
  // Las patas sumergidas de las escalas se ven a través del agua.
  for (const [i, ladoVaso] of [[0, 13], [0, 6], [1, 13], [2, 3]]) {
    const [xa, za] = VASOS[i][ladoVaso], [xb, zb] = VASOS[i][ladoVaso + 1];
    const x = (xa + xb) * 0.5, z = (za + zb) * 0.5, y = i ? BAJA : ALTA;
    const giro = Math.atan2(za - zb, xb - xa);
    const fx = Math.sin(giro), fz = Math.cos(giro);
    const largo = i === 2 ? 1.11 : 1.4;
    for (const lado of [-0.24, 0.24]) {
      const px = x - fz * lado, pz = z + fx * lado;
      pieza(poste, '#cad5d8', px - fx * 0.15, y + 0.43, pz - fz * 0.15, 0.061, 0.86, 0.061);
      pieza(caja, '#ecf4ec', px + fx * 0.1, y + 0.86, pz + fz * 0.1, 0.066, 0.064, 0.57, 0, giro);
      pieza(poste, '#cfd6d8', px + fx * 0.36, y + 0.856 - largo / 2, pz + fz * 0.36, 0.064, largo, 0.064);
    }
    for (let k = 0; k < (i === 2 ? 2 : 3); k++)
      pieza(caja, '#738e96', x + fx * 0.36, y - 0.231 * k, z + fz * 0.36, 0.52, 0.062, 0.11, 0, giro);
  }
  return agua;
}
