import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { ALTO, LOMA, CUEVA, PATIO, PIE, SUELOS } from '../sitios/reyes-plano';
const { min, max, sin, cos, hypot, abs } = Math;
const { smoothstep: suave, lerp, clamp } = T.MathUtils;
const pendiente = (x: number, a: number, b: number) => clamp((x - a) / (b - a), 0, 1);

export function alPaso(x: number, z: number) {
  let d = Infinity;
  for (const {
    r: [a, b, c, e],
  } of SUELOS)
    d = min(d, max(0, a - x, x - c) ** 2 + max(0, b - z, z - e) ** 2);
  return Math.sqrt(d);
}
export function nivel(x: number, z: number) {
  const patio = lerp(PATIO, PIE, pendiente(z, 14.315, 24.21));
  const subida = (ALTO - LOMA) * pendiente(-z, 30.4, 37.1) + (LOMA - CUEVA) * pendiente(-z, 0.473, 15.27);
  const cuesta =
    CUEVA +
    subida * (1 - suave(-x, 19.871, 23.252)) -
    (CUEVA - PATIO) * pendiente(z, 3.731, 11.616) * (1 - suave(-x, 18.05, 23.33));
  return lerp(patio, cuesta, max(suave(-x, 11.612, 13.836), suave(-z, 22.331, 24.378)));
}
/** Más allá del tramo pisable la pista de los pastores se pierde
 * en la loma. La HI-506 se curva al pie de la rampa de entrada. */
export function traza(z: number) {
  return 0.19 - 4.78 * suave(-z, 44, 58) + 12.76 * suave(-z, 57, 79);
}
export function pista(x: number, z: number) {
  return z > -39.21 ? 90 : abs(x - traza(z));
}
export function curva(x: number, z: number) {
  if (z < 10.75) return 90;
  return abs(hypot(x, z - 10.75) - 18.943);
}
function altura(x: number, z: number, d = alPaso(x, z)) {
  const v = nivel(x, z);
  const borde = max(x - 13.731, -11.392 - x, -22.411 - z, z - 10.829);
  if (borde <= 0) return v - 0.029;
  if (d < 0.763) return v;
  const via = curva(x, z),
    paso = pista(x, z);
  const alto = suave(d, 0.763, 8.116) * suave(borde, 0, 3.952);
  const ondulado =
    0.151 * sin(x * 0.917 + z * 0.592) + 0.113 * sin(z * 0.815 - x * 0.639) + 0.083 * sin(x * 2.675) * cos(z * 2.868);
  const ladera =
    6.273 + 2.331 * cos(x * 0.182 + z * 0.152) + 1.711 * sin(z * 0.298 - x * 0.068) + 0.586 * sin(x * 0.271 - z * 0.501);
  const este = suave(x + 1.91 * cos(z * 0.311), 14.27, 43.142);
  const cima = suave(-z + sin(x * 0.363), 34, 78.667);
  const oeste = suave(-x, 24.31, 55.291);
  const sur = suave(z, 13.297, 48.81);
  const cono = 5.632 * suave(18.943 - hypot(x - 22.74, z - 32.45), 0, 18.943);
  const cueva = 3.452 * suave(7.857 - hypot(x + 26.497, z + 5.774), 0, 6.776);
  const altozano = este * 1.173 + cima + oeste * 0.727;
  let colina = altozano * ladera + ondulado + cono + cueva - sur * 8.435 + este * 3.93 + 4.379 * cima;
  colina = lerp(colina, min(8.336, max(0, -z - 43) * 0.129) + 0.092 * sin(z * 0.803), 1 - suave(paso, 2.13, 21.863));
  colina *= suave(via, 1.9, 8.136);
  return v + alto * colina;
}
function cortes(i: 0 | 1) {
  const n = new Set<number>([-125, -81, -68, -59, -54, -49, 48, 54, 59, 68, 81, 125]);
  for (let a = -45; a <= 45; a++) n.add(a);
  if (i === 1) for (let a = -76; a < -45; a += 2) n.add(a);
  for (const { r } of SUELOS) {
    n.add(r[i]);
    n.add(r[i + 2]);
  }
  return [...n].sort((a, b) => a - b);
}
const x = cortes(0),
  z = cortes(1);
function tramo(eje: number[], n: number) {
  let i = 0,
    fin = eje.length - 1;
  while (i + 1 < fin) {
    const k = (i + fin) >> 1;
    if (eje[k] <= n) i = k;
    else fin = k;
  }
  return [eje[i], eje[i + 1], (n - eje[i]) / (eje[i + 1] - eje[i])];
}
export function cota(px: number, pz: number) {
  const [a, b, u] = tramo(x, px),
    [c, d, v] = tramo(z, pz);
  return v > u
    ? altura(a, c) * (1 - v) + altura(b, d) * u + altura(a, d) * (v - u)
    : altura(a, c) * (1 - u) + altura(b, d) * v + altura(b, c) * (u - v);
}
export function relieve(o: Obras) {
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const { azar } = o.t;
  const seco = new T.Color('#c7965c'),
    tierra = new T.Color('#ab623c'),
    mata = new T.Color('#728740'),
    trigo = new T.Color('#bda758');
  const asfalto = new T.Color('#746e6c');
  const camino = new T.Color('#daa566'),
    roca = new T.Color('#574644'),
    c = new T.Color();
  for (const [j, b] of z.entries())
    for (const [i, a] of x.entries()) {
      const d = alPaso(a, b),
        v = altura(a, b, d);
      const p =
        0.47 +
        0.156 * sin(a * 0.643 - b * 0.211) +
        0.121 * cos(b * 0.418) +
        0.116 * sin(b * 0.538 - a * 0.366) +
        0.188 * azar();
      const retamar = suave(d, 0.783, 3.817) * suave(2 * abs(a) + abs(b), 19, 41);
      const almagre = suave(b, 9.247, 18.46);
      c.copy(tierra)
        .lerp(seco, p * (1 - almagre * 0.794))
        .lerp(trigo, retamar * 0.516);
      c.lerp(mata, retamar * (0.414 + 0.53 * suave(p, 0.327, 0.792)));
      if (a < -20 && b < 5) c.lerp(roca, 0.367 * (1 - suave(hypot(a + 26, b + 2), 4, 11)));
      c.lerp(camino, 0.815 * (1 - suave(d, 0.08, 0.644 + 0.322 * cos(a * 3.16 + b * 2.75))));
      const paso = pista(a, b);
      c.lerp(camino, 0.916 * (1 - suave(paso, 1.136, 2.21)));
      if (paso < 2.367) c.lerp(trigo, 0.24 * (1 - suave(paso, 0.21, 0.576)));
      c.lerp(asfalto, (1 - suave(curva(a, b), 1.371, 2.263)) * suave(b, 11.67, 16.572));
      c.multiplyScalar(0.765 + 0.283 * azar());
      pos.push(a, v, b);
      col.push(c.r, c.g, c.b);
      if (i && j) {
        const q = j * x.length + i,
          p = q - x.length;
        idx.push(p - 1, q - 1, q, p - 1, q, p);
      }
    }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const ladera = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
  ladera.name = 'Las lomas de La Dehesa';
  ladera.receiveShadow = true;
  o.t.escena.add(ladera);
}

/** Las juntas se dibujan en una única malla plana. Las piezas de los
 * extremos acaban justo donde cambian las pendientes del empedrado. */
export function losas(o: Obras) {
  const { azar } = o.t;
  const vertices: number[] = [],
    tintes: number[] = [],
    idx: number[] = [];
  const c = new T.Color();
  function cara(x0: number, z0: number, x1: number, z1: number, tinte: string, subir: number, luz = 1) {
    const p = vertices.length / 3;
    c.set(tinte).multiplyScalar(luz);
    for (const [x, z] of [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ]) {
      vertices.push(x, nivel(x, z) + subir, z);
      tintes.push(c.r, c.g, c.b);
    }
    idx.push(p, p + 1, p + 2, p, p + 2, p + 3);
  }
  const claro = ['#bbb2a4', '#bab1a9', '#aca49f', '#cec3b8', '#c4bcb2', '#a5a2a3'];
  const gris = ['#766760', '#857c72', '#696260', '#918473', '#756c68', '#968d7c'];
  function poner(a: number, b: number, d: number, e: number, fuerte = false) {
    const colores = fuerte ? gris : claro;
    const nx = Math.ceil((d - a) / (fuerte ? 0.451 : 0.891)),
      nz = Math.ceil((e - b) / (fuerte ? 0.331 : 0.524));
    const dx = (d - a) / nx,
      dz = (e - b) / nz;
    cara(a, b, d, e, fuerte ? '#514338' : '#7b7470', 0.001);
    for (let i = 0; i < nz; i++) {
      const z = b + i * dz,
        z2 = z + dz;
      for (let j = -(i % 2); j < nx; j++) {
        const x = a + (j + 0.5 * (i % 2)) * dx;
        const v = colores[Math.floor(azar() * colores.length)];
        const hueco = fuerte ? 0.013 : 0.006;
        cara(max(a, x) + hueco, z + hueco, min(x + dx, d) - hueco, z2 - hueco, v, 0.005, 0.914 + 0.179 * azar());
      }
    }
  }
  poner(-9.624, 0.038, 9.561, 6.237);
  poner(-3.856, 6.237, 3.857, 11.363);
  poner(-9.624, -17.463, -3.381, 0.038);
  poner(3.382, -17.463, 9.561, 0.038);
  poner(-9.624, -21.721, 9.561, -17.463);
  poner(-11.616, 11.363, 3.919, 14.315, true);
  poner(-13.84, 11.616, -11.616, 14.315, true);
  poner(-17.372, 11.616, -13.84, 14.315, true);
  poner(-1.601, 14.315, 1.601, 24.21, true);
  poner(-17.372, 3.731, -14.046, 11.616, true);
  poner(-17.372, -0.473, -14.046, 3.731, true);
  poner(-17.372, -15.27, -14.046, -0.473, true);
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  g.computeVertexNormals();
  const suelo = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.957,
      polygonOffset: true,
      polygonOffsetFactor: -0.41,
      polygonOffsetUnits: -1,
    }),
  );
  suelo.name = 'El empedrado';
  suelo.receiveShadow = true;
  o.t.escena.add(suelo);
}
