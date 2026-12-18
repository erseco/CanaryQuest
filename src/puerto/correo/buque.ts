import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { persona } from '../persona';
import { VUELTAS } from '../../sistemas/Correo';

const negro = '#252b39', hierro = '#484355', cal = '#fff2ce', madera = '#9b5531';
const ocre = '#eca13c', rojo = '#bc3b2b', cristal = '#18617c';
const { PI, sin, cos, abs, sqrt } = Math;
const mitad = PI / 2;
const manga = (f: number) => 0.936 * sqrt(Math.max(0, 1 - abs(f) ** 3)) * (1 - 0.124 * f);
const arrufo = (f: number) => 0.157 * f ** 4;

/** Bandas continuas de quilla a cubierta. Proa alta, popa redonda y
 * regala de madera. La línea de flotación queda en y = 0. */
function casco() {
  const bandas: [number, number, number, string][] = [
    [-0.702, 0.131, 0.799, rojo], [-0.144, 0.891, 0.924, rojo],
    [0.151, 0.961, 0.961, negro], [0.886, 1, 0.998, cal],
    [0.964, 1, 1, madera], [1.01, 1.01, 1, '#cf8548'], [1.01, 0, 1, cal],
  ];
  const seccion = (i: number, j: number, lado: number) => {
    const f = i / 18 - 1, [y, ancho, largo] = bandas[j];
    return [f * 5.056 * largo, y + arrufo(f), manga(f) * lado * ancho];
  };
  const vert: number[] = [], color: number[] = [];
  for (let j = 0; j < bandas.length - 1; j++) for (const l of [-1, 1]) {
    const c = new T.Color(bandas[j][3]);
    for (let i = 0; i < 36; i++) {
      const a = seccion(i, j, l), b = seccion(i + 1, j, l);
      const u = seccion(i + 1, j + 1, l), v = seccion(i, j + 1, l);
      if (l === 1) vert.push(...a, ...b, ...u, ...u, ...v, ...a);
      else vert.push(...a, ...v, ...u, ...u, ...b, ...a);
      for (let k = 0; k < 6; k++) color.push(c.r, c.g, c.b);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vert, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const buque = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.642 }));
  buque.castShadow = buque.receiveShadow = true;
  return buque;
}

/** Vapor mixto de la época de la casa de La Punta. El puente es abierto.
 * Los dos botes cuelgan de los pescantes de a bordo. */
export function correillo() {
  const grupo = new T.Group(), ancla = new T.Group(), cadena = new T.Group();
  const { pieza, bola, cubo, reunir } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const anillo = new T.TorusGeometry(0.419, 0.081, 6, 18);
  grupo.add(casco(), ancla, cadena);
  for (const l of [-1, 1]) {
    for (let i = -10; i <= 10; i++) {
      const f = i / 12, x = f * 5.056, z = l * manga(f);
      const y = 1.011 + arrufo(f);
      const giro = l * Math.atan2(manga(f - 0.012) - manga(f + 0.012), 0.12);
      pieza(ocre, x, y - 0.371, z, 0.151, 0.066, 0.151, poste, mitad, giro);
      pieza(cristal, x, y - 0.371, z + l * 0.019, 0.11, 0.067, 0.11, poste, mitad, giro);
      pieza(cal, x, y + 0.106, z, 0.029, 0.221, 0.029);
      pieza(cal, x, y + 0.213, z, 0.426 / cos(giro), 0.034, 0.034, cubo, 0, giro);
    }
    for (const x of [-3.43, 2.96]) {
      const a = x + 0.156;
      if (l === 1) {
        pieza(madera, a, 2.586, 0, 0.098, 3.147, 0.093, poste, 0, 0, 0.034);
        pieza(ocre, a - 0.055, 4.161, 0, 0.168, 0.171, 0.165, bola);
        pieza(madera, a, 3.37, 0, 0.047, 0.044, 1.838);
        pieza(negro, a - 0.041, 3.611, 0, 0.023, 1.082, 0.024);
      }
      pieza(madera, a - 0.041, 3.719, l * 0.431, 0.021, 1.103, 0.021, cubo, -l * 0.91);
      pieza('#554242', a, 2.211, l * 0.813, 0.024, 2.394, 0.024, cubo, 0.0904 * l);
      pieza('#57413d', a + l * 0.771, 2.6, 0, 0.029, 3.278, 0.029, cubo, 0, 0, 0.526 * l);
      pieza(cal, a + 0.449 * l, 1.804, 0, 0.066, 1.727, 0.067, cubo, 0, 0, -0.563 * l);
    }
    for (const z of [-0.691, 0.691]) {
      pieza(madera, 0.591 + l * 0.683, 2.311, z, 0.051, 0.701, 0.051);
    }
    for (const x of [-2.143, -1.019]) {
      pieza(cal, x, 2.057, 0.728 * l, 0.057, 0.42, 0.054, cubo, 0.352 * l);
      pieza(cal, x, 2.244, 0.845 * l, 0.044, 0.055, 0.325);
      pieza(negro, x, 2.069, l * 0.972, 0.025, 0.354, 0.027);
    }
    pieza(rojo, -1.593, 1.842, 0.939 * l, 2.226, 0.402, 0.501, bola);
    pieza(cal, -1.593, 1.928, 0.939 * l, 2.31, 0.317, 0.528, bola);
    pieza('#e7c47d', -1.593, 2.026, 0.939 * l, 1.712, 0.126, 0.366, bola);
    for (let i = -4; i <= 4; i++)
      pieza(cristal, -0.292 + i * 0.473, 1.433, 0.751 * l, 0.282, 0.263, 0.058);
    for (const x of [-2.576, 2.08]) {
      pieza(rojo, x, 1.617, 0.799 * l, 0.312, 0.312, 0.421, anillo);
      for (const u of [-1, 1]) pieza(cal, x + u * 0.123, 1.617, 0.803 * l, 0.072, 0.067, 0.085);
    }
  }
  pieza('#54413e', -0.135, 4.067, 0, 6.393, 0.021, 0.021);
  for (let i = 0; i < 6; i++)
    pieza([rojo, cal, cristal][i % 3], 1.302 + i * 0.222, 3.945, 0,
      0.196, 0.246, 0.028, cubo, 0, 0, 0.194);
  pieza(cal, -0.302, 1.427, 0, 4.846, 0.814, 1.49);
  pieza(madera, -0.302, 1.881, 0, 5.061, 0.129, 1.747);
  pieza(cal, -0.302, 1.781, 0, 5.063, 0.122, 1.745);
  pieza(negro, -0.302, 1.837, 0, 5.073, 0.05, 1.76);
  pieza(cal, 0.583, 2.688, 0, 1.739, 0.138, 1.686);
  pieza(ocre, 0.583, 2.778, 0, 1.769, 0.054, 1.702);
  pieza(madera, 1.338, 2.097, 0, 0.091, 0.311, 1.451);
  for (const z of [-0.7, 0.7]) {
    pieza(madera, 0.637, 2.065, z, 1.413, 0.238, 0.06);
    pieza(ocre, 0.637, 2.188, z, 1.431, 0.045, 0.066);
    for (const x of [0.262, 0.616, 0.97]) pieza('#905127', x, 2.412, z, 0.04, 0.427, 0.04);
  }
  for (const x of [-3.922, 3.817]) {
    pieza(hierro, x, 1.18, 0, 0.921, 0.237, 0.749);
    pieza('#ebaf6b', x, 1.302, 0, 0.932, 0.042, 0.757);
    for (let i = -2; i <= 2; i++) pieza(madera, x + i * 0.172, 1.328, 0, 0.021, 0.014, 0.758);
  }
  pieza(ocre, -0.812, 2.628, 0, 0.578, 1.718, 0.578, poste, 0, 0, 0.119);
  pieza(negro, -0.907, 3.427, 0, 0.599, 0.326, 0.599, poste, 0, 0, 0.119);
  pieza('#161822', -0.929, 3.599, 0, 0.483, 0.053, 0.483, poste, 0, 0, 0.119);
  for (const l of [-1, 1]) {
    pieza(rojo, -0.107, 2.353, 0.428 * l, 0.215, 0.635, 0.212, poste);
    pieza(cal, -0.068, 2.657, 0.428 * l, 0.307, 0.324, 0.311, poste, 0, 0, mitad);
    pieza(rojo, 0.106, 2.657, 0.428 * l, 0.249, 0.028, 0.249, poste, 0, 0, mitad);
  }
  pieza(ocre, 4.174, 0.966, 0.611, 0.242, 0.185, 0.226, poste, mitad);
  reunir(grupo);

  // Ancla de cepo. El cable y el hierro descienden del mismo escobén.
  const metal = '#cc914a';
  pieza(metal, 0, -0.286, 0, 0.069, 0.616, 0.056);
  pieza(cal, 0, -0.126, 0, 0.532, 0.063, 0.074);
  pieza(ocre, 0, 0.025, 0, 0.164, 0.164, 0.434, anillo);
  for (const l of [-1, 1]) {
    pieza(metal, l * 0.163, -0.473, 0, 0.432, 0.071, 0.069, cubo, 0, 0, l * 0.614);
    pieza(ocre, l * 0.318, -0.314, 0, 0.164, 0.212, 0.155, bola, 0, 0, l * 0.543);
  }
  reunir(ancla);
  for (let i = 0; i < 11; i++)
    pieza(negro, 0, -0.104 * i, 0, 0.082, 0.16, 0.171, anillo, 0, 0.632 * (i % 2));
  reunir(cadena);
  cadena.position.set(4.174, 0.996, 0.705);
  poste.dispose();
  anillo.dispose();
  const capitan = persona(0.791, 0.503, false, 'lonja');
  capitan.position.y = 1.947;
  capitan.scale.setScalar(0.374);
  capitan.rotation.y = 0.674;
  grupo.add(capitan);
  return {
    grupo,
    mover(t: number, pasos = 0) {
      ancla.position.set(4.174, 0.873 - pasos * 1.394 / VUELTAS, 0.822);
      ancla.rotation.x = 0.115 * sin(t * 3);
      cadena.scale.y = Math.hypot(0.117, 0.141 + pasos * 1.394 / VUELTAS) / 1.087;
      cadena.rotation.x = -Math.atan2(0.117, 0.141 + pasos * 1.394 / VUELTAS);
      capitan.caminar(t * 2.34, 0, 0, t);
    },
  };
}
