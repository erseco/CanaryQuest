import * as T from 'three';
import type { tallerDePiezas } from '../piezas';
const { cos, sin } = Math;

/** El mismo mato que crece junto al aljibe al terminar cada tablero. */
export function mato({ pieza, bola }: ReturnType<typeof tallerDePiezas>) {
  const disco = new T.CylinderGeometry(0.5, 0.45, 1, 16);
  pieza('#925236', 0, 0.179, 0, 0.175, 0.42, 0.18, disco);
  for (let n = 0; n < 21; n++) {
    const a = 2.398 * n,
      r = 0.296 * (1 - n / 27),
      d = 0.356 + 0.115 * cos(n * 8.01);
    const x = r * cos(a),
      z = r * sin(a),
      h = 0.155 + 0.021 * n;
    pieza(
      ['#32684c', '#488547', '#72a439', '#8fc449', '#bdde58'][Math.floor(n / 4.3)],
      x,
      h,
      z,
      d * 1.14,
      d * 0.998,
      d,
      bola,
      0,
      a,
      0.13,
    );
    if (n % 3 === 2) {
      pieza('#376d43', x, h + 0.146, z, 0.058, 0.222, 0.056, disco);
      pieza(n % 2 ? '#ffde45' : '#fffbc5', x, h + 0.233, z, 0.203, 0.157, 0.181, bola);
      pieza('#ed8323', x, h + 0.288, z, 0.113, 0.108, 0.103, bola);
    }
  }

  disco.dispose();
}
