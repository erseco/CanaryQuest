import * as T from 'three';
import { INMERSION, LENTE, LENTES, proyectarAgua, type Foto } from '../sistemas/Fotosub';
import { tallerDePiezas } from './piezas';
import { pezDeLaBocana } from './peces';

const turquesa = '#13a6ac', mar = '#075590', goma = '#182638';
const laton = '#d19a3a', sol = '#ffd043', blanco = '#f9f2d8';
const mitad = Math.PI / 2;

export function vestuario(sala: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const aro = new T.TorusGeometry(0.432, 0.065, 6, 25);
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  // Riel de neoprenos y ganchos. Mangas y perneras cuelgan a distinta altura.
  pieza(goma, -2.626, 2.71, -2.56, 0.081, 2.23, 0.081, cilindro, 0, 0, mitad);
  for (const x of [-3.61, -1.63]) pieza(goma, x, 2.71, -2.75, 0.081, 0.083, 0.54);
  for (const [i, x] of [-3.087, -2.153].entries()) {
    const color = i ? '#ed663a' : turquesa, z = -2.579;
    pieza(blanco, x, 2.618, z, 0.26, 0.26, 0.199, aro);
    pieza(goma, x, 1.91, z, 0.489, 1.05, 0.254, cilindro);
    pieza(goma, x, 2.23, z, 0.731, 0.43, 0.274, redondo);
    pieza(color, x, 2.351, z, 0.35, 0.174, 0.23, cilindro);
    pieza(blanco, x, 1.903, z + 0.132, 0.021, 0.879, 0.017);
    for (const l of [-1, 1]) {
      pieza(goma, x + l * 0.314, 1.861, z + 0.038, 0.159, 0.929, 0.154, cilindro, -0.142, 0, 0.121 * l);
      pieza(color, x + l * 0.318, 2.113, z + 0.088, 0.105, 0.363, 0.069, redondo);
      pieza(color, x + l * 0.356, 1.491, z + 0.084, 0.177, 0.064, 0.17, cilindro, -0.14);
      pieza(goma, x + l * 0.14, 0.953, z, 0.208, 1.067, 0.195, cilindro, 0.03, 0, 0.078 * l);
      pieza(color, x + l * 0.157, 0.736, z + 0.069, 0.148, 0.286, 0.066, redondo);
    }
  }

  // Ojo de buey, cielo y reflejos en el cristal.
  pieza(laton, 2.531, 2.074, -2.9, 1.385, 1.385, 1.13, aro);
  pieza('#85dbeb', 2.531, 2.074, -2.914, 1.132, 0.061, 1.132, cilindro, mitad);
  pieza('#fff7ca', 2.729, 2.287, -2.874, 0.304, 0.025, 0.304, cilindro, mitad);
  for (let i = 0; i < 12; i++) {
    const u = i * Math.PI / 6;
    pieza(blanco, 2.531 + 0.6 * Math.cos(u), 2.074 + 0.6 * Math.sin(u), -2.826, 0.06, 0.067, 0.06, bola);
  }
  for (const x of [1.777, 2.49, 3.202]) {
    const z = -2.467;
    pieza('#b4cbd2', x, 0.865, z, 0.49, 1.266, 0.49, cilindro);
    pieza('#d3e2e4', x, 1.439, z, 0.485, 0.537, 0.486, redondo);
    for (const y of [0.19, 0.682, 1.235])
      pieza(goma, x, y, z, 0.535, y < 0.3 ? 0.298 : 0.122, 0.535, cilindro);
    pieza(x < 2 ? turquesa : sol, x, 1.063, z, 0.503, 0.167, 0.503, cilindro);
    pieza(laton, x, 1.728, z, 0.141, 0.211, 0.141, cilindro);
    pieza('#b7c8c1', x, 1.83, z, 0.096, 0.326, 0.096, cilindro, 0, 0, mitad);
    pieza(goma, x + 0.174, 1.83, z, 0.169, 0.128, 0.169, cilindro, 0, 0, mitad);
  }
  // Banco bajo las tres copias. Entre los equipos queda libre el pasillo.
  pieza('#8c583f', 0, 0.507, -2.491, 2.32, 0.145, 0.905);
  for (const x of [-0.982, 0.982]) pieza(goma, x, 0.25, -2.491, 0.131, 0.5, 0.48);
  for (const x of [-0.917, 0, 0.917]) {
    pieza(laton, x, 2.212, -2.841, 0.884, 0.693, 0.156);
    pieza(blanco, x, 2.212, -2.751, 0.833, 0.651, 0.059);
    pieza(mar, x, 2.238, -2.71, 0.773, 0.557, 0.044);
    pieza(turquesa, x, 2.236, -2.683, 0.291, 0.291, 0.221, aro);
  }
  for (let j = 0; j < 4; j++) {
    const x = -3.49 + j * 0.348, z = -1.33 + j * 0.082;
    pieza(j < 2 ? sol : turquesa, x, 0.712, z, 0.309, 1.415, 0.066, undefined, -0.33);
    pieza(goma, x, 0.38, z + 0.19, 0.268, 0.666, 0.212, redondo, -0.33);
    pieza('#42607b', x, 0.244, z + 0.298, 0.201, 0.389, 0.061, redondo, -0.33);
    for (const l of [-1, 1]) pieza(goma, x + l * 0.131, 0.836, z, 0.031, 1.086, 0.094, undefined, -0.33);
  }
  pieza('#0e4068', -2.68, 0.015, -0.75, 2.1, 0.03, 2.58);
  reunir(sala);
  aro.dispose();
  cilindro.dispose();
  redondo.dispose();
}

/** Caja estanca amarilla con dos brazos articulados y cristales frontales. */
export function camaraSubmarina(mesa: T.Group, x: number, z: number) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 21);
  const carcasa = new T.Group();
  carcasa.position.set(x, 0.894, z);
  carcasa.rotation.y = -0.317;
  mesa.add(carcasa);
  pieza(mar, 0, 0.021, 0, 1.674, 0.041, 1.09);
  pieza(goma, 0, 0.111, 0, 1.38, 0.108, 0.505);
  pieza('#ffb224', 0, 0.429, -0.016, 0.888, 0.574, 0.454);
  pieza(sol, 0, 0.458, 0.073, 0.93, 0.522, 0.397);
  pieza(goma, 0, 0.73, 0, 0.336, 0.18, 0.219);
  pieza('#ed462d', -0.315, 0.754, -0.043, 0.166, 0.11, 0.164, cilindro);
  for (const [i, color] of [goma, '#8aabb7', goma, '#1b5677', '#139aaf'].entries()) {
    const d = 0.558 - 0.055 * i;
    pieza(color, 0, 0.423, 0.296 + i * 0.058, d, 0.071, d, cilindro, mitad);
  }
  pieza('#cef7f1', -0.049, 0.478, 0.57, 0.156, 0.097, 0.04, bola, 0, 0, 0.613);
  for (const l of [-1, 1]) {
    const a = l * 0.63;
    pieza(goma, a, 0.449, 0, 0.127, 0.633, 0.149, cilindro);
    pieza(turquesa, a, 0.426, 0, 0.154, 0.418, 0.165, cilindro);
    pieza(goma, a, 0.77, 0, 0.206, 0.206, 0.201, bola);
    pieza(goma, a + l * 0.106, 0.936, 0, 0.072, 0.418, 0.068, cilindro, 0, 0, -l * 0.558);
    pieza(goma, a + l * 0.211, 1.102, 0, 0.129, 0.132, 0.138, bola);
    pieza(goma, a + l * 0.068, 1.187, 0, 0.069, 0.364, 0.072, cilindro, 0, 0, l * 1.037);
    pieza('#264159', l * 0.521, 1.277, 0.067, 0.344, 0.336, 0.344, cilindro, mitad - 0.19);
    pieza('#ffb224', l * 0.521, 1.309, 0.219, 0.351, 0.06, 0.351, cilindro, mitad - 0.19);
    pieza('#fff3bc', l * 0.521, 1.314, 0.261, 0.295, 0.053, 0.292, cilindro, mitad - 0.19);
  }
  reunir(carcasa);
  cilindro.dispose();
}

/** Copias en relieve. Se colocan de izquierda a derecha por orden de toma.
 * Al tocar un marco se abre el instante completo, con el fondo y la luz. */
export function revelar(pared: T.Group, fotos: Foto[]) {
  for (let i = pared.children.length; i < fotos.length; i++) {
    const { especie, t, x, v } = fotos[i];
    const pez = pezDeLaBocana(especie), marco = new T.Group(), copia = new T.Group();
    pez.actualizar(t);
    const pos = pez.grupo.position;
    const escala = 0.773 / LENTES[LENTE[especie]];
    copia.position.set(pos.x - x, proyectarAgua(pos.y, pos.z) - v, 0);
    pos.setScalar(0);
    copia.rotation.x = INMERSION;
    copia.add(pez.grupo);
    marco.position.set((i - 1) * 0.917, 2.238, -2.585);
    marco.scale.set(escala, escala, 0.038);
    const { pieza, reunir } = tallerDePiezas();
    pieza('#137489', 0, 0, -1.65, 0.774 / escala, 0.558 / escala, 0.22);
    reunir(marco, false);
    marco.add(copia);
    pared.add(marco);
  }
}
