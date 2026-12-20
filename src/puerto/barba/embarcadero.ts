import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BARBA, PASEO_BARBA } from '../../data/dialogos';
import { ESCALAS } from '../sitios/barba-plano';
const { sin, cos } = Math;

/** El dique envuelve la piscina. Ante las primeras gradas la repisa de
 * roca queda a la vista en bajamar. La segunda escala baja a más fondo. */
export function embarcadero(o: Obras) {
  const {
    t: { formas, azar, pieza },
    barra,
    bloque,
    tocar,
  } = o;
  const piedra = '#8e8073',
    encalado = '#f9e3b5',
    bronce = '#805e45';
  function dique(x: number, z: number, a: number, b: number) {
    bloque(piedra, (x + a) / 2, -1.364, (z + b) / 2, a - x, 2.658, b - z);
    const n = Math.ceil((a - x) / 1.44),
      m = Math.ceil((b - z) / 1.77);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = (a - x) / n,
          v = (b - z) / m;
        bloque(
          ['#d0b592', '#c7ad93', '#d6bf9e', '#c3ae99'][(j + 3 * i) % 4],
          x + (i + 0.5) * u,
          -0.091,
          z + (j + 0.5) * v,
          u - 0.013,
          0.182,
          v - 0.013,
        );
      }
  }
  dique(12.052, -0.023, 14.403, 13.201);
  dique(14.403, 11.021, 23.234, 13.201);
  dique(23.234, -0.025, 25.532, 13.201);
  dique(14.403, -0.023, 23.234, 2.188);
  // La franja verde de algas da la vuelta al interior del vaso.
  for (const [y, h, c] of [
    [-0.476, 0.178, '#e6dcc0'],
    [-0.702, 0.24, '#308485'],
    [-1.126, 0.598, '#376859'],
  ] as const) {
    for (const x of [14.408, 23.229]) bloque(c, x, y, 6.604, 0.026, h, 8.819);
    for (const z of [2.192, 11.017]) bloque(c, 18.818, y, z, 8.818, h, 0.026);
  }
  for (const x of [14.278, 23.355]) bloque(encalado, x, -0.093, 6.609, 0.374, 0.197, 9.045);
  for (const z of [2.063, 11.147]) bloque(encalado, 18.817, -0.092, z, 9.24, 0.196, 0.361);
  for (const z of ESCALAS) {
    for (let j = 0; j < 10; j++) {
      const x = 12.11 - (j + 0.5) * 0.32,
        y = -(j + 0.5) * 0.14667;
      tocar(BARBA.gradas.nombre, j % 2 ? '#b8a382' : '#ceb78f', x, y - 0.414, z, 0.321, 0.828, 1.53);
      bloque('#ecddc4', x - 0.116, y - 0.016, z, 0.062, 0.047, 1.532);
    }
    for (const lado of [-1, 1]) {
      const a = z + lado * 0.826;
      for (let i = 0; i < 6; i++)
        bloque('#937663', 11.819 - i * 0.548, -1.264 - i * 0.123, a, 0.544, 2.662 - i * 0.222, 0.172);
    }
  }
  // El pequeño bajo al pie de la primera escalera.
  bloque('#876f5e', 9.642, -1.814, 3.682, 3.164, 0.947, 3.329);
  for (let i = 0; i < 128; i++) {
    const x = 8.691 + 1.462 * azar(),
      z = 2.028 + azar() * 3.265,
      r = 0.056 + 0.112 * azar();
    pieza(
      formas.esfera,
      ['#81634d', '#bda78d', '#f4e3ba', '#534849'][i % 4],
      x,
      -1.368,
      z,
      r,
      r * 0.44,
      r * 0.788,
      0.071,
      azar() * 4.86,
    );
  }
  // Escalera de mano del recinto y sus dos asideros curvados.
  for (const x of [17.12, 17.832]) {
    barra('#b5cdc8', [x, -1.765, 10.692], [x, 0.667, 10.692], 0.052);
    barra('#b5cdc8', [x, 0.025, 11.305], [x, 0.667, 11.305], 0.058);
    let a = [x, 0.667, 10.692];
    for (let j = 1; j <= 9; j++) {
      const b = [x, 0.667 + 0.307 * sin((j * Math.PI) / 9), 10.999 - 0.307 * cos((j * Math.PI) / 9)];
      barra('#b5cdc8', a, b, 0.054);
      a = b;
    }
  }
  for (let i = 0; i < 7; i++) bloque('#dae4d5', 17.476, 0.023 - i * 0.277, 10.699, 0.692, 0.053, 0.138);
  // Norayes de hierro fundido y cantos de defensa.
  for (const [x, z] of [
    [12.299, 6.725],
    [12.35, 12.827],
  ]) {
    pieza(formas.poste, bronce, x, 0.054, z, 0.421, 0.123, 0.421);
    pieza(formas.poste, '#433c39', x, 0.207, z, 0.26, 0.273, 0.26);
    tocar(BARBA.gradas.nombre, '#44444a', x, 0.352, z, 0.531, 0.13, 0.462, formas.poste);
  }
  const color = ['#635551', '#514d52', '#463d41', '#6a605c', '#584e4e'];
  const roca = new T.DodecahedronGeometry(1, 0);
  for (let n = 0; n < 94; n++) {
    const q = n * 1.257,
      alto = 0.632 + azar() * 0.725;
    const fuera = n < 48;
    pieza(
      roca,
      color[n % 5],
      fuera ? 13.026 + 0.282 * n : 26.716 + 0.643 * sin(q),
      -0.928 + 0.32 * azar(),
      fuera ? 14.513 + 0.481 * cos(q) : 0.77 + (n - 48) * 0.3,
      0.478 + azar() * 0.562,
      alto,
      0.621 + azar() * 0.528,
      0.658 * q,
      2.716 * q,
      0.43,
    );
  }
  roca.dispose();
  // Borde del dique que se puede pulsar incluso desde el lado de tierra.
  tocar(BARBA.dique.nombre, '#087678', 18.817, -0.344, 11.011, 8.737, 0.333, 0.052);
  tocar(BARBA.dique.nombre, '#087678', 18.817, -0.337, 2.181, 8.755, 0.331, 0.056);
  const id = BARBA.dique.nombre;
  tocar(id, '#f1e4c2', 24.759, 0.276, 12.817, 1.22, 0.55, 0.42);
  tocar(id, '#235560', 24.759, 0.653, 12.817, 1.218, 0.286, 0.275);
  o.rotulo(id, PASEO_BARBA.piscina, 24.76, 0.655, 12.673, 1.156, 0.264, '#fff1c8', '#265661', Math.PI);
}
