import * as T from 'three';
import { tallerDePiezas } from '../piezas';

/** Tablas y tapete de la mesa de trabajo. El pespunte se queda fuera del
 * área en la que se eligen las piedras. */
export function tablero() {
  const grupo = new T.Group();
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const fondo = new T.BoxGeometry(1, 1, 1, 7, 3, 1);
  for (let i = -9; i <= 9; i++) {
    pieza(i % 2 ? '#b2734a' : '#ae623d', 0, i * 1.41, -5.917, 41, 1.389, 0.4, fondo);
    for (let j = 0; j < 4; j++)
      pieza(
        '#975432',
        9.61 * Math.cos(2.237 * i + j),
        i * 1.41 - 0.581 + 0.327 * j,
        -5.713,
        6.36,
        0.018,
        0.012,
        cubo,
        0,
        0,
        0.011 * Math.sin(j),
      );
  }
  reunir(grupo, false);
  const tapete = new T.Group();
  pieza('#193f43', 0, 0, -5.575, 17.92, 12.783, 0.278, fondo);
  pieza('#336560', 0, 0, -5.397, 17.728, 12.628, 0.094, fondo);
  for (const s of [-1, 1]) {
    for (let i = -19; i <= 19; i++) pieza('#dfa96a', i * 0.43, s * 6.047, -5.339, 0.253, 0.039, 0.027);
    for (let i = -13; i <= 13; i++) pieza('#dfa96a', s * 8.533, i * 0.44, -5.339, 0.039, 0.251, 0.027);
    for (const a of [-1, 1]) pieza('#d49241', s * 8.537, a * 6.067, -5.286, 0.215, 0.215, 0.139, bola);
  }
  reunir(tapete, false);
  grupo.add(tapete);
  // El fondo está detrás de la maqueta, a otra escala que las
  // bandejas. Las sombras de contacto se resuelven en cada soporte.
  grupo.traverse(o => {
    o.receiveShadow = false;
  });
  return { grupo, tapete };
}

export function bandeja() {
  const grupo = new T.Group();
  const { pieza, reunir, cubo } = tallerDePiezas();
  const fondo = new T.Group(),
    marco = new T.Group(),
    punta = new T.Group();
  pieza('#573a33', 0, -0.076, 0, 2.185, 2.092, 0.218);
  pieza('#be7a4c', 0, 0, 0.114, 2.166, 2.047, 0.203);
  pieza('#5f4032', 0, 0, 0.23, 1.961, 1.839, 0.063);
  pieza('#39726b', 0, 0, 0.276, 1.843, 1.737, 0.046);
  reunir(fondo, false);
  for (const s of [-1, 1]) {
    pieza('#ffcd56', 0, s * 0.991, 0.254, 2.176, 0.118, 0.123);
    pieza('#ffcd56', s * 1.048, 0, 0.254, 0.101, 1.949, 0.121);
  }
  reunir(marco, false);
  for (const s of [-1, 1]) pieza('#fff8c6', s * 0.115, 1.235, 0.47, 0.36, 0.136, 0.092, cubo, 0, 0, s * 0.698);
  reunir(punta, false);
  grupo.add(fondo, marco, punta);
  return {
    grupo,
    marcar(activa: boolean, t: number) {
      marco.visible = punta.visible = activa;
      punta.position.y = 0.054 * Math.cos(t * 6);
    },
  };
}
