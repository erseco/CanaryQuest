import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { cota } from '../sitios/garoe-plano';

export const rojo = ['#ac6252', '#87493d', '#a55745', '#803f32', '#c38458', '#623e32', '#975744'];
export const pardo = ['#6c4a3c', '#927160', '#634b43', '#533d3e', '#804c39', '#806050', '#a17354'];
export const tabla = ['#a46035', '#9d552b', '#995d31', '#b57648', '#af673c', '#bd7851', '#a36339'];
export const rubia = ['#d99d6d', '#e3b27e', '#dfa877', '#cf905d', '#ddaa7d'];
export const oscura = ['#7b462f', '#73412a', '#703121', '#7a4930', '#653820'];
const { cos, sin } = Math;
export function canteria(o: Obras) {
  const { azar } = o.t;
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const tono = new T.Color(),
    mate = new T.Color();
  /** Dos coronas de lajas, con los cantos superiores biselados. El eje
   * largo sigue la hilada aun cuando ésta dobla en el recodo. */
  function piedra(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a: number,
    tintes: string[],
    talo = 0,
    brillo = 1,
  ) {
    const base = pos.length / 3,
      ancho = w * 0.518,
      fondo = d * 0.516;
    const c = cos(a),
      s = sin(a),
      f = 0.615 + 0.237 * azar(),
      g = 0.526 + 0.321 * azar();
    const lados = [
      [-1, -f],
      [-g, -1],
      [f, -1],
      [1, -g],
      [1, f],
      [g, 1],
      [-f, 1],
      [-1, g],
    ];
    mate.set(tintes[Math.floor(azar() * tintes.length)]).multiplyScalar(brillo);
    const caida = (azar() - 0.5) * 0.216,
      desfase = (azar() - 0.52) * 0.112;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 8; j++) {
        const [bx, bz] = lados[j];
        const u = (bx * (i === 0 ? 0.945 : i === 1 ? 1 : 0.798) + desfase * i + (azar() - 0.5) * 0.133) * ancho;
        const v = bz * (i === 2 ? 0.767 : 1) * fondo + (azar() - 0.5) * 0.097 * d;
        const m = i === 0 ? -0.498 : i === 1 ? 0.259 : 0.499;
        const t = (m + caida * bx + 0.109 * (azar() - 0.5)) * h;
        pos.push(x + u * c - v * s, y + t + u * talo, z + v * c + u * s);
        tono.copy(mate).multiplyScalar((i === 0 ? 0.572 : i === 1 ? 0.829 : 1.021) * (0.886 + 0.216 * azar()));
        col.push(tono.r, tono.g, tono.b);
        if (i) {
          const q = base + i * 8 + j,
            b = base + i * 8 + ((j + 1) % 8);
          idx.push(q - 8, q, b, b, b - 8, q - 8);
        }
      }
    for (let j = 1; j < 7; j++) idx.push(base, base + j, base + j + 1, base + 16, base + 17 + j, base + 16 + j);
  }
  function cerrar() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ roughness: 1, flatShading: true, vertexColors: true });
    const rocas = new T.Mesh(g, m);
    rocas.name = 'Piedra de Ventejís';
    rocas.receiveShadow = rocas.castShadow = true;
    o.recortables.push(m);
    o.t.escena.add(rocas);
  }
  function muro(x: number, z: number, X: number, Z: number, h = 0.61, d = 0.358, capas = 3, tintes = pardo) {
    const l = Math.hypot(X - x, Z - z),
      a = Math.atan2(Z - z, X - x),
      dx = cos(a),
      dz = sin(a);
    const y = cota(x, z),
      Y = cota(X, Z),
      altura = h / capas;
    o.t.pieza(
      o.t.formas.caja,
      tintes[3],
      (x + X) / 2,
      (y + Y) / 2 + 0.383 * h,
      (z + Z) / 2,
      l + 0.09,
      0.954 * h,
      d * 0.81,
      0,
      -a,
      Math.atan2(Y - y, l),
    );
    for (let i = 0; i < capas; i++) {
      const n = Math.max(1, Math.round(l / (altura * (1.466 + 0.635 * azar()) + 0.152)));
      let anterior = 0;
      for (let j = 0; j < n; j++) {
        const borde = j === n - 1 ? l : (j + 0.758 + azar() * 0.5) * (l / n),
          u = (borde + anterior) * 0.5;
        const b = x + u * dx,
          c = z + u * dz;
        piedra(
          b,
          cota(b, c) + (i + 0.475) * altura,
          c,
          borde - anterior,
          1.121 * altura,
          d * (0.981 + 0.234 * azar()),
          a,
          tintes,
          (Y - y) / l,
          i === capas - 1 ? 1.154 : 0.95,
        );
        anterior = borde;
      }
    }
  }
  return { piedra, muro, cerrar };
}
export type Canteria = ReturnType<typeof canteria>;

export function tablones(
  o: Obras,
  x: number,
  z: number,
  X: number,
  Z: number,
  y: number,
  ancho = 0.196,
  colores = tabla,
  cruzado = false,
) {
  const l = cruzado ? X - x : Z - z,
    n = Math.ceil(l / ancho);
  const a = l / n;
  const { azar, pieza, formas } = o.t;
  o.bloque('#4b2821', (x + X) / 2, y - 0.114, (z + Z) / 2, X - x, 0.122, Z - z);
  for (let j = 0; j < n; j++) {
    const k = a * (j + 0.5);
    const u = cruzado ? x + k : (x + X) / 2,
      v = cruzado ? (z + Z) / 2 : z + k;
    const w = cruzado ? a - 0.009 : X - x,
      d = cruzado ? Z - z : a - 0.009;
    o.bloque(colores[Math.floor(azar() * colores.length)], u, y - 0.037, v, w, 0.074, d);
    if (j % 2 === 0)
      for (const e of [-1, 1]) {
        pieza(
          formas.esfera,
          '#4e3827',
          u + e * (cruzado ? 0 : w * 0.475),
          y,
          v + e * (cruzado ? d * 0.473 : 0),
          0.014,
          0.008,
          0.014,
        );
      }
    if (j % 3 === 0)
      pieza(
        formas.esfera,
        '#824b30',
        u + w * (azar() - 0.5) * 0.77,
        y,
        v + d * (azar() - 0.5) * 0.77,
        cruzado ? 0.017 : 0.084,
        0.004,
        cruzado ? 0.071 : 0.02,
        0,
        0.079,
      );
  }
}

export function banco(o: Obras, x: number, y: number, z: number, l: number) {
  for (const i of [-1, 1]) {
    o.bloque('#4e382a', x, y + 0.188, z + i * l * 0.368, 0.417, 0.374, 0.134);
    o.bloque('#352c2a', x, y + 0.345, z + i * l * 0.368, 0.531, 0.063, 0.149);
  }
  for (let i = 0; i < 3; i++) o.bloque(oscura[i], x + (i - 1) * 0.177, y + 0.418, z, 0.165, 0.082, l);
}
