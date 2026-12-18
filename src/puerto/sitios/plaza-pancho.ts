import * as T from 'three';
import { RESTINGA } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { ANCHO_VEREDA, BAJIO, PANCHO, PERGOLAS, bordeVereda } from './restinga-plano';

const claro = '#e5d6bd', madera = '#915435', basalto = '#51474a', acero = '#53595a';

/** Interpretación en miniatura del homenaje al mero del mar de las Calmas.
 * El cuerpo entero atraviesa la piedra, con la boca vuelta a la avenida. */
function homenaje(t: Taller, piedra: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja } } = t;
  const { x, z } = PANCHO;
  const superficies: T.Mesh[] = [];
  pieza(caja, claro, x, 0.061, z, 1.48, 0.122, 1.262);
  pieza(caja, '#b9a489', x, 0.144, z, 1.338, 0.064, 1.128);
  const gris = (u: number, y: number, w: number, h: number, d: number) => {
    superficies.push(superficie(caja, piedra, x + u, y, z, w, h, d, 1.76));
  };
  gris(0, 0.735, 1.136, 1.16, 0.662);
  gris(0, 2.463, 1.136, 0.44, 0.662);
  gris(-0.49, 1.77, 0.156, 0.98, 0.662);
  gris(0.502, 1.77, 0.132, 0.98, 0.662);
  pieza(caja, '#b29f86', x - 0.471, 1.407, z - 0.326, 0.208, 2.564, 0.217);
  pieza(caja, '#857666', x + 0.514, 1.395, z + 0.153, 0.302, 2.57, 0.677, 0, 0.395);
  pieza(caja, '#736e64', x, 0.886, z - 0.336, 0.546, 0.294, 0.058);
  for (const y of [0.813, 0.911]) pieza(caja, claro, x, y, z - 0.372, 0.346, 0.029, 0.026);
  const pez = new T.Group();
  const molde = tallerDePiezas();
  const bronce = '#9b754a', patina = '#688374', brillo = '#e4b674';
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const fundir = (color: string, a: number, b: number, c: number, l: number, h: number, d: number, rumbo = 0, giro = 0) =>
    molde.pieza(color, a, b, c, l, h, d, redondo, 0, rumbo, giro);
  // El perfil se estrecha en el pedúnculo y vuelve a ensancharse en la
  // aleta caudal. Cejas, escamas, labios y radios sobresalen del bronce.
  const cuerpo = new T.LatheGeometry([
    [-0.953, 0.007], [-0.858, 0.125], [-0.724, 0.137], [-0.54, 0.231], [-0.264, 0.31],
    [-0.043, 0.338], [0.23, 0.337], [0.376, 0.321], [0.524, 0.269], [0.62, 0.211],
    [0.714, 0.144], [0.752, 0.108], [0.773, 0.017],
  ].map(([a, r]) => new T.Vector2(r, a)), 18);
  cuerpo.rotateZ(-Math.PI / 2);
  molde.pieza(bronce, 0, -0.02, 0, 1, 1.046, 0.856, cuerpo);
  cuerpo.dispose();
  fundir('#b7884c', 0.591, -0.161, 0, 0.576, 0.168, 0.443, 0, 0.124);
  fundir('#442e21', 0.689, -0.071, 0, 0.314, 0.108, 0.4, 0, 0.019);
  fundir(brillo, 0.703, -0.031, 0, 0.234, 0.061, 0.428, 0, -0.21);
  fundir(brillo, 0.682, -0.144, 0, 0.423, 0.069, 0.467, 0, 0.156);
  fundir(patina, -1.02, -0.013, 0, 0.483, 0.541, 0.096);
  fundir(brillo, -1.117, -0.013, 0, 0.341, 0.548, 0.044);
  for (let i = -4; i <= 4; i++) {
    fundir(bronce, -1.043 + i * i * 0.0044, -0.013 + 0.0382 * i, 0,
      0.414 - i * i * 0.008, 0.098, 0.113, 0, -i * 0.159);
  }
  for (let i = 0; i < 10; i++) {
    fundir(i % 2 ? patina : bronce, -0.596 + i * 0.108, 0.206 + 0.129 * Math.sin(i * 0.275), 0,
      0.151, 0.146, 0.066, 0, 0.571);
  }
  for (const lado of [-1, 1]) {
    fundir(patina, 0.469, 0.112, lado * 0.206, 0.231, 0.145, 0.117, 0, -0.27);
    fundir(brillo, 0.496, 0.094, lado * 0.223, 0.136, 0.133, 0.105);
    fundir('#2d372d', 0.512, 0.099, lado * 0.257, 0.093, 0.096, 0.067);
    fundir('#ffe7ac', 0.531, 0.122, lado * 0.281, 0.028, 0.027, 0.024);
    fundir('#735132', 0.223, 0.019, lado * 0.26, 0.18, 0.434, 0.101, 0, 0.154);
    fundir('#be9359', 0.266, -0.012, lado * 0.262, 0.197, 0.427, 0.105, 0, 0.199);
    fundir(patina, -0.062, -0.141, lado * 0.311, 0.453, 0.194, 0.079, lado * 0.334, 0.321);
    for (let i = 0; i < 4; i++) {
      fundir(brillo, -0.078, -0.085 - 0.034 * i, lado * 0.333, 0.328, 0.022, 0.035,
        lado * 0.322, 0.193 + i * 0.089);
    }
    for (let i = 0; i < 11; i++) {
      const a = i * 0.061 - 0.545;
      fundir(i % 3 ? '#c29c66' : patina, a, 0.038 + 0.11 * Math.sin(i * 2.441), lado * (0.273 - 0.312 * a * a),
        0.082, 0.062, 0.03);
    }
  }
  fundir(patina, -0.033, -0.389, 0, 0.202, 0.278, 0.12);
  molde.reunir(pez);
  redondo.dispose();
  const m = pez.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  m.material.roughness = 0.375;
  m.material.metalness = 0.28;
  pez.position.set(x, 1.788, z - 0.142);
  pez.rotation.y = Math.PI / 2 - 0.11;
  t.escena.add(pez);
  superficies.push(m);
  return { hito: { nombre: RESTINGA.pancho.nombre, superficies }, metal: m.material };
}

function sombra(t: Taller) {
  const { pieza, formas: { caja, esfera, poste } } = t;
  for (const x of PERGOLAS) {
    const lado = Math.sign(PANCHO.x - x);
    for (const dz of [-1, 1]) {
      pieza(caja, madera, x, 1.103, 4.82 + dz, 0.127, 2.206, 0.13);
      pieza(caja, madera, x, 2.094, 4.82 + dz, 1.75, 0.128, 0.13);
    }
    for (const dx of [-0.62, 0.62]) pieza(caja, '#79482f', x + dx, 2.201, 4.82, 0.098, 0.119, 2.79);
    for (let j = 0; j < 17; j++) {
      pieza(caja, j % 3 ? '#bf8250' : '#d49b69', x, 2.302, 3.494 + j * 0.166, 1.821, 0.102, 0.104);
    }
    for (const dz of [-0.668, 0.668]) {
      pieza(caja, acero, x, 0.209, 4.82 + dz, 0.392, 0.418, 0.088);
      pieza(caja, acero, x - lado * 0.197, 0.615, 4.82 + dz, 0.052, 0.483, 0.071, 0, 0, lado * 0.134);
    }
    for (let i = 0; i < 3; i++) {
      pieza(caja, madera, x + (i - 1) * 0.158, 0.417, 4.82, 0.139, 0.066, 1.67);
      pieza(caja, madera, x - lado * (0.157 + i * 0.015), 0.539 + 0.121 * i, 4.82, 0.056, 0.098, 1.67);
    }
    const a = x - 1.669 * lado;
    pieza(caja, basalto, a, 0.077, 4.61, 1.18, 0.152, 2.21);
    pieza(poste, '#826451', a, 1.218, 4.677, 0.21, 2.435, 0.21);
    for (let k = 0; k < 10; k++) {
      const ang = k * 2.39, b = 0.4 + (k % 3) * 0.18;
      pieza(esfera, ['#697d45', '#4b7042', '#386544'][k % 3], a + Math.cos(ang) * b * 0.674,
        2.652 + Math.sin(ang * 3) * 0.287, 4.66 + Math.sin(ang) * b, 0.704, 0.532, 0.74);
    }
  }
}

/** Secciones de ancho constante en Z. El tramo sinuoso y los dos
 * encuentros con la cota del paseo comparten el perfil de las colisiones. */
function vereda(t: Taller, piedra: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja } } = t;
  const { oeste, este, z, y, pie, inicio } = BAJIO;
  const ancho = ANCHO_VEREDA;
  const suelo = new T.MeshStandardMaterial({ color: '#d3b68d', roughness: 0.94 });
  const tramo = pie - inicio;
  superficie(caja, suelo, oeste, y / 2 - 0.07, (inicio + pie) / 2, ancho,
    0.14, Math.hypot(tramo, y) + 0.045, 2, Math.atan(-y / tramo));
  pieza(caja, '#d3b68d', oeste - ancho / 4, y - 0.12, z, ancho / 2, 0.24, ancho);
  // Desnivel al este en X. El tramo se une a la cara del muelle de hormigón.
  const largo = -19 - este;
  pieza(caja, '#d3b68d', este + largo / 2, y / 2 - 0.077, z, Math.hypot(largo, y) + 0.46,
    0.153, ancho, 0, 0, Math.atan(-y / largo));
  const vertices: number[] = [];
  for (let j = 0; j < 32; j++) {
    const paso = (este - oeste) / 32;
    const a = oeste + j * paso, b = a + paso;
    const za = bordeVereda(a), zb = bordeVereda(b), r = ancho / 2;
    vertices.push(a, y, za - r, a, y, za + r, b, y, zb - r, b, y, zb - r, a, y, za + r, b, y, zb + r);
    for (const lado of [-1, 1]) {
      const giro = -Math.atan((zb - za) / paso), l = Math.hypot(paso, zb - za);
      pieza(caja, lado === 1 ? '#937d65' : '#ac9275', (a + b) / 2, y - 0.117,
        (za + zb) / 2 + lado * r, l + 0.024, 0.288, 0.073, 0, giro);
    }
    if (j % 2 === 1) pieza(caja, '#baa183', a, y + 0.002, za, 0.011, 0.009, ancho);
  }
  const cinta = new T.BufferGeometry();
  cinta.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  cinta.computeVertexNormals();
  const plana = new T.Mesh(cinta, suelo);
  plana.receiveShadow = true;
  t.escena.add(plana);
  // El fondo y las caras laterales evitan que la vereda flote sobre los surcos.
  pieza(caja, basalto, oeste, y - 0.418, inicio + 1.21, ancho - 0.01, 0.739, 2.71);
  superficie(caja, piedra, este + largo / 2, y - 0.17, z, largo + 0.45, 0.339, ancho - 0.056, 2.27);
  return { hito: { nombre: RESTINGA.vereda.nombre, superficies: [plana] }, suelo };
}

export function plazaPancho(t: Taller) {
  const { pieza, superficie, formas: { caja } } = t;
  const piedra = t.materiales.basalto.clone();
  piedra.color.set('#cdc2b0');
  const granito = t.materiales.cal.clone();
  granito.color.set('#bcb7ad');
  const pavimento = t.materiales.cal.clone();
  pavimento.color.set('#e5dfd1');
  const solera = new T.BoxGeometry(1, 1, 1, 14, 1, 10);
  superficie(solera, pavimento, -25.08, -0.084, 5.44, 9.84, 0.168, 3.48, 3.15);
  solera.dispose();
  pieza(caja, basalto, -25.08, -0.739, 5.44, 9.84, 1.25, 3.48);
  for (let i = 1; i < 10; i++) pieza(caja, '#c7baa6', -25.08, 0.002, 3.69 + i * 0.342, 9.84, 0.006, 0.014);
  for (let k = 0; k < 10; k++) for (let i = 0; i < 14; i++)
    pieza(caja, '#c7baa6', -29.91 + i * 0.694 + (k % 2) * 0.347, 0.002, 3.861 + k * 0.342, 0.011, 0.006, 0.34);
  for (const [a, b] of [[-30, BAJIO.oeste - 0.828], [BAJIO.oeste + 0.828, -20.16]]) {
    pieza(caja, basalto, (a + b) / 2, 0.191, 7.09, b - a, 0.403, 0.192);
    pieza(caja, claro, (a + b) / 2, 0.437, 7.09, b - a, 0.089, 0.219);
  }
  for (const x of [-29.898, -20.211]) {
    pieza(caja, basalto, x, 0.191, 5.322, 0.187, 0.404, 3.472);
    pieza(caja, claro, x, 0.437, 5.322, 0.222, 0.089, 3.472);
  }
  sombra(t);
  const pancho = homenaje(t, granito);
  const bajio = vereda(t, piedra);
  return { hitos: [pancho.hito, bajio.hito], recortables: [piedra, granito, pavimento, pancho.metal, bajio.suelo] };
}
