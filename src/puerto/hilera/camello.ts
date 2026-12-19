import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { patas } from './patas';
import { type PistaDePaso, porte } from './paso';
import type { sombrasDePaso } from './sombras';
import { silla } from './silla';

const { PI, sin, cos } = Math;
const esfera = new T.SphereGeometry(0.5, 12, 8);
const obsidiana = '#301e2a', miel = '#ffd05e', crin = '#734234';
type Taller = ReturnType<typeof tallerDePiezas>;

/** Perfiles continuos de la grupa al pecho y de la garganta a la nuca.
 * Cada sección tiene su propio centro, alto y semiancho. */
function tallar(secciones: [number, number, number, number][]) {
  const pos: number[] = [], uv: number[] = [], caras: number[] = [], n = 16;
  for (const [i, [x, y, h, ancho]] of secciones.entries()) {
    const a = secciones[Math.max(0, i - 1)], b = secciones[Math.min(secciones.length - 1, i + 1)];
    const giro = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let j = 0; j < n; j++) {
      const t = 2 * PI * j / n, d = h * cos(t);
      pos.push(x - d * sin(giro), y + d * cos(giro), ancho * sin(t));
      uv.push(i / secciones.length, j / n);
      if (!i) continue;
      const p = i * n + j, q = i * n + (j + 1) % n;
      caras.push(p - n, q - n, p, p, q - n, q);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(caras);
  geo.computeVertexNormals();
  return geo;
}

function cuello(t: Taller, color: string, claro: string) {
  const { pieza, bola, reunir } = t;
  const g = new T.Group();
  pieza(color, 0, 0, 0, 1, 1, 1, tallar([
    [-0.181, 0, 0, 0], [-0.051, -0.006, 0.263, 0.234], [0.11, 0.01, 0.242, 0.217],
    [0.273, 0.085, 0.208, 0.19], [0.381, 0.234, 0.176, 0.157],
    [0.456, 0.424, 0.147, 0.14], [0.484, 0.587, 0.133, 0.129],
    [0.51, 0.673, 0.136, 0.123], [0.54, 0.76, 0, 0],
  ]));
  for (let k = 0; k < 7; k++) {
    const u = k / 6;
    pieza(k % 2 ? claro : color, 0.214 + 0.102 * k - 0.008 * k * k, -0.142 + 0.596 * u * u, 0,
      0.13, 0.251, 0.205 - 0.121 * u, bola, 0, 0, 0.209 + 0.29 * u);
    pieza(crin, 0.163 + 0.061 * k - 0.00565 * k * k, 0.242 + 0.071 * k, 0,
      0.157, 0.139, 0.112, bola, 0, 0, 0.37);
  }
  reunir(g);
  return g;
}

function cabeza(t: Taller, capa: string, claro: string, correa: string, estrella: boolean) {
  const { pieza, bola, reunir } = t;
  const testuz = new T.Group(), ojos = new T.Group(), belfo = new T.Group();
  const orejas = [-1, 1].map(s => {
    const o = new T.Group();
    pieza(capa, -0.047, 0.071, 0.028 * s, 0.121, 0.228, 0.113, esfera, 0.377 * s, 0, 0.646);
    pieza('#c97758', -0.014, 0.091, 0.053 * s, 0.078, 0.174, 0.058, esfera, s * 0.426, 0, 0.675);
    reunir(o);
    o.position.set(-0.02, 0.079, 0.111 * s);
    return o;
  });
  const aro = new T.TorusGeometry(0.044, 0.011, 6, 12);
  for (const s of [-1, 1]) {
    pieza(obsidiana, 0.01, 0, 0.159*s, 0.128, 0.144, 0.067, esfera, 0, 0.382*s);
    pieza('#faf8d9', 0.039, 0.024, 0.189*s, 0.041, 0.037, 0.03, esfera);
    pieza('#9d5740', 0, -0.029, 0.162*s, 0.048, 0.04, 0.094, esfera);
  }
  reunir(ojos);
  ojos.position.set(0.157, 0.062, 0);
  pieza(claro, 0.093, -0.016, 0, 0.339, 0.109, 0.197, esfera, 0, 0, -0.139);
  pieza(crin, 0.15, 0.011, 0, 0.22, 0.057, 0.189, esfera);
  reunir(belfo);
  belfo.position.set(0.284, -0.113, 0);
  pieza(capa, 0.109, 0.019, 0, 0.463, 0.393, 0.347, esfera);
  pieza(capa, 0.321, -0.001, 0, 0.421, 0.225, 0.243, esfera, 0, 0, -0.214);
  pieza(estrella ? claro : capa, 0.273, 0.112, 0, 0.292, 0.114, 0.135, esfera, 0, 0, -0.573);
  pieza(crin, 0.047, 0.179, 0, 0.189, 0.1, 0.168, bola, 0, 0, 0.09);
  pieza(crin, 0.141, 0.192, 0, 0.137, 0.102, 0.091, bola, 0, 0, 0.25);
  for (const s of [-1, 1]) {
    pieza(claro, 0.479, -0.054, s*0.058, 0.176, 0.169, 0.176, esfera, 0, 0, -0.418);
    pieza(crin, 0.537, -0.026, s*0.093, 0.063, 0.022, 0.071, esfera, 0, s*0.744, -0.37);
    pieza(crin, 0.156, 0.127, s*0.158, 0.183, 0.053, 0.065, esfera, 0, s*0.416, -0.093);
    pieza(correa, 0.243, -0.021, s*0.147, 0.316, 0.036, 0.029, undefined, 0, 0.135*s, -0.072);
    pieza(correa, 0.058, 0.024, s*0.16, 0.039, 0.241, 0.036, undefined, 0, 0, 0.31);
    pieza(miel, 0.091, -0.055, s*0.169, 1, 1, 1, aro);
  }
  pieza(correa, 0.392, -0.02, 0, 0.07, 0.276, 0.286, new T.CylinderGeometry(0.5,0.5,1,16), 0, 0, -0.224);
  reunir(testuz);
  testuz.add(belfo, ojos, ...orejas);
  return { testuz, ojos, orejas, belfo };
}

function tronco(t: Taller, capa: string, claro: string) {
  const { pieza, bola, reunir } = t;
  const cola = new T.Group(), cuerpo = new T.Group();
  pieza(capa, -0.084, -0.255, 0, 0.091, 0.61, 0.083, esfera, 0, 0, -0.383);
  pieza(crin, -0.21, -0.574, 0, 0.119, 0.254, 0.116, bola, 0, 0, -0.277);
  reunir(cola);
  cola.position.set(-0.818, 0.129, 0);
  cuerpo.add(cola);
  pieza(capa, 0, 0, 0, 1, 1, 1, tallar([
    [-0.866, 0.041, 0, 0], [-0.783, 0.036, 0.201, 0.209], [-0.586, 0.025, 0.303, 0.331],
    [-0.336, 0.009, 0.335, 0.371], [-0.103, 0.004, 0.368, 0.386],
    [0.203, 0.009, 0.37, 0.381], [0.451, 0.031, 0.332, 0.366],
    [0.632, 0.046, 0.289, 0.338], [0.746, 0.039, 0.234, 0.241], [0.869, 0.028, 0, 0],
  ]));
  pieza(claro, 0.02, -0.247, 0, 1.097, 0.298, 0.518, esfera);
  pieza(capa, -0.097, 0.31, 0, 1.065, 0.959, 0.688, esfera, 0, 0, -0.161);
  for (let k = 0; k < 5; k++) pieza(crin, -0.377 + 0.104 * k,
    0.756 - 0.019 * (k - 2) ** 2, 0, 0.221, 0.149, 0.241, bola, 0, 0, 0.013 + 0.256 * (2 - k));
  reunir(cuerpo);
  return { cuerpo, cola };
}

/** Dos tallas con distinto pelaje, pañete y compás. El eje +x mira a la
 * cabeza, el +z apunta al costado derecho. d mide la marcha individual. */
export function camello(primero: boolean, sombra?: ReturnType<typeof sombrasDePaso>, pista?: PistaDePaso) {
  const raiz = new T.Group(), taller = tallerDePiezas();
  const capa = primero ? '#cf8342' : '#995338', claro = primero ? '#f2be75' : '#df955c';
  const bies = primero ? '#187c81' : '#be4134', fase = primero ? 0.197 : 0.491;
  const { cuerpo, cola } = tronco(taller, capa, claro);
  const pescuezo = cuello(taller, capa, claro);
  const { testuz, ojos, orejas, belfo } = cabeza(taller, capa, claro, bies, primero);
  const { carga, corredera } = silla(taller, bies);
  const apoyar = patas(raiz, capa, claro, pista);
  raiz.add(cuerpo);
  cuerpo.add(pescuezo, carga);
  pescuezo.position.set(0.574, 0.012, 0);
  pescuezo.add(testuz);
  testuz.position.set(0.503, 0.625, 0);
  const pausa = primero ? 4.132 : 3.047;
  function mover(d: number, t: number, volcar: number, peso: number, quieto = false) {
    const p = porte(d, fase, pista), a = p.a;
    const aliento = quieto ? 0 : sin(t * 2.67 + 7 * fase);
    raiz.position.set(p.x, p.y, p.z);
    raiz.rotation.y = -Math.atan2(p.dz, p.dx);
    cuerpo.position.set(0, p.altura, p.balanceo * 0.78);
    cuerpo.rotation.set(p.balanceo, 0, p.cabeceo);
    apoyar(p, cuerpo, d, fase, sombra);
    sombra?.(p.x, p.z, raiz.rotation.y, 2.612, 1.644);
    carga.rotation.x = volcar - 0.422 * p.balanceo;
    corredera.position.z = peso * 0.554;
    cola.rotation.x = quieto ? 0 : sin(3.21 * t + fase) * 0.459;
    pescuezo.rotation.z = 0.038 * aliento + 0.047 * sin(2 * a - 0.87) - p.cabeceo * 0.363;
    testuz.rotation.z = -pescuezo.rotation.z * 0.578 - p.cabeceo * 0.42 - 0.028;
    testuz.rotation.y = quieto ? 0 : 0.121 * Math.sin(t * 1.084 + fase) - 0.089 * sin(a);
    const pulso = ((t + fase) / pausa) % 1;
    ojos.scale.y = quieto ? 1 : T.MathUtils.clamp(Math.abs(pulso - 0.5) * 38, 0.094, 1);
    belfo.rotation.z = quieto ? 0 : -0.114 * Math.max(0, aliento) ** 2;
    orejas.forEach((o, i) => { o.rotation.x = quieto ? 0 : 0.49 * Math.max(0, cos(4.23 * t + i + fase)) ** 9; });
    return p;
  }
  return { raiz, mover, cabeza: testuz, carga, fase };
}
