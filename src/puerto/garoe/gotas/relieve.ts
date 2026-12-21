import * as T from 'three';
import type { TallerSalon } from '../../pena/madera';
import { ANCHO, FONDO, TRAMOS, ALTO_BARRERA, type Tablero } from '../../../sistemas/Gotas';
const { min, max, sin, cos, hypot, PI } = Math;
const r = T.MathUtils.smoothstep;
const color = (n: string) => new T.Color(n);
const gamas = [
  ['#225d32', '#60a042', '#99cf56', '#b5de55', '#2d632f'],
  ['#6c3e3a', '#b37756', '#cf926a', '#dc9561', '#512f35'],
  ['#8c4c36', '#d79052', '#ebac65', '#ffd077', '#914338'],
];

/** El borde visible comparte esquinas con las colisiones. Se redondean los
 * salientes entre dos celdas y las paredes conservan el color de cada capa. */
export function estrato(g: T.Group, n: number) {
  const t = TRAMOS[n];
  const div = 6,
    columnas = ANCHO * div,
    filas = FONDO * div;
  const pos: number[] = [],
    tintes: number[] = [],
    caras: number[] = [];
  const [oscuro, medio, claro, canto, lado] = gamas[n].map(color);
  const vetas = n === 0 ? color('#98c74f') : color('#da9960');
  function punto(x: number, y: number, z: number, c: T.Color) {
    pos.push(x, y, z);
    tintes.push(c.r, c.g, c.b);
    return pos.length / 3 - 1;
  }
  const existe = (x: number, z: number) => !!t.mapa[z]?.[x] && t.mapa[z][x] !== '#';
  const borde = (x: number, z: number) => {
    let d = 2;
    for (let j = Math.floor(z) - 1; j <= z + 2; j++)
      for (let i = Math.floor(x) - 1; i <= x + 2; i++) {
        if (!existe(i, j)) d = min(d, hypot(max(0, Math.abs(i - x) - 0.5), max(0, Math.abs(j - z) - 0.5)));
      }
    return d;
  };
  const esquinas = [];
  for (let j = 0; j <= FONDO; j++)
    for (let i = 0; i <= ANCHO; i++) {
      let total = 0,
        u = 0,
        v = 0;
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          if (existe(a > 0 ? i : i - 1, b > 0 ? j : j - 1)) {
            total++;
            u += a;
            v += b;
          }
        }
      if (total === 1 || total === 3) {
        const k = total === 1 ? 1 : -1;
        esquinas.push({ x: i - 0.5, z: j - 0.5, u: k * u, v: k * v });
      }
    }
  const largo = columnas + 1;
  for (let j = 0; j <= filas; j++)
    for (let i = 0; i <= columnas; i++) {
      const x = i / div - 0.5,
        z = j / div - 0.5;
      let dx = 0,
        dz = 0;
      // Desplazamiento compartido por los vértices del haz y del canto.
      for (const q of esquinas) {
        const d = (x - q.x) ** 2 + (z - q.z) ** 2;
        if (d > 1.16) continue;
        const w = (1 - r(d, 0, 1.16)) * Math.exp(-3.91 * d);
        dx += w * q.u;
        dz += w * q.v;
      }
      const d = borde(x, z);
      const v1 = sin(x * 1.387 + z * 0.879) + cos(x * 2.519 - z * 0.756);
      const v2 = sin(x * 4.716 - z * 5.129) + cos(z * 7.143 - x * 4.167);
      const u = sin(x * 18.731 + z * 13.822);
      const afectado = 1 - r(d, 0.02, 0.317);
      const k = n ? 0.107 : 0.182;
      const irregular = n ? 0.034 : 0.011;
      const a = x + dx * k + afectado * irregular * u;
      const b = z + dz * k + afectado * irregular * sin(z * 31.71 - x * 13.277);
      const l = n ? 0.46 + 0.094 * v1 + 0.061 * v2 + 0.089 * u : 0.457 + 0.126 * v1 + 0.034 * v2 + 0.027 * u;
      const c = oscuro
        .clone()
        .lerp(medio, r(l, 0.024, 0.52))
        .lerp(claro, r(l, 0.44, 1.08));
      const venas = n ? 0 : 1 - r(Math.abs(cos((x - Math.abs(z - 4) * 0.917) * 2.693 + z * 0.115)), 0.016, 0.498);
      c.lerp(vetas, venas * 0.531).lerp(oscuro, afectado * 0.43);
      for (const p of t.piedras) c.lerp(oscuro, (1 - r(hypot(a - p.x, b - p.z), 0.431, 0.882)) * 0.879);
      const y = n
        ? -0.054 * afectado + 0.015 * v2 + 0.011 * u - 0.024
        : 0.043 * afectado + 0.005 * v1 - 0.023 + 0.014 * venas;
      punto(a, y, b, c);
    }
  const coord = (i: number, l: number) => pos[3 * i + l];
  function pared(a: number, b: number) {
    const pie = (i: number, y: number, c: T.Color) => punto(coord(i, 0), coord(i, 1) + y, coord(i, 2), c);
    const tira = n ? 0.127 : 0.052;
    const v = pie(a, 0.013, canto),
      w = pie(b, 0.013, canto),
      p = pie(a, -tira, canto),
      q = pie(b, -tira, canto);
    caras.push(v, w, p, p, w, q);
    const grosor = n ? 1.267 : 0.172;
    const alto = n ? oscuro : medio;
    const j = pie(a, -tira, alto),
      k = pie(b, -tira, alto),
      l = pie(a, -grosor, lado),
      m = pie(b, -grosor, lado);
    caras.push(j, k, l, l, k, m);
  }
  for (let z = 0; z < FONDO; z++)
    for (let x = 0; x < ANCHO; x++)
      if (existe(x, z)) {
        for (let j = 0; j < div; j++)
          for (let i = 0; i < div; i++) {
            const a = (z * div + j) * largo + x * div + i,
              b = a + 1,
              c = a + largo,
              d = c + 1;
            caras.push(a, c, b, b, c, d);
            if (!j && !existe(x, z - 1)) pared(a, b);
            if (!i && !existe(x - 1, z)) pared(c, a);
            if (j === div - 1 && !existe(x, z + 1)) pared(d, c);
            if (i === div - 1 && !existe(x + 1, z)) pared(b, d);
          }
      }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  geo.setIndex(caras);
  geo.computeVertexNormals();
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: n ? 0.957 : 0.641, flatShading: !!n }),
  );
  g.add(m);
}

export function lomo(o: TallerSalon, t: Tablero) {
  const { p, bola, viga, rama } = o;
  for (const { x0, x1, z0, z1 } of t.barreras) {
    const a = x1 - x0 > z1 - z0;
    const x = (x0 + x1) * 0.5,
      z = (z0 + z1) * 0.5,
      d = max(x1 - x0, z1 - z0) * 0.5;
    const lugar = (h: number, i: number, b = 0) => [x + (a ? i : b), h, z + (a ? b : i)];
    for (const [color, y, w] of [
      ['#895331', 0.051, 0.284],
      ['#ffac29', 0.133, 0.214],
      ['#ffef87', ALTO_BARRERA - 0.038, 0.087],
    ] as const) {
      viga(color, lugar(y, -d), lugar(y, d), w, w, rama);
    }
    for (let i = -d + 0.163; i < d; i += 0.332) {
      const [u, h, v] = lugar(0.159, i);
      p('#ed8022', u, h, v, a ? 0.055 : 0.236, 0.196, a ? 0.236 : 0.055, bola);
    }
    for (const i of [-d, d]) {
      const [u, h, v] = lugar(0.19, i);
      p('#ffdf63', u, h, v, 0.246, 0.312, 0.246, bola);
    }
  }
}

export function anillas(o: TallerSalon, t: Tablero) {
  const { p, aro, cilindro } = o;
  for (const { x, z } of t.poros) {
    p('#622f39', x, 0.029, z, 0.975, 0.041, 0.957, cilindro);
    p('#160f35', x, 0.057, z, 0.798, 0.042, 0.789, cilindro);
    for (const [d, c, y] of [
      [0.923, '#be70f3', 0.081],
      [0.757, '#ffbdfb', 0.093],
      [0.437, '#8147b9', 0.086],
    ] as const) {
      p(c, x, y, z, d, d, 0.602, aro, PI / 2);
    }
  }
}
