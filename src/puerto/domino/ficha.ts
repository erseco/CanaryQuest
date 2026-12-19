import * as T from 'three';
import { izquierda, derecha } from '../../sistemas/Domino';
import { tallerDePiezas } from '../piezas';

/** Marfil de imitación sobre nogal. Al darle la vuelta se ve el
 * aspa dorada de la casa. El cero es una cara lisa. */
export function fichasMentidero() {
  const { pieza: p, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 13);
  const contorno = new T.Shape();
  const w = 0.937,
    d = 0.438,
    r = 0.089;
  contorno.moveTo(-w + r, -d);
  contorno.lineTo(w - r, -d);
  contorno.quadraticCurveTo(w, -d, w, -d + r);
  contorno.lineTo(w, d - r);
  contorno.quadraticCurveTo(w, d, w - r, d);
  contorno.lineTo(-w + r, d);
  contorno.quadraticCurveTo(-w, d, -w, d - r);
  contorno.lineTo(-w, -d + r);
  contorno.quadraticCurveTo(-w, -d, -w + r, -d);
  const forma = new T.ExtrudeGeometry(contorno, {
    depth: 0.107,
    bevelThickness: 0.026,
    bevelSize: 0.026,
    bevelSegments: 1,
    curveSegments: 2,
  })
    .translate(0, 0, -0.0535)
    .rotateX(-Math.PI / 2);
  const negro = '#232631';
  function mitad(x: number, n: number) {
    const marca = (a: number, b: number) => {
      p(negro, x + a * 0.238, 0.164, b * 0.236, 0.167, 0.017, 0.167, disco);
    };
    if (n % 2) marca(0, 0);
    if (n >= 2) {
      marca(-1, -1);
      marca(1, 1);
    }
    if (n >= 4) {
      marca(1, -1);
      marca(-1, 1);
    }
    if (n === 6) {
      marca(-1, 0);
      marca(1, 0);
    }
  }
  function hacer(id: number) {
    const g = new T.Group();
    p('#563534', 0, -0.079, 0, 1, 1, 1, forma);
    p('#fff4d8', 0, 0.076, 0, 1, 1, 1, forma);
    p('#675142', 0, 0.157, 0, 0.033, 0.014, 0.783);
    p('#c28935', 0, 0.175, 0, 0.129, 0.054, 0.129, disco);
    p('#fde49c', 0, 0.203, 0, 0.081, 0.013, 0.081, disco);
    for (const s of [-1, 1]) {
      p('#a86946', s * 0.468, -0.161, 0, 0.848, 0.014, 0.776);
      p('#ffd077', 0, -0.171, s * 0.326, 1.688, 0.023, 0.024);
      p('#ffd077', s * 0.83, -0.171, 0, 0.023, 0.023, 0.655);
      p('#ffe68f', 0, -0.179, 0, 0.094, 0.017, 0.714, undefined, 0, 0.87 * s);
      p('#6a3931', s * 0.521, -0.171, 0, 0.179, 0.036, 0.179, disco);
    }
    mitad(-0.486, izquierda(id));
    mitad(0.486, derecha(id));
    reunir(g);
    return g;
  }
  return {
    hacer,
    terminar() {
      forma.dispose();
      disco.dispose();
    },
  };
}
