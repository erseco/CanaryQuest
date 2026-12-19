import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
const { sin, cos, PI } = Math;

export function jardin(o: Obras) {
  const { t, barra } = o,
    { esfera, poste } = t.formas;
  function palma(x: number, y: number, z: number, alto: number, curva: number) {
    const tronco = (u: number) => [x + curva * u * (1.863 - 0.863 * u), y + alto * u, z + 0.187 * sin(4 * u)];
    const n = Math.ceil(4.949 * alto);
    for (let i = 0; i < n; i++) {
      const a = tronco(i / n),
        b = tronco((i + 1) / n);
      const d = 0.403 + 0.215 * Math.pow(Math.abs(i / n - 0.613) * 1.882, 2);
      barra(i % 3 ? '#885637' : '#ac754e', a, b, d);
      t.pieza(poste, '#683e30', b[0], b[1], b[2], d, 0.038, d, 0.031, 0, -0.061);
    }
    const [a, b, c] = tronco(1);
    t.pieza(esfera, '#77572c', a, b, c, 0.539, 0.694, 0.514);
    for (let j = 0; j < 21; j++) {
      const u = j / 20;
      const angulo = j * 2.39877;
      const largo = (3.759 - 0.933 * u + 0.398 * t.azar()) * Math.min(1, alto / 6);
      const arco = (f: number) => f * (0.619 + u * 2.857) - f * f * (2.34 - 0.883 * u);
      const ps: number[] = [],
        vs: number[] = [];
      function punto(x: number, f: number, bajo = 0) {
        ps.push(x, arco(f) - bajo, largo * f);
        vs.push(f * f * 1.237);
      }
      for (let i = 0; i < 16; i++) {
        const f = i / 16,
          s = (i + 1) / 16;
        const ancho = (0.426 + 0.094 * u) * Math.sin(f * PI) ** 0.56;
        punto(-0.044, f);
        punto(0.044, f);
        punto(0, s + 0.037);
        for (const l of [-1, 1]) {
          punto(0, f);
          punto(l * ancho, f + 0.126, 0.206 + 0.074 * cos(33 * f));
          punto(0, s);
          punto(l * ancho, f + 0.126, 0.206);
          punto(l * ancho * 0.438, f + 0.146, 0.105);
          punto(0, s);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(ps, 3));
      g.setAttribute('flexion', new T.Float32BufferAttribute(vs, 1));
      g.computeVertexNormals();
      t.fronda(g, ['#398252', '#72aa3c', '#829c3d', '#28755c', '#99b448'][j % 5], a, b, c, angulo);
      g.dispose();
    }
    for (let i = 0; i < 9; i++) {
      const a1 = i * 2.419;
      t.pieza(
        esfera,
        i % 2 ? '#e7a52f' : '#a96827',
        a + 0.365 * sin(a1),
        b - 0.248 - t.azar() * 0.251,
        c + 0.365 * cos(a1),
        0.093,
        0.165,
        0.093,
      );
    }
  }
  function huerto(x: number, y: number, z: number, k: number, flor = false) {
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        f = 0.182 + i * 0.069,
        l = k * (0.644 + t.azar() * 0.346),
        r = l * (0.617 - 0.501 * f);
      const g = new T.BufferGeometry();
      const p = [
        0,
        0,
        0,
        -l * 0.111,
        l * f * 0.751,
        r,
        0,
        l * f * 0.932,
        r * 1.653,
        0,
        0,
        0,
        0,
        l * f * 0.932,
        r * 1.653,
        l * 0.111,
        l * f * 0.751,
        r,
      ];
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('flexion', new T.Float32BufferAttribute([0, 0.146, 0.338, 0, 0.338, 0.146], 1));
      g.computeVertexNormals();
      t.fronda(g, ['#70b444', '#347849', '#9ebc48', '#196853'][i % 4], x, y, z, a);
      g.dispose();
    }
    if (flor)
      for (let i = 0; i < 4; i++) {
        const a = i * 2.14,
          b = [x + 0.223 * k * sin(a), y + k * (0.812 + 0.2 * t.azar()), z + 0.173 * k * cos(a)];
        barra('#406543', [x, y, z], b, 0.021 * k);
        t.pieza(
          esfera,
          i % 2 ? '#ef6230' : '#ffb520',
          b[0],
          b[1],
          b[2],
          0.109 * k,
          0.27 * k,
          0.099 * k,
          0.32,
          a,
          0.31,
        );
      }
  }
  return { palma, huerto };
}
