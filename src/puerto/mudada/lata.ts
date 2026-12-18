import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos } = Math;
const acero = '#bfdadf', negro = '#242331', oro = '#ffb22f', crema = '#fff2bf';
const goma = '#302630', mitad = PI / 2;

/** Bordes plegados de la lata. En la esquina el radio es el mismo
 * en los tres ejes aunque la pieza sea más larga que ancha. */
function molde(w: number, h: number, d: number, r: number) {
  const geo = new T.BoxGeometry(1, 1, 1, 3, 3, 3);
  const p = geo.attributes.position, n = geo.attributes.normal;
  const normal = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i);
    const v = (s: number) => Math.abs(s) > 0.4 ? Math.sign(s) : 0;
    normal.set(v(a), v(b), v(c)).normalize();
    n.setXYZ(i, normal.x, normal.y, normal.z);
    p.setXYZ(i, Math.sign(a) * (w / 2 - r) + normal.x * r,
      Math.sign(b) * (h / 2 - r) + normal.y * r, Math.sign(c) * (d / 2 - r) + normal.z * r);
  }
  return geo;
}

/** Cabina pintada y caja de sardinas abierta. Las chapas de refresco
 * que hacen de ruedas giran sobre dos ejes independientes de la caja. */
export function camionDeLata(amigo = false) {
  const carro = new T.Group(), chasis = new T.Group();
  carro.add(chasis);
  const { pieza, reunir, bola } = tallerDePiezas();
  const cabina = amigo ? '#05a4ae' : '#ec4224', caja = amigo ? '#e57730' : '#168892';
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const suave = new T.IcosahedronGeometry(0.5, 1);
  function chapa(color: string, x: number, y: number, z: number, w: number, h: number, d: number, r: number) {
    const g = molde(w, h, d, r);
    pieza(color, x, y, z, 1, 1, 1, g);
    g.dispose();
  }
  pieza(negro, 0, 0.292, 0, 1.074, 0.211, 2.094);
  chapa(cabina, 0, 0.535, -0.624, 1.37, 0.532, 1.048, 0.148);
  chapa('#244557', 0, 0.994, -0.517, 1.168, 0.532, 0.678, 0.107);
  pieza('#77b0b3', 0, 1.031, -0.858, 0.952, 0.323, 0.035);
  pieza(acero, -0.328, 1.019, -0.879, 0.054, 0.355, 0.012, undefined, 0, 0, -0.291);
  chapa(cabina, 0, 1.247, -0.523, 1.324, 0.176, 0.876, 0.079);
  chapa(oro, 0, 1.339, -0.523, 1.004, 0.042, 0.661, 0.019);
  // Pez en relieve en la tapa y rejilla del radiador.
  pieza('#1a5561', 0.041, 1.37, -0.522, 0.57, 0.056, 0.283, suave);
  for (const l of [-1, 1])
    pieza('#175765', -0.269, 1.367, -0.522 + 0.062 * l, 0.251, 0.053, 0.121, bola, 0, l * 0.66);
  pieza(crema, 0.192, 1.397, -0.483, 0.053, 0.021, 0.053, tubo);
  pieza(negro, 0, 0.553, -1.153, 0.543, 0.208, 0.027);
  for (let i = -2; i <= 2; i++) pieza(acero, i * 0.102, 0.549, -1.175, 0.037, 0.213, 0.028);
  chapa(acero, 0, 0.317, -1.118, 1.399, 0.123, 0.163, 0.051);
  pieza(caja, 0, 0.47, 0.539, 1.36, 0.113, 1.404);
  for (let i = 0; i < 7; i++) pieza('#8aa8a6', i * 0.177 - 0.531, 0.532, 0.56, 0.095, 0.017, 1.159);
  for (const l of [-1, 1]) {
    const x = l * 0.601;
    for (const z of [-0.815, -0.225]) pieza(cabina, x * 0.901, 0.993, z, 0.098, 0.503, 0.086);
    pieza(oro, x * 0.743, 0.574, -1.154, 0.245, 0.075, 0.245, tubo, mitad);
    pieza(crema, x * 0.743, 0.574, -1.197, 0.181, 0.062, 0.181, tubo, mitad);
    pieza(negro, x * 1.168, 0.956, -0.749, 0.287, 0.039, 0.038);
    pieza(acero, x * 1.35, 0.989, -0.754, 0.113, 0.184, 0.09, suave);
    pieza(negro, x, 0.258, 0.672, 0.179, 0.426, 0.608);
    chapa(caja, x * 1.083, 0.674, 0.526, 0.111, 0.431, 1.444, 0.043);
    pieza(oro, x * 1.166, 0.691, 0.527, 0.017, 0.087, 1.374);
    pieza(acero, x * 1.082, 0.891, 0.517, 0.122, 0.062, 1.421);
    for (const z of [-0.159, 1.203]) pieza(acero, x * 1.078, 0.704, z, 0.128, 0.414, 0.071);
    pieza('#ab302a', x * 0.907, 0.423, 1.237, 0.179, 0.114, 0.058);
  }
  for (const z of [-0.156, 1.184]) {
    chapa(caja, 0, 0.697, z, 1.296, 0.407, 0.113, 0.044);
    pieza(acero, 0, 0.899, z, 1.341, 0.066, 0.124);
  }
  pieza(crema, 0, 0.69, 1.249, 0.691, 0.266, 0.038);
  pieza(cabina, 0.046, 0.69, 1.278, 0.37, 0.145, 0.068, suave);
  for (const l of [-1, 1]) pieza(cabina, -0.177, 0.69 + l * 0.035, 1.278, 0.14, 0.082, 0.057, bola, 0, 0, -l * 0.64);
  pieza(acero, 0, 0.293, 1.197, 1.385, 0.098, 0.133);
  reunir(chasis);
  const pintura = (chasis.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
  pintura.metalness = 0.165;
  pintura.roughness = 0.365;

  const ruedas: T.Group[] = [];
  for (const z of [-0.705, 0.727]) for (const lado of [-1, 1]) {
    const rueda = new T.Group();
    rueda.position.set(lado * 0.663, 0.294, z);
    pieza(goma, 0, 0, 0, 0.585, 0.211, 0.585, tubo, 0, 0, mitad);
    pieza(acero, lado * 0.096, 0, 0, 0.392, 0.099, 0.392, tubo, 0, 0, mitad);
    pieza(oro, lado * 0.134, 0, 0, 0.317, 0.069, 0.317, tubo, 0, 0, mitad);
    pieza(negro, lado * 0.165, 0, 0, 0.119, 0.059, 0.119, tubo, 0, 0, mitad);
    for (let j = 0; j < 5; j++) {
      const a = j * 2 * PI / 5;
      pieza('#ac4d24', lado * 0.168, 0.116 * sin(a), 0.116 * cos(a), 0.036, 0.021, 0.036, tubo, 0, 0, mitad);
      pieza('#53433b', lado * 0.047, 0.289 * sin(a), 0.289 * cos(a), 0.101, 0.042, 0.023, undefined, -a);
    }
    reunir(rueda);
    rueda.rotation.order = 'YXZ';
    carro.add(rueda);
    ruedas.push(rueda);
  }
  tubo.dispose();
  suave.dispose();
  return { carro, chasis, ruedas };
}

/** Huecos en la caja, también en el juguete que queda en la mesa. */
export const HUECOS = [[-0.276, 0.255], [0.289, 0.249], [0.013, 0.827]] as const;

export function cesta(i: number) {
  const grupo = new T.Group();
  const { pieza, reunir } = tallerDePiezas();
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const suave = new T.IcosahedronGeometry(0.5, 1);
  for (let j = 0; j < 7; j++) {
    const d = 0.558 + 0.034 * j;
    pieza(j % 2 ? '#a65731' : '#df9341', 0, 0.036 + j * 0.067, 0, d, 0.071, d, tubo);
  }
  for (let j = 0; j < 12; j++) {
    const a = j * PI / 6;
    pieza('#ffd06b', 0.338 * sin(a), 0.245, 0.338 * cos(a), 0.041, 0.435, 0.04, undefined, 0.22, a);
  }
  if (i === 0) {
    pieza('#ca3955', 0, 0.531, 0, 0.394, 0.843, 0.399, tubo, 0, 0, mitad);
    for (const x of [-0.291, 0.291]) pieza(crema, x, 0.531, 0, 0.41, 0.068, 0.408, tubo, 0, 0, mitad);
  } else if (i === 1) {
    for (let j = 0; j < 8; j++)
      pieza(j % 2 ? '#e1c539' : '#b9c84e', 0.23 * cos(j * 2.4), 0.474 + 0.137 * (j % 2),
        0.214 * sin(j * 2.4), 0.264, 0.276, 0.26, suave);
  } else {
    pieza('#fffcdf', 0, 0.62, 0, 0.614, 0.097, 0.59, tubo);
    pieza('#3986b2', 0, 0.535, 0, 0.561, 0.179, 0.561, tubo);
    pieza('#335969', 0, 0.702, 0, 0.148, 0.109, 0.148, tubo);
  }
  reunir(grupo);
  tubo.dispose();
  suave.dispose();
  return grupo;
}
