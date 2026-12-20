import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
export const { PI, sin, cos, min, max } = Math;
export const cacao = '#462321',
  teja = '#b64b2a',
  miel = '#ffae3c',
  canela = '#9f5228',
  crema = '#ffe7a7',
  cal = '#fff5d8',
  hojalata = '#91a7ad',
  peltre = '#49586b',
  cobre = '#d6753c',
  azul = '#185572',
  borde = '#043947',
  turquesa = '#239d9e',
  menta = '#76ffd3',
  limon = '#ffd13e';
export function grupo(g: T.Object3D, x = 0, y = 0, z = 0) {
  const q = new T.Group();
  q.position.set(x, y, z);
  g.add(q);
  return q;
}
/** La mesa ocupa el plano XY. Hacia el fondo de la mesa es +Y y la
 * altura del mango se mide en Z. */
export function utensilios() {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const plato = new T.CylinderGeometry(1, 1, 1, 64).rotateX(PI / 2);
  const perla = new T.SphereGeometry(1, 14, 9);
  const grano = new T.CylinderGeometry(1, 1, 1, 9).rotateX(PI / 2);
  const cerco = new T.TorusGeometry(1, 0.018, 6, 64);
  const asa = new T.TorusGeometry(1, 0.054, 7, 32);
  const taza = new T.CylinderGeometry(1, 0.765, 1, 31).rotateX(PI / 2);
  const lamina = new T.CylinderGeometry(0.953, 1, 1, 67).rotateX(PI / 2);
  let u = 85761;
  const azar = () => (u = (Math.imul(1664525, u) + 1013904223) >>> 0) / 4294967296;
  function disco(color: string, r: number, z: number, h: number, x = 0, y = 0, g: T.BufferGeometry = plato) {
    p(color, x, y, z, r, r, h, g);
  }
  function aro(color: string, r: number, z: number, x = 0, y = 0, g: T.BufferGeometry = cerco) {
    p(color, x, y, z, r, r, r, g);
  }
  function unir(g: T.Group, brillo?: string, fuerza = 0.74) {
    reunir(g, false);
    const m = g.children.at(-1) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    if (brillo) {
      m.material = m.material.clone();
      m.material.emissive.set(brillo);
      m.material.emissiveIntensity = fuerza;
    }
    return m;
  }
  function sombra(x: number, y: number, r: number, z: number) {
    disco('#653627', r, z, 0.006, x + 0.027, y - 0.034);
    disco('#472a25', r * 0.893, z + 0.005, 0.006, x + 0.019, y - 0.02);
  }
  function estrella(x: number, y: number, z: number, r: number, c: string) {
    for (let i = 0; i < 5; i++) {
      const a = i * PI * 0.4;
      p(c, x + r * 0.411 * sin(a), y + r * 0.411 * cos(a), z, r * 0.306, r * 0.596, r * 0.166, perla, 0, 0, -a);
    }
    disco(c, r * 0.325, z, r * 0.351, x, y, grano);
  }
  function cerrar() {
    for (const g of [cubo, bola, plato, perla, grano, cerco, asa, taza, lamina]) g.dispose();
  }
  return { p, cubo, bola, plato, perla, grano, cerco, asa, taza, lamina, disco, aro, unir, azar, sombra, estrella, cerrar };
}
export type Banco = ReturnType<typeof utensilios>;

/** Paño bicolor, baldosas de madera y un plato con los ingredientes
 * que Dácil ha colocado al alcance de la mano. */
export function encimera(g: T.Group, o: Banco) {
  const { p, azar, cubo, perla, disco, aro } = o;
  p(cacao, 0, 0, -0.148, 28, 21, 0.232);
  for (let i = -9; i <= 9; i++) {
    const y = 0.472 * i;
    const madera = ['#994929', '#ac6136', '#b96938', '#af603a'][(i + 12) % 4];
    for (let n = -4; n <= 4; n++) p(madera, 2.4 * n, y, -0.041, 2.4, 0.466, 0.081);
    p('#cb8041', 0, y + 0.224, 0.003, 17, 0.008, 0.004);
    for (let j = 0; j < 21; j++) {
      const x = -5.4 + azar() * 10.8;
      p(
        j % 2 ? '#8f4324' : '#c97945',
        x,
        y + azar() * 0.421 - 0.21,
        0.003,
        azar() * 0.915 + 0.041,
        0.004 + azar() * 0.008,
        0.003,
      );
    }
  }
  o.unir(g);
  const pano = grupo(g, -1.56, -0.41, 0.016);
  pano.rotation.z = 0.257;
  p('#e9cc9e', 0, 0, 0, 1.091, 3.911, 0.022);
  for (let i = -4; i <= 4; i++) p(i % 3 ? '#d7eae1' : '#4ea9a3', 0.122 * i, 0, 0.013, 0.105, 3.88, 0.006);
  for (let j = -16; j <= 16; j++) {
    const y = 0.117 * j;
    if (j % 3 === 0)
      for (let i = -4; i <= 4; i++) p(i % 3 ? '#56a7ac' : '#236d7c', i * 0.122, y, 0.017, 0.108, 0.103, 0.005);
    else p('#fff6de', 0, y, 0.017, 1.079, 0.012, 0.005);
  }
  for (const s of [-1, 1]) {
    p('#174f61', s * 0.52, 0, 0.014, 0.028, 3.888, 0.018);
    for (let j = 0; j < 17; j++) p(cal, -0.49 + j * 0.061, 1.992 * s, 0.012, 0.036, 0.119, 0.018, cubo, 0, 0, azar() * 0.18);
  }
  o.unir(pano);
  const fruta = grupo(g, -1.742, 0.784, 0.055);
  o.sombra(0, 0, 0.568, 0.003);
  disco(borde, 0.56, 0.05, 0.093, 0, 0, o.taza);
  disco(azul, 0.53, 0.112, 0.033);
  aro(cal, 0.55, 0.124, 0, 0, o.asa);
  aro(turquesa, 0.445, 0.138);
  for (let i = 0; i < 3; i++) {
    const x = 0.25 * cos(i * 2.174),
      y = 0.23 * sin(i * 2.174),
      a = 2 * i - 0.287;
    p(i === 1 ? '#ffaf11' : limon, x, y, 0.286, 0.24, 0.161, 0.163, perla, 0.031, 0, a);
    for (const s of [-1, 1])
      p(miel, x + s * 0.238 * cos(a), y + s * 0.238 * sin(a), 0.288, 0.069, 0.056, 0.042, perla, 0.031, 0, a);
    p('#edf672', x - 0.053, y + 0.031, 0.439, 0.078, 0.026, 0.008, perla, 0.023, 0, a);
    p(i % 2 ? '#197452' : '#44884d', x + 0.161, y + 0.171, 0.378, 0.155, 0.069, 0.022, perla, -0.115, 0.224, 1.06);
  }
  o.unir(fruta);
  const cesta = grupo(g, 1.874, -0.42, 0.016);
  o.sombra(0, 0, 0.543, 0.005);
  disco(cacao, 0.542, 0.119, 0.21, 0, 0, o.taza);
  aro(teja, 0.543, 0.219, 0, 0, o.asa);
  aro(crema, 0.553, 0.261);
  for (let i = 0; i < 5; i++) {
    const a = 2.315 * i,
      x = 0.294 * sin(a),
      y = 0.294 * cos(a);
    p(['#dea05e', '#c77942', '#edb276'][i % 3], x, y, 0.318, 0.142, 0.194, 0.142, perla, 0.312, 0.093, -a);
  }
  p('#f3c383', 0.008, 0, 0.391, 0.179, 0.213, 0.174, perla, 0.617, -0.307, 0.087);
  o.unir(cesta);
  for (let i = 0; i < 4; i++) {
    const x = 1.47 + 0.107 * i;
    p(i % 2 ? '#874422' : '#a04c21', x, 0.889, 0.078, 0.036, 0.426, 0.045, perla, 0, 0, -0.271 + 0.014 * i);
    p('#ed9e4b', x - 0.016, 0.889, 0.097, 0.012, 0.374, 0.033, perla, 0, 0, -0.271 + 0.014 * i);
  }
  for (let i = 0; i < 83; i++) {
    const x = 1.587 + azar() * 0.337,
      y = 1.478 + azar() * 0.336;
    p(i % 2 ? '#ffe9b6' : '#b37633', x, y, 0.033, 0.016, 0.028, 0.016, perla, 0, 0, azar() * PI);
  }
  for (let i = 0; i < 103; i++) {
    const a = azar() * PI * 2,
      r = 1.337 + azar() * 0.89;
    disco(i % 3 ? cal : crema, 0.003 + azar() * 0.012, 0.013, 0.004, r * sin(a), r * cos(a), o.grano);
  }
  o.unir(g);
}
