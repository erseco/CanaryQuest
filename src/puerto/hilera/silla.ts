import * as T from 'three';
import type { tallerDePiezas } from '../piezas';

const tabla = '#925030', tea = '#633623', oro = '#ffc04f', lino = '#ffe5ae';

/** La silla abraza la joroba. El fiel de latón y la corredera de
 * madera pertenecen al juguete, que acompaña al paso por el camino. */
export function silla(t: ReturnType<typeof tallerDePiezas>, bies: string) {
  const { pieza, bola, reunir } = t;
  const carga = new T.Group(), corredera = new T.Group();
  const pasador = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const anillo = new T.TorusGeometry(0.061, 0.017, 8, 15);
  for (const s of [-1, 1]) {
    const z = s * 0.671;
    pieza(bies, -0.079, 0.214, s * 0.387, 0.985, 0.797, 0.089, undefined, -s * 0.335);
    for (let k = 0; k < 18; k++)
      pieza(k % 2 ? lino : bies, -0.542 + 0.054 * k, -0.173, s * 0.524, 0.03, 0.148, 0.034);
    for (let k = 0; k < 5; k++) {
      const h = 0.128 * k;
      pieza(k === 3 ? oro : lino, -0.075, 0.01 + h, s * (0.532 - 0.342 * h), 0.767, 0.083, 0.083);
    }
    for (const x of [-0.48, 0.33]) {
      pieza(tabla, x, 0.223, s * 0.444, 0.088, 0.911, 0.099, undefined, -s * 0.335);
      pieza(tea, x, -0.197, z, 0.087, 0.092, 0.481);
      pieza(oro, x, 0.496, s * 0.409, 0.061, 0.061, 0.041, bola);
    }
    for (let k = 0; k < 4; k++)
      pieza(k % 2 ? '#be7240' : tabla, -0.077, -0.142, s * (0.498 + k * 0.118), 1.029, 0.069, 0.116);
    // Sillares pequeños sujetos con dos vueltas de soga.
    for (let i = 0; i < 2; i++) {
      const x = -0.257 + i * 0.359;
      pieza(i ? '#65606a' : '#746e73', x, 0.03, z, 0.348, 0.278, 0.322);
      for (let k = 0; k < 6; k++)
        pieza(k % 2 ? '#4f4e62' : '#bfb8a9', x + 0.102 * Math.sin(k * 4.93), 0.029 + 0.104 * Math.cos(k * 1.5),
          z + 0.16 * s, 0.031, 0.024, 0.025, bola, k);
      pieza(lino, x, 0.183, z, 0.036, 0.026, 0.377);
      pieza(lino, x, 0.032, z + s * 0.191, 0.035, 0.35, 0.031);
    }
    pieza(bies, -0.069, -0.134, 0.896 * s, 1.005, 0.105, 0.039);
    pieza(oro, -0.075, -0.059, 0.921 * s, 1, 1, 1, anillo);
    pieza(oro, -0.075, 0.363, 0.438 * s, 0.082, 0.084, 0.065, bola);
  }
  pieza(tea, -0.584, 0.453, 0, 0.073, 0.086, 1.385);
  for (const s of [-1, 1]) pieza(oro, -0.584, 0.453, s*0.68, 0.122, 0.122, 0.122, bola);
  reunir(carga);
  pieza(oro, -0.584, 0.453, 0, 0.204, 0.158, 0.204, pasador, Math.PI / 2);
  pieza(bies, -0.584, 0.453, 0, 0.213, 0.064, 0.213, pasador, Math.PI / 2);
  reunir(corredera);
  carga.add(corredera);
  return { carga, corredera };
}
