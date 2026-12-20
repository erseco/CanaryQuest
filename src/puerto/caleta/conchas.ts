import * as T from 'three';
import type { Relieve } from '../../sistemas/VentanaDeLava';
export type Restos = Relieve;
const { cos, sin, PI, pow } = Math;
type Punto = [number, number, number];
const calcio = ['#e5af78', '#fff3cd', '#f7cc85', '#fff7e2', '#926246', '#cc8157', '#6a4330'];

/** Modelos de comparación. Se miran desde +Z. Conservar el relieve incluso
 * en la versión fósil permite reconocer la misma concha con otra luz. */
export function concha(tipo: Restos, fosil = true) {
  const base = fosil
    ? calcio
    : tipo === 'lapa'
      ? ['#774438', '#dbc995', '#866048', '#fdedba', '#633a2e', '#b58961', '#362931']
      : tipo === 'burgado'
        ? ['#6a8b4e', '#cad279', '#a3b463', '#f5e488', '#413640', '#628756', '#314040']
        : ['#8d3942', '#f6ad89', '#bb6665', '#ffdcac', '#692c50', '#a04358', '#411d38'];
  const color = new T.Color(),
    v: number[] = [],
    c: number[] = [];
  function cara(tinte: number, ...p: Punto[]) {
    color.set(base[tinte]);
    for (const a of p) {
      v.push(...a);
      c.push(color.r, color.g, color.b);
    }
  }
  function borde(a: Punto[], b: Punto[], color: (k: number) => number) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      cara(color(i), a[i], a[j], b[i], b[i], a[j], b[j]);
    }
  }
  if (tipo === 'lapa') {
    const n = 40;
    const fila = (r: number, z: number) =>
      Array.from({ length: n }, (_, i): Punto => {
        const a = (2 * PI * i) / n,
          k = r * ((i % 2 ? 0.918 : 1) + 0.022 * sin(a * 7));
        return [0.212 * (1 - r) + cos(a) * k, 0.827 * k * sin(a), z + (i % 2 ? 0.005 : 0.072) * r];
      });
    const a = fila(1, 0),
      b = fila(0.975, 0.1),
      q = fila(0.546, 0.437),
      d = fila(0.427, 0.507),
      e = fila(0.085, 0.694);
    borde(a, b, i => (i % 4 ? 2 : 1));
    borde(b, q, i => (i % 2 ? (i % 5 ? 2 : 1) : i % 4 ? 5 : 0));
    borde(q, d, i => (i % 2 ? 1 : 0));
    borde(d, e, i => (i % 2 ? 3 : 2));
    for (let i = 0; i < n; i++) cara(1, e[i], e[(i + 1) % n], [0.214, 0, 0.712]);
  } else if (tipo === 'burgado') {
    // Una espira continua que ensancha la boca en la última vuelta.
    const n = 96;
    const seccion = (i: number, escala = 1, retroceso = 0) => {
      const u = i / n,
        r = 0.032 + 0.602 * pow(u, 1.66),
        a = 2 * PI * 3.436 * u + 2.297 - retroceso;
      return Array.from({ length: 12 }, (_, k): Punto => {
        const b = (k * PI) / 6,
          radio = r * (1 + 0.555 * escala * cos(b));
        return [cos(a) * radio, sin(a) * radio, 0.939 - 0.841 * u + 0.72 * r * escala * sin(b)];
      });
    };
    let a = seccion(0);
    for (let i = 1; i <= n; i++) {
      const b = seccion(i);
      borde(a, b, k => (k + (i % 3) === 4 || (k === 1 && i % 3 === 0) ? 4 : k === 3 || k === 1 ? 1 : k < 6 ? 2 : 5));
      a = b;
    }
    const labio = seccion(n, 0.789),
      fondo = seccion(n, 0.415, 0.412);
    borde(a, labio, () => 3);
    borde(labio, fondo, () => 4);
    for (let i = 1; i < fondo.length - 1; i++) cara(6, fondo[0], fondo[i], fondo[i + 1]);
  } else {
    // Cinco zonas ambulacrales, pares de filas de tubérculos y abertura apical.
    const centro = (a: number, r: number, z: number): Punto => [r * cos(a), r * sin(a), z];
    const fila = (t: number) =>
      Array.from({ length: 40 }, (_, k): Punto => {
        const a = (PI * k) / 20 + 0.034 * sin(4 * t),
          r = cos(t) * (k % 8 === 0 ? 0.97 : 1);
        return centro(a, r, 0.68 * sin(t));
      });
    let a = fila(-0.18);
    for (let i = 0; i <= 6; i++) {
      const b = fila(0.031 + 0.213 * i);
      borde(a, b, k => (k % 8 === 0 || k % 8 === 7 ? 4 : i % 2 ? 2 : 0));
      a = b;
    }
    const labio = fila(1.411);
    borde(a, labio, () => 3);
    for (let k = 0; k < 40; k++) cara(6, labio[k], labio[(k + 1) % 40], [0, 0, 0.477]);
    for (let i = 0; i < 5; i++)
      for (const signo of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const t = 0.235 + 0.284 * j,
            b = (2 * PI * i) / 5 + PI / 5 + 0.191 * signo + 0.036 * sin(t * 4);
          const [x, y, z] = centro(b, cos(t), 0.68 * sin(t)),
            r = 0.124 * cos(t);
          const rueda = (ext: number, alto: number) =>
            Array.from({ length: 7 }, (_, k): Punto => {
              const a = (2 * PI * k) / 7,
                v = r * ext * cos(a),
                w = r * ext * sin(a),
                d = alto * r * cos(t) - w * sin(t);
              return [x + cos(b) * d - v * sin(b), y + sin(b) * d + v * cos(b), z + alto * r * sin(t) + w * cos(t)];
            });
          const punta = rueda(0.411, 0.844);
          borde(rueda(1, -0.23), punta, () => 1);
          for (let k = 1; k < 6; k++) cara(5, punta[0], punta[k], punta[k + 1]);
        }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}
