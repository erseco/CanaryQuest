import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin } = Math;

/** Un pequeño escarabajo de ceniza, con dos juegos de tres patas
 * que apoyan alternativamente al cruzar el camino. */
export function carbon() {
  const g = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const cuerpo = new T.IcosahedronGeometry(0.5, 1);
  const caparazon = '#352942',
    piel = '#2a1b29',
    luz = '#ff7234';
  p(piel, 0, 0.289, 0, 0.701, 0.565, 0.723, cuerpo);
  for (const l of [-1, 1]) {
    p(caparazon, 0.157 * l, 0.382, -0.109, 0.434, 0.46, 0.603, cuerpo, 0.196, 0.1, l * -0.392);
    p('#842f34', 0.243 * l, 0.527, -0.136, 0.139, 0.104, 0.369, cuerpo, 0.116, 0, -0.583 * l);
    p('#201936', l * 0.181, 0.368, 0.221, 0.371, 0.416, 0.447, cuerpo);
    p(luz, 0.179 * l, 0.42, 0.42, 0.165, 0.161, 0.093, cuerpo, 0.2, 0, l * 0.471);
    p('#ffe584', 0.158 * l, 0.456, 0.461, 0.066, 0.079, 0.031, cuerpo);
    p('#69364a', 0.277 * l, 0.57, 0.316, 0.044, 0.282, 0.064, undefined, 0.424, 0, l * -0.427);
    p('#fd9d36', 0.333 * l, 0.69, 0.381, 0.097, 0.097, 0.097, cuerpo);
  }
  p(luz, 0, 0.569, -0.094, 0.083, 0.086, 0.418, cuerpo, 0.314);
  reunir(g, false);
  const patas = [new T.Group(), new T.Group()];
  for (let i = 0; i < 2; i++) {
    for (let z = -1; z <= 1; z++) {
      const l = z === 0 ? 2 * i - 1 : 1 - 2 * i;
      p('#241830', l * 0.329, 0.17, z * 0.242, 0.322, 0.093, 0.092, undefined, 0, 0, -l * 0.547);
      p('#6d3541', l * 0.439, 0.09, z * 0.242, 0.091, 0.171, 0.098, undefined, 0, 0, -l * 0.179);
    }
    reunir(patas[i], false);
    g.add(patas[i]);
  }
  cuerpo.dispose();
  return {
    g,
    paso(t: number) {
      patas.forEach((v, i) => {
        const a = 15 * t + i * PI;
        v.position.set(0, 0.088 * Math.max(0, cos(a)), 0.141 * sin(a));
      });
    },
  };
}
