import * as T from 'three';
import { VUELTA } from '../sistemas/Queso';
import { tallerDePiezas } from './piezas';

export const PASO = 2 * Math.PI / VUELTA;

/** Perfil redondeado y relieve lateral. Se descubre un rombo en cada paso
 * del giro sin reconstruir el molde ni añadir una malla por rombo. */
export function ruedaQueso(puntas = 8, puntasDebajo = puntas) {
  const rueda = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const perfil = new T.LatheGeometry([
    [0, -0.31], [0.87, -0.31], [0.96, -0.298], [1, -0.245],
    [1, 0.245], [0.96, 0.298], [0.87, 0.31], [0, 0.31],
  ].map(([x, y]) => new T.Vector2(x, y)), 48);
  pieza('#ffdc82', 0, 0, 0, 1, 1, 1, perfil);
  const anillo = new T.TorusGeometry(1, 0.034, 6, 48);
  for (const s of [-1, 1]) {
    pieza('#e69947', 0, 0.253 * s, 0, 0.972, 0.972, 0.93, anillo, Math.PI / 2);
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      pieza('#cb7430', 0.89 * Math.sin(a), s * 0.309, 0.89 * Math.cos(a), 0.04, 0.014, 0.023, bola, 0, a);
    }
  }
  reunir(rueda, false);
  const lados = new T.Group();
  const veta = [-1, 1].map(s => new T.BoxGeometry(0.35, 0.045, 0.028).rotateZ(s * 0.695));
  for (let i = 0; i < VUELTA; i++) {
    for (const lado of [-1, 1]) {
      const a = Math.PI / 2 - (i + 0.5 + lado / 4) * PASO;
      for (const s of [-1, 1]) {
        const forma = veta[s * lado < 0 ? 1 : 0];
        pieza('#ac5e27', Math.sin(a), s * 0.106, -Math.cos(a), 1, 1, 1, forma, 0, -a);
        pieza('#f9b753', 1.01 * Math.sin(a), s * 0.106 + 0.023, -1.01 * Math.cos(a), 1, 1, 1.05, forma, 0, -a);
      }
    }
  }
  reunir(lados, false);
  rueda.add(lados);
  const relieve = (lados.children[0] as T.Mesh).geometry;
  const vertices = relieve.attributes.position.count / VUELTA;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 32);
  function hacerCara(puntas: number) {
    const cara = new T.Group();
    pieza('#aa5828', 0, 0, 0, 0.51, 0.018, 0.51, disco);
    pieza('#ffca62', 0, 0.012, 0, 0.399, 0.019, 0.399, disco);
    for (const r of [0.71, 0.79]) pieza('#b26529', 0, 0, 0, r, r, 0.34, anillo, Math.PI / 2);
    for (let i = 0; i < puntas; i++) {
      const a = i * 2 * Math.PI / puntas;
      for (const [r, w, h] of [[0.479, 0.193, 0.394], [0.483, 0.094, 0.25]]) {
        const tallado = w > 0.1;
        pieza(tallado ? '#a65726' : '#ffcc66', r * Math.sin(a), tallado ? 0.008 : 0.025, r * Math.cos(a),
          w, 0.03, h, bola, 0, a);
      }
    }
    reunir(cara, false);
    return cara;
  }
  const cara = hacerCara(puntas);
  const reverso = puntas === puntasDebajo ? cara.clone() : hacerCara(puntasDebajo);
  cara.position.y = 0.31;
  reverso.position.y = -0.31;
  reverso.rotation.x = Math.PI;
  rueda.add(cara, reverso);
  for (const g of [perfil, anillo, disco, ...veta]) g.dispose();
  return {
    rueda, cara, reverso,
    trenzar(n: number) { relieve.setDrawRange(0, n * vertices); },
  };
}
