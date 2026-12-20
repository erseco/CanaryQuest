import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Merienda } from '../../sistemas/Merienda';

/** La caja azul corre sobre dos listones de madera. El marco queda un
 * poco por encima de la base y sirve de tope, también en las curvas. */
export function bandeja() {
  const { pieza, reunir, bola } = tallerDePiezas();
  const raiz = new T.Group(),
    caja = new T.Group();
  const base = new T.Group();
  base.position.set(0, 0.068, 0.186);
  raiz.add(base);
  const oro = '#facb59',
    rojo = '#d44432',
    pino = '#a55c2b',
    claro = '#f3b86e';
  pieza('#6d3926', 0, -0.015, 0, 1.323, 0.047, 0.433);
  for (let i = 0; i < 5; i++) pieza(i % 2 ? pino : '#cb7f3b', 0, 0.012, (i - 2) * 0.084, 1.318, 0.023, 0.081);
  for (const l of [-1, 1]) {
    pieza(oro, 0, 0.032, l * 0.211, 1.338, 0.027, 0.022);
    pieza('#844020', 0, 0.006, l * 0.211, 1.338, 0.037, 0.023);
    pieza(claro, 0, 0.026, l * 0.153, 1.281, 0.009, 0.023);
    pieza('#784126', l * 0.644, 0.037, 0, 0.053, 0.138, 0.416);
    pieza(oro, l * 0.644, 0.113, 0, 0.063, 0.021, 0.42);
    pieza('#219b82', l * 0.287, 0.03, 0, 0.038, 0.009, 0.391);
    pieza('#a55b27', l * 0.305, -0.036, -0.205, 0.18, 0.057, 0.089);
    pieza('#fab951', l * 0.306, -0.031, -0.256, 0.167, 0.046, 0.023);
    for (let i = 0; i < 3; i++) {
      pieza(oro, l * (0.6 - i * 0.052), 0.037, 0, 0.031, 0.013, 0.353);
      pieza(i % 2 ? '#6ac7b7' : '#15847c', l * (0.6 - i * 0.052), 0.002, 0.225, 0.039, 0.037, 0.011);
    }
    for (const z of [-0.121, 0.121]) pieza(oro, l * 0.675, 0.025, z, 0.015, 0.04, 0.04, bola);
  }
  reunir(base);
  pieza('#0b425b', 0, 0.029, 0, 0.532, 0.055, 0.342);
  pieza('#168183', 0, 0.064, 0, 0.522, 0.046, 0.335);
  pieza('#fff2c3', 0, 0.091, 0, 0.509, 0.019, 0.326);
  for (const l of [-1, 1]) {
    pieza('#166071', 0, 0.084, l * 0.17, 0.535, 0.096, 0.018);
    pieza(oro, 0, 0.132, l * 0.17, 0.536, 0.012, 0.018);
    pieza('#126777', l * 0.259, 0.086, 0, 0.018, 0.091, 0.349);
    pieza(oro, l * 0.259, 0.132, 0, 0.019, 0.013, 0.351);
    for (let i = -1; i <= 1; i++)
      pieza('#edb552', i * 0.123, 0.085, l * 0.181, 0.04, 0.04, 0.007, undefined, 0, 0, 0.785);
    pieza(rojo, 0, 0.085, l * 0.185, 0.058, 0.099, 0.009);
  }
  const forma = new T.CylinderGeometry(0.49, 0.453, 1, 16);
  for (const [x, z] of [
    [-0.142, 0.045],
    [0.142, 0.045],
    [0, -0.064],
  ]) {
    pieza('#9b431f', x, 0.13, z, 0.148, 0.06, 0.148, forma);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      pieza('#d6712e', x + Math.sin(a) * 0.066, 0.129, z + Math.cos(a) * 0.066, 0.048, 0.052, 0.045, forma);
      pieza('#ffbc4c', x + Math.sin(a) * 0.063, 0.154, z + Math.cos(a) * 0.063, 0.049, 0.015, 0.047, forma);
    }
    pieza('#ffd467', x, 0.158, z, 0.138, 0.02, 0.138, forma);
    pieza('#dc8134', x, 0.169, z, 0.096, 0.007, 0.094, forma);
    pieza('#ffe891', x - 0.016, 0.175, z + 0.017, 0.035, 0.01, 0.031, bola);
  }
  pieza(rojo, 0, 0.077, 0.19, 0.075, 0.069, 0.069, bola);
  for (const l of [-1, 1]) {
    pieza('#ef4632', l * 0.042, 0.101, 0.19, 0.095, 0.044, 0.044, bola, 0, 0, l * 0.641);
    pieza('#ff7857', l * 0.081, 0.123, 0.193, 0.038, 0.035, 0.025, bola);
  }
  reunir(caja);
  base.add(caja);
  // Los dos extremos del lazo cuelgan por fuera. Cada uno gira
  // alrededor del nudo, conservando el sentido del viento al andar.
  const cintas = [-1, 1].map(l => {
    const cinta = new T.Group();
    cinta.position.set(l * 0.012, 0.076, 0.231);
    caja.add(cinta);
    pieza(l === 1 ? '#c22626' : '#fa603a', 0, -0.076, 0, 0.042, 0.152, 0.013);
    pieza('#ffc05a', 0, -0.119, 0, 0.045, 0.024, 0.016);
    pieza(rojo, -0.01, -0.16, 0, 0.021, 0.049, 0.013);
    reunir(cinta, false);
    return { cinta, l };
  });
  const luces = [-1, 1].map(l => {
    const lado = new T.Group();
    lado.position.set(0.643 * l, 0.135, 0);
    for (const k of [-1, 1]) pieza(oro, k * 0.044, 0.102, 0, 0.108, 0.042, 0.029, undefined, 0, 0, k * 0.583);
    pieza('#fff0b3', 0, 0.17, 0, 0.039, 0.104, 0.028);
    reunir(lado, false);
    base.add(lado);
    return lado;
  });
  return {
    raiz,
    caja,
    situar(j: Merienda, t: number) {
      caja.position.set(0.338 * j.caja, 0.033, 0);
      for (const { cinta, l } of cintas) {
        const ondear = j.reducido ? 0 : Math.sin(t * 12 + l) * 0.126;
        cinta.rotation.set(-0.209 + ondear, 0, l * 0.258 + j.empuje * 1.479 + ondear);
      }
      for (const [i, luz] of luces.entries()) {
        luz.visible = j.andando && !j.pausa && j.corregir === (i ? 1 : -1);
        luz.position.y = 0.127 + (j.reducido ? 0 : 0.034 * Math.sin(t * 8));
      }
    },
  };
}
