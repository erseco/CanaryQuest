import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Taller } from '../maqueta';
import { MUELLE_CRUZ } from '../../data/dialogos';

// Cuadernas de proa a popa. Posición sobre la quilla, semimanga y arrufo.
const CASCO = [
  [-1.368, 0.008, 0.19],
  [-1.22, 0.188, 0.128],
  [-0.95, 0.36, 0.057],
  [-0.52, 0.489, 0.013],
  [0, 0.523, 0],
  [0.548, 0.487, 0.013],
  [1.112, 0.395, 0.055],
] as const;

/** Los cantos siguen la curva del casco. Una tira completa de caja
 * permite tener grueso, cara interior y borda sin paneles transparentes. */
function tablazon(lado: number, bajo: number, alto: number, ancho: number, grueso: number) {
  const geo = new T.BoxGeometry(1, 1, 1, 1, 1, CASCO.length - 1);
  const a = geo.attributes.position;
  for (let k = 0; k < a.count; k++) {
    const [z, r, y] = CASCO[Math.round((a.getZ(k) + 0.5) * (CASCO.length - 1))];
    const h = a.getY(k) > 0 ? alto : bajo;
    const radio = r * (ancho + 0.387 * h);
    const x = lado ? lado * radio + a.getX(k) * grueso : a.getX(k) * 2 * radio;
    a.setXYZ(k, x, h + y, z);
  }
  geo.attributes.position.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function barquillo(t: Taller, sentido: number) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const grupo = new T.Group();
  const azul = sentido === -1;
  grupo.name = azul ? 'barquillo-azul' : 'barquillo-rojo';
  const casco = azul ? '#2076a7' : '#c03329',
    canto = azul ? '#153f64' : '#7b2624';
  const carena = '#6a352d',
    teca = '#bd7046',
    cal = '#fff5d6',
    cuerda = '#f4c072';
  function tabla(c: string, lado: number, y: number, h: number, w: number, d: number) {
    const forma = tablazon(lado, y, h, w, d);
    p(c, 0, 0, 0, 1, 1, 1, forma);
    forma.dispose();
  }
  tabla(carena, 0, 0.101, 0.184, 0.603, 0);
  tabla('#e6c287', 0, 0.163, 0.219, 0.671, 0);
  for (const s of [-1, 1]) {
    tabla(casco, s, 0.122, 0.411, 0.688, 0.071);
    tabla(canto, s, 0.411, 0.462, 0.688, 0.071);
    tabla(cal, s, 0.462, 0.529, 0.688, 0.073);
    tabla(casco, s, 0.529, 0.574, 0.688, 0.075);
    tabla(teca, s, 0.574, 0.602, 0.688, 0.102);
    for (let i = 0; i < 5; i++) {
      const [z, r, y] = CASCO[i + 1];
      p('#aa623d', s * r * 0.763, y + 0.373, z, 0.04, 0.325, 0.057, undefined, 0, 0, -0.173 * s);
      p('#e8c591', s * r * 0.936, y + 0.36, z, 0.041, 0.046, 0.044, bola);
    }
    // Dos travesaños de madera sujetan la quilla por encima de los callaos.
    p('#543529', 0, 0.025, s * 0.688, 1.083, 0.165, 0.206);
    p('#866044', 0, 0.114, s * 0.679, 0.899, 0.051, 0.115);
    p(cuerda, 0.323 * s, 0.696, 0.278, 0.052, 0.153, 0.044);
  }
  for (let j = -2; j <= 2; j++) {
    const largo = 1.859 - 0.123 * Math.abs(j);
    p(j % 2 ? '#c59057' : '#d3995b', 0.121 * j, 0.223, 0.177, 0.105, 0.038, largo);
  }
  p(casco, 0, 0.439, 1.096, 0.633, 0.369, 0.056);
  p(teca, 0, 0.63, 1.109, 0.773, 0.059, 0.073);
  p(cal, 0, 0.609, -1.342, 0.092, 0.651, 0.108);
  p(canto, 0, 0.94, -1.339, 0.108, 0.064, 0.121);
  for (const z of [-0.73, 0.028, 0.739]) {
    const w = 0.818 - 0.218 * z * z;
    p(cal, 0, 0.462, z, w, 0.079, 0.201);
    p('#edbb78', 0, 0.505, z, w, 0.018, 0.212);
  }
  // Los remos descansan en los bancos y la aduja queda junto a la proa.
  const palo = new T.CylinderGeometry(0.026, 0.031, 1.735, 8).rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    const x = 0.191 * sentido + s * 0.076;
    p('#955037', x, 0.569, -0.072, 1, 1, 1, palo);
    p(teca, x, 0.566, 0.82, 0.118, 0.036, 0.409);
    p(cal, x, 0.567, 0.951, 0.124, 0.044, 0.051);
  }
  palo.dispose();
  const aro = new T.TorusGeometry(0.147, 0.029, 6, 16).rotateX(-Math.PI / 2);
  for (let i = 0; i < 5; i++)
    p(i % 2 ? '#cd8139' : '#ffe896', -0.166 * sentido, 0.281 + i * 0.05, -0.344, 1 - i * 0.061, 1, 1 - i * 0.047, aro);
  p('#f3d982', -0.195 * sentido, 0.389, -0.204, 0.047, 0.051, 0.324, undefined, -0.784, 0.331 * sentido);
  aro.dispose();
  reunir(grupo);
  grupo.rotation.set(Math.atan(0.85 / 3), 0.108 * sentido, 0);
  grupo.position.set(-4 + 2.146 * sentido, -0.397, 3.899);
  t.escena.add(grupo);
  return grupo.children[0] as T.Mesh;
}

export function varada(t: Taller) {
  const superficies = [barquillo(t, -1), barquillo(t, 1)];
  // La playita baja entre dos cantiles. La entrada queda en medio.
  for (const s of [-1, 1]) {
    const x = -4 + 3.46 * s;
    for (let k = 0; k < 6; k++) {
      t.pieza(t.formas.caja, k % 2 ? '#766859' : '#887969', x, -0.332, 2.911 + 0.482 * k, 0.244, 0.923, 0.475);
      t.pieza(t.formas.caja, '#b19e87', x, 0.164, 2.911 + 0.482 * k, 0.254, 0.079, 0.477);
    }
  }
  return { nombre: MUELLE_CRUZ.nombre, superficies };
}
