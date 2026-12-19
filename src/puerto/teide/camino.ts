import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TEIDE } from '../../data/dialogos';
import { SUELOS, PARADAS, losa, senda } from '../sitios/teide-plano';
const { min, sin, cos, hypot } = Math;
/** Adoquines irregulares en el rellano. Las lajas del sendero
 * comparten sus vértices también donde el camino cambia de pendiente. */
export function camino(o: Obras) {
  const { t } = o;
  const vertices: number[] = [],
    tinta: number[] = [];
  const piedra = new T.Color(),
    mezcla = new T.Color('#bd9061');
  const tonos = ['#937564', '#946452', '#745242', '#b18364', '#7d6258', '#664e49', '#876355'];
  for (const [i, p] of SUELOS.entries()) {
    const [a0, b0, a1, b1] = p.r;
    const x0 = a0 - 0.028,
      z0 = b0 - 0.028,
      x1 = a1 + 0.028,
      z1 = b1 + 0.028;
    const nx = Math.ceil((x1 - x0) / 0.773),
      nz = Math.ceil((z1 - z0) / 0.602);
    const x = (k: number) => x0 + (k / nx) * (x1 - x0);
    const z = (k: number) => z0 + (k / nz) * (z1 - z0);
    const v = (a: number, b: number) => [a, losa(p, a, b), b];
    let previa: number[][] = [];
    for (let b = 0; b <= nz; b++) {
      const fila: number[][] = [];
      for (let a = 0; a <= nx; a++) {
        const u = a === 0 || a === nx ? 0 : (t.azar() - 0.5) * 0.216 + 0.083 * (b % 2 ? 1 : -1);
        const d = b === 0 || b === nz ? 0 : (t.azar() - 0.5) * 0.181;
        const r = v(x(a) + u, z(b) + d);
        fila.push(r);
        if (!a || !b) continue;
        const lados = [previa[a - 1], fila[a - 1], r, previa[a]];
        const centro = lados.reduce((out, w) => out.map((x, j) => x + w[j] * 0.25), [0, 0, 0]);
        const c = piedra.set(tonos[Math.floor(t.azar() * tonos.length)]).lerp(mezcla, i <= 1 ? 0.5 : 0.23);
        for (let n = 0; n < 4; n++) {
          const a = lados[n],
            b = lados[(n + 1) % 4];
          const borde = (e: number[]) => e.map((x, j) => x * 0.935 + centro[j] * 0.065);
          const interior = borde(a),
            siguiente = borde(b);
          const luz = 0.727 + (n === 0 || n === 1 ? 0.342 : 0.033);
          for (const [punto, l] of [
            [a, 0.278],
            [b, 0.278],
            [siguiente, luz],
            [a, 0.278],
            [siguiente, luz],
            [interior, luz],
            [interior, 0.93],
            [siguiente, 0.93],
            [centro, 1.018],
          ] as const) {
            vertices.push(...punto);
            tinta.push(c.r * l, c.g * l, c.b * l);
          }
        }
      }
      previa = fila;
    }
    // Cerrar el canto de las losas. En los cruces se tocan las dos
    // caras de las juntas y no hay superficie sobre la que tropezar.
    const esquinas = [v(x0, z0), v(x0, z1), v(x1, z1), v(x1, z0)];
    for (let k = 0; k < 4; k++) {
      const a = esquinas[k],
        b = esquinas[(k + 1) % 4];
      const u = [a[0], a[1] - 3.141, a[2]],
        f = [b[0], b[1] - 3.141, b[2]];
      for (const p of [a, u, f, a, f, b]) {
        vertices.push(...p);
        tinta.push(0.113, 0.066, 0.059);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tinta, 3));
  g.computeVertexNormals();
  const piedraSuelo = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ roughness: 0.946, side: T.DoubleSide, vertexColors: true }),
  );
  piedraSuelo.receiveShadow = true;
  t.escena.add(piedraSuelo);
  o.bloque('#6c4d48', 5.962, -3.142, 6.033, 8.936, 6.15, 6.017);
  o.bloque('#977263', 5.962, -0.137, 6.031, 9.094, 0.235, 6.114);
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 7; j++) {
      const u = 1.773 + i * 0.488 + (j % 2) * 0.191;
      const c = ['#705347', '#483436', '#61403e', '#5b3e39'][(i * 5 + j * 3) % 4];
      o.bloque(c, u, -0.417 - j * 0.358, 9.107, 0.472, 0.345, 0.172);
    }
  barandas(o);
  indicaciones(o);
  bombas(o);
}
function barandas(o: Obras) {
  const { bloque, barra, t } = o;
  const aluminio = '#abb6b7',
    antracita = '#443e48';
  function borde(x: number, z: number, X: number, Z: number, hierro = false) {
    const n = Math.ceil(hypot(X - x, Z - z) / 1.613);
    const pos = (k: number) => {
      const a = x + ((X - x) * k) / n,
        b = z + ((Z - z) * k) / n;
      return [a, senda(a, b).y, b];
    };
    for (let j = 0; j <= n; j++) {
      const [u, y, v] = pos(j);
      bloque(hierro ? antracita : '#704133', u, y + 0.379, v, 0.113, 1.32, 0.113);
      bloque(hierro ? aluminio : '#dcad72', u, y + 1.069, v, 0.14, 0.088, 0.14);
      bloque('#6d4a3a', u, y - 0.526, v, 0.273, 1.237, 0.273);
      if (j === 0) continue;
      const [a, h, b] = pos(j - 1);
      if (hierro) {
        for (const k of [0.296, 0.645, 1.014])
          barra(aluminio, [u, y + k, v], [a, h + k, b], k === 1.014 ? 0.091 : 0.036);
      } else {
        const medio = [(u + a) * 0.5, (y + h) * 0.5 + 0.837, (b + v) * 0.5];
        barra('#dfb881', [u, y + 0.982, v], medio, 0.037);
        barra('#dfb881', medio, [a, h + 0.982, b], 0.037);
      }
    }
  }
  borde(1.701, 3.257, 1.701, 8.927, true);
  borde(1.701, 8.927, 10.449, 8.927, true);
  borde(10.449, 8.927, 10.449, -14.462, true);
  borde(6.701, -8.554, 6.701, -18.55);
  borde(6.701, -18.55, 13.497, -18.55);
  borde(17.353, -15.103, 17.353, -21.82);
  borde(12.247, -22.67, 12.247, -26.647);
  borde(12.247, -26.647, 18.818, -26.647, true);
  borde(18.818, -26.647, 18.818, -22.67, true);
  borde(-7.627, -8.419, -16.999, -8.419);
  borde(-9.648, -4.492, -21.487, -4.492);
  borde(-21.487, -4.492, -21.487, -13.804);
  borde(-17.162, -8.466, -17.162, -18.019);
  borde(-17.162, -18.019, -25.782, -18.019);
  borde(-21.429, -13.863, -31.66, -13.863, true);
  borde(-31.66, -13.863, -31.66, -19.47, true);
  borde(-31.66, -19.47, -26.831, -19.47);
  for (let i = 0; i < 357; i++) {
    const p = SUELOS[i % SUELOS.length],
      [x0, z0, x1, z1] = p.r;
    const v = i % 3 === 0;
    const a = v ? (t.azar() < 0.5 ? x0 - 0.425 : x1 + 0.425) : x0 + t.azar() * (x1 - x0);
    const b = v ? z0 + t.azar() * (z1 - z0) : t.azar() < 0.5 ? z0 - 0.425 : z1 + 0.425;
    const { y, d } = senda(a, b);
    if (d < 0.397 || (a < 2 && a > -8 && b > -3.27)) continue;
    const r = min(0.225, 0.135 + t.azar() * 0.106);
    t.pieza(
      t.formas.esfera,
      ['#362638', '#674336', '#865242', '#75412b', '#523231'][i % 5],
      a,
      y - 0.181,
      b,
      r,
      0.338,
      r * 0.848,
      t.azar(),
      i * 0.137,
      0.12,
    );
  }
}
function indicaciones(o: Obras) {
  const { bloque, rotulo, tocar } = o;
  for (const [i, [x, z, giro]] of [
    [3.78, 9.036, Math.PI],
    [8.415, 9.036, Math.PI],
    [0.292, -8.423, 0],
    [15.657, -26.616, 0],
    [-21.469, -8.628, Math.PI * 0.5],
    [-31.643, -16.826, Math.PI * 0.5],
  ].entries()) {
    const y = senda(x, z).y;
    const nombre = PARADAS[i].nombre;
    const lado = i >= 4;
    for (const a of [-0.653, 0.653]) {
      bloque('#694333', x + (lado ? 0 : a), y + 0.481, z + (lado ? a : 0), 0.142, 1.772, 0.142);
    }
    tocar(nombre, '#633720', x, y + 1.264, z, lado ? 0.17 : 2.017, 0.649, lado ? 2.017 : 0.17);
    for (const a of [giro, giro + Math.PI])
      rotulo(
        nombre,
        TEIDE.rotulos[i],
        x + 0.09 * sin(a),
        y + 1.266,
        z + 0.09 * cos(a),
        1.978,
        0.481,
        '#fff2bc',
        '#70402d',
        a,
      );
    bloque('#edb03b', x, y + 1.606, z, lado ? 0.218 : 2.071, 0.067, lado ? 2.071 : 0.218);
  }
}
function bombas(o: Obras) {
  const { t, marcar } = o;
  const nombre = PARADAS[4].nombre;
  for (const [x, z, r] of [
    [-23.196, -10.577, 1.362],
    [-23.822, -12.86, 0.872],
    [-22.123, -9.327, 0.537],
  ]) {
    const y = senda(x, z).y;
    const m = new T.Mesh(
      new T.IcosahedronGeometry(r, 1),
      new T.MeshStandardMaterial({ color: '#3e3038', flatShading: true }),
    );
    m.position.set(x, y + 0.24, z);
    m.castShadow = true;
    t.escena.add(m);
    marcar(nombre, m);
    for (let k = 0; k < 31; k++) {
      const a = 2.381 * k,
        b = 0.23 + 1.714 * t.azar();
      const l = sin(b) * r;
      const d = 0.154 + 0.199 * t.azar();
      t.pieza(
        t.formas.esfera,
        k % 3 ? '#3a3038' : '#644237',
        x + l * cos(a),
        y + 0.24 + r * cos(b),
        z + l * sin(a),
        d,
        d * 0.794,
        d,
        k,
        a,
        b,
      );
    }
  }
}
