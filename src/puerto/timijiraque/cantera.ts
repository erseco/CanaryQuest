import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
export type Punto = [number, number, number];
const { hypot, ceil, max, min, cos, sin, PI } = Math;
const { lerp } = T.MathUtils;
export const negro = ['#584f50', '#4f4747', '#605454', '#716460', '#625859', '#514648', '#4e4546', '#6d615e'];
export const ocre = ['#986447', '#a66e54', '#794637', '#784734', '#a5795a', '#766051', '#815140'];
export const pardo = ['#6c5347', '#785954', '#6e5453', '#634544', '#885f4d', '#70594c', '#5a4741'];
export const lava = ['#36313b', '#373741', '#423b42', '#54454a', '#3e383d', '#594d51', '#3c353b'];
export const tapa = '#e6c6a1';

/** La piedra careada de los paseos, los derrubios y las coladas se
 * dibujan en una única pasada. Las caras comparten el tono de cada laja.
 * Las albardillas y los morteros siguen la inclinación real de las rampas. */
export function cantera(o: {
  t: Pick<Obras['t'], 'azar' | 'escena'>;
  marcar: Obras['marcar'];
  recortables: Obras['recortables'];
}) {
  const { azar } = o.t;
  const vert: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const tono = new T.Color();
  function cara(color: string, a: Punto, b: Punto, c: Punto, d?: Punto, luz = 1) {
    const j = vert.length / 3;
    tono.set(color).multiplyScalar(luz);
    const { r, g, b: azul } = tono;
    vert.push(...a, ...b, ...c);
    col.push(r, g, azul, r, g, azul, r, g, azul);
    idx.push(j, j + 1, j + 2);
    if (d) {
      vert.push(...d);
      col.push(r, g, azul);
      idx.push(j, j + 2, j + 3);
    }
  }
  const elige = (g: string[]) => g[Math.floor(azar() * g.length)];
  function roca(x: number, y: number, z: number, w: number, h: number, d: number, tintes: string[], a = 0, n = 7) {
    const tinte = elige(tintes);
    const arriba: Punto[] = [],
      pie: Punto[] = [],
      base: Punto[] = [];
    const caida = (azar() - 0.5) * 0.49;
    const anillo = (f: number, g: number, s: number, v: number): Punto => [
      x + f * w * s * cos(a) - g * d * s * sin(a),
      y + h * v,
      z + g * d * s * cos(a) + f * w * s * sin(a),
    ];
    for (let i = 0; i < n; i++) {
      const arg = ((i + azar() * 0.314) * 2 * PI) / n;
      const f = cos(arg),
        g = sin(arg);
      base.push(anillo(f, g, 0.66 + azar() * 0.29, -0.83));
      pie.push(anillo(f, g, 0.97 + azar() * 0.146, -0.37 + azar() * 0.574));
      arriba.push(anillo(f, g, 0.37 + azar() * 0.364, 0.7 + caida * f + azar() * 0.183));
    }
    const l = 0.8 + 0.23 * azar();
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      cara(tinte, base[i], pie[i], pie[j], base[j], l * 0.729);
      cara(tinte, pie[i], arriba[i], arriba[j], pie[j], l + 0.07 * azar());
      cara(tinte, arriba[i], [x, y + h * 0.94, z], arriba[j], undefined, l + 0.119);
    }
  }
  /** Tira de suelo con las cotas de los dos extremos. */
  function tramo(
    x: number,
    z: number,
    u: number,
    v: number,
    y: number,
    h: number,
    w: number,
    color: string,
    grosor = 0.157,
  ) {
    const l = hypot(u - x, v - z),
      dx = ((v - z) * w) / (2 * l),
      dz = ((x - u) * w) / (2 * l);
    const p: Punto[] = [
      [x + dx, y, z + dz],
      [x - dx, y, z - dz],
      [u - dx, h, v - dz],
      [u + dx, h, v + dz],
    ];
    cara(color, p[0], p[1], p[2], p[3]);
    if (grosor <= 0) return;
    for (let i = 0; i < 4; i++) {
      const [a, b, c] = p[i],
        [e, f, g] = p[(i + 1) % 4];
      cara(color, [a, b, c], [e, f, g], [e, f - grosor, g], [a, b - grosor, c], 0.83);
    }
  }
  function muro(
    x: number,
    z: number,
    u: number,
    v: number,
    alto: number,
    fin: number,
    bajo: number,
    bajoFin = bajo,
    d = 0.37,
    tintes = negro,
    albardilla = tapa,
  ) {
    const l = hypot(u - x, v - z),
      dx = (u - x) / l,
      dz = (v - z) / l;
    const punto = (k: number, t: number, e: number): Punto => [
      x + dx * k - dz * e,
      lerp(lerp(alto, fin, k / l) - 0.139, lerp(bajo, bajoFin, k / l), t),
      z + dz * k + dx * e,
    ];
    const altoMedio = 0.5 * (alto + fin - bajo - bajoFin);
    tramo(x, z, u, v, alto, fin, d + 0.087, albardilla, 0.164);
    for (const lado of [-1, 1]) {
      const k = lado === 1 ? l : 0;
      cara(tintes[3], punto(k, 0, -d * 0.5), punto(k, 0, d * 0.5), punto(k, 1, d * 0.5), punto(k, 1, -d * 0.5));
      const p = (a: number, b: number, c = 0) => punto(a, b, lado * (0.5 * d + c));
      cara('#322e36', p(0, 0), p(l, 0), p(l, 1), p(0, 1));
      const filas = max(1, ceil(altoMedio / 0.34));
      const juntura = min(0.075, (0.011 * filas) / altoMedio);
      for (let j = 0; j < filas; j++) {
        const a = (j + juntura) / filas,
          b = (j + 1 - juntura) / filas;
        let s = 0;
        while (s < l - 0.043) {
          const f = s + 0.391 + 0.367 * azar(),
            e = f + 0.241 > l ? l : f;
          const h = 0.009 + 0.022 * azar(),
            h2 = 0.009 + 0.014 * azar();
          const pie = a + (azar() * 0.12) / filas;
          const A = p(s + 0.013, pie, h),
            B = p(e - 0.023, a, h2),
            C = p(e - 0.012, b - (0.042 * azar()) / filas, h2),
            D = p(s + 0.016, b, h);
          cara(elige(tintes), A, B, C, D, 0.787 + 0.299 * azar());
          cara(tintes[2], A, p(s + 0.013, pie), p(e - 0.023, a), B);
          s = e;
        }
      }
    }
  }
  function cerrar(nombre?: string) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vert, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({
      roughness: 0.974,
      vertexColors: true,
      flatShading: true,
      side: T.DoubleSide,
    });
    const rocas = new T.Mesh(g, m);
    rocas.name = 'Piedra de Timijiraque';
    rocas.castShadow = rocas.receiveShadow = true;
    if (nombre) o.marcar(nombre, rocas);
    else o.recortables.push(m);
    o.t.escena.add(rocas);
    return rocas;
  }
  return { cara, elige, roca, tramo, muro, cerrar };
}
export type Cantera = ReturnType<typeof cantera>;
