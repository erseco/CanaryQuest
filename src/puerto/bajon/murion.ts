import * as T from 'three';
import { BOCA, type Animal } from '../../sistemas/Crestas';
import { grupo } from '../pena/madera';
import { formarPez, orientar } from './aletas';
const { sin, cos, PI } = Math;
const dorso = '#733a21',
  canela = '#b76432',
  paladar = '#4c2824',
  ocre = '#e69551';
/** El cuerpo queda sujeto a la grieta. El extremo libre sigue la cabeza
 * mientras los anillos intermedios describen una onda de amplitud variable. */
function cuello(g: T.Group) {
  const n = 15,
    lados = 12;
  const forma = new T.BufferGeometry();
  const anillos = new T.BufferAttribute(new Float32Array((n + 1) * lados * 3), 3).setUsage(T.DynamicDrawUsage);
  const colores = new T.BufferAttribute(new Float32Array(anillos.count * 3), 3);
  const indices: number[] = [];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j < lados; j++) {
      const u = i * lados + j,
        v = i * lados + ((j + 1) % lados);
      if (i < n) indices.push(u, u + lados, v, v, u + lados, v + lados);
      const c = new T.Color(j === 0 ? ocre : cos((j * 2 * PI) / lados) > 0.14 ? dorso : canela);
      c.multiplyScalar(0.458 + (0.564 * i) / n);
      colores.setXYZ(u, c.r, c.g, c.b);
    }
  }
  forma.setAttribute('position', anillos);
  forma.setAttribute('color', colores);
  forma.setIndex(indices);
  const m = new T.Mesh(forma, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }));
  m.frustumCulled = false;
  g.add(m);
  return (a: Animal, t: number) => {
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        onda = sin(u * PI);
      const x = BOCA.x + 0.189 + (a.x - BOCA.x - 0.189) * u;
      const y = BOCA.y - 0.159 + (a.y - BOCA.y + 0.159) * u + 0.126 * onda * sin(t * 1.713 - u * 5.149);
      const z = 1.309 + 0.302 * u + 0.071 * onda * cos(4.172 * u - t * 1.89);
      const r = 0.213 + 0.051 * sin(u * PI);
      for (let j = 0; j < lados; j++) {
        const phi = (j / lados) * PI * 2;
        anillos.setXYZ(i * lados + j, x, y + r * cos(phi) * (j === 0 ? 1.339 : 1), z + r * 0.93 * sin(phi));
      }
    }
    anillos.needsUpdate = true;
    forma.computeVertexNormals();
  };
}
export function murion(g: T.Group) {
  const pez = grupo(g),
    cabeza = grupo(pez),
    cuelloFlexible = cuello(pez);
  const { p, detalle, carne, pico, ojo: o, reunir, cerrar } = formarPez();
  p(canela, 0.091, 0.012, 0, 0.851, 0.587, 0.572, carne);
  p(dorso, 0.077, 0.139, 0, 0.764, 0.383, 0.498, carne);
  p(canela, 0.362, 0.084, 0, 0.668, 0.303, 0.469, carne, 0, 0, -0.076);
  p(paladar, 0.394, -0.037, 0, 0.567, 0.115, 0.384, carne);
  for (const l of [-1, 1]) {
    o(0.352, 0.154, 0.208 * l, 0.16);
    p(dorso, 0.597, 0.152, 0.113 * l, 0.057, 0.118, 0.053, detalle, 0, 0, -0.594);
    p(paladar, -0.084, -0.057, 0.267 * l, 0.092, 0.057, 0.049, detalle, 0, 0, -0.72);
    for (let i = 0; i < 5; i++) {
      pico('#fff4c9', 0.62 - 0.072 * i, -0.102, l * 0.139, 0.04, 0.109, 0.032, PI - 0.083);
    }
  }
  reunir(cabeza, false);
  const boca = grupo(cabeza, 0.124, -0.112);
  p(ocre, 0.261, -0.06, 0, 0.594, 0.133, 0.387, carne, 0, 0, 0.064);
  p('#8f4129', 0.294, -0.019, 0, 0.433, 0.061, 0.282, detalle);
  reunir(boca, false);
  cerrar();
  return {
    pez,
    mover(a: Animal, t: number) {
      orientar(cabeza, { ...a, inclina: 0.14 + 0.08 * sin(t * 1.128) }, 1.627);
      cuelloFlexible(a, t);
      boca.rotation.z = -0.19 * (1 + sin(t * 3.812));
    },
  };
}
