import * as T from 'three';
import { META, PISTA } from '../../sistemas/Camion';
import { tallerDePiezas } from '../piezas';

const { sin, cos, abs, atan, max } = Math;
const { smoothstep } = T.MathUtils;
export const CARRIL = 1.073;
export const BORDE = 2.384;
export const INICIO_PUENTE = 21.76;
export const FIN_PUENTE = 27.83;
export const centro = (s: number) => 4.08 * sin(0.164 * s - 0.5) + 1.08 * sin(0.284 * s - 1.6);
export const altura = (s: number) => 1.01 + 0.065 * (META - s) + 0.23 * sin(0.241 * s);
export const angulo = (s: number) => -atan(0.66912 * cos(0.164 * s - 0.5) + 0.30672 * cos(0.284 * s - 1.6));
export const cuesta = (s: number) =>
  atan((-0.065 + 0.05543 * cos(0.241 * s)) * cos(angulo(s)));

export function colocar(s: number, lado = 0, alto = 0) {
  const giro = angulo(s);
  return new T.Vector3(centro(s) + lado * cos(giro), altura(s) + alto, -s - lado * sin(giro));
}

export function tierra(x: number, z: number) {
  const s = -z;
  const margen = abs(x - centro(s));
  const ladera = smoothstep(margen, 3.68, 11) * (1.07 + 0.717 * sin(s * 0.461 + x * 0.216) + 0.343 * cos(x * 1.22));
  const barranco = 3.544 * smoothstep(s + x * 0.315, 19.8, 24.5)
    * (1 - smoothstep(s + x * 0.315, 24.5, 28.83));
  const costa = smoothstep(s, 81, 93);
  return altura(s) - 0.328 - barranco + ladera * (1 - costa) + 0.061 * sin(2.1 * x + 0.191 * z)
    - 4.14 * max(smoothstep(s, 95.49, 99.72), smoothstep(margen, 6.96, 11.46) * costa);
}

function laderas(padre: T.Group, azar: () => number) {
  const nx = 37, nz = 96;
  const g = new T.PlaneGeometry(1, 1, nx, nz);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = (i % (nx + 1) - nx / 2 + (azar() - 0.5) * 0.683) * 1.684;
    const z = (Math.floor(i / (nx + 1)) + (azar() - 0.5) * 0.63) * 1.367 - 106;
    p.setXYZ(i, x, tierra(x, z), z);
  }
  const geo = g.toNonIndexed(), pos = geo.attributes.position;
  const color: number[] = [];
  const hierba = new T.Color('#a6bd56'), trigo = new T.Color('#d7a65a');
  const lava = new T.Color('#504054'), espuma = new T.Color('#655756');
  for (let i = 0; i < pos.count; i += 3) {
    const x = pos.getX(i), s = -pos.getZ(i);
    const surco = sin(x * 0.74 + s * 0.17) + cos(s * 0.83 - x * 0.329);
    const seco = smoothstep(s + 2.7 * surco, 25, 68);
    const c = hierba.clone().lerp(trigo, 0.293 + 0.11 * surco + 0.39 * seco);
    const roca = smoothstep(s + 2.88 * surco, 49.5, 75.6);
    c.lerp(i % 2 ? lava : espuma, max(roca, smoothstep(altura(s) - pos.getY(i), 0.72, 2.11)))
      .multiplyScalar(0.863 + 0.264 * azar());
    for (let k = 0; k < 3; k++) color.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const suelo = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }));
  suelo.receiveShadow = true;
  padre.add(suelo);
  g.dispose();
}

/** Una carretera de tierra marcada con tiza. En el barranco se ven las
 * traviesas de madera entre los dos pretiles y en los cruces hay apartaderos. */
export function carretera(padre: T.Group, azar: () => number) {
  laderas(padre, azar);
  const verts: number[] = [], colores: number[] = [];
  function tira(s: number, fin: number, x0: number, x1: number, y0: number, y1: number, tono: string) {
    const a = colocar(s, x0, y0), b = colocar(s, x1, y1);
    const c = colocar(fin, x1, y1), d = colocar(fin, x0, y0);
    const t = new T.Color(tono);
    for (const p of [a, b, d, b, c, d]) {
      verts.push(p.x, p.y, p.z);
      colores.push(t.r, t.g, t.b);
    }
  }
  const { pieza, reunir, bola } = tallerDePiezas();
  const pasos = PISTA.filter(p => p.tipo === 'cruce');
  for (let j = -35; j < 256; j++) {
    const s = j * 0.375, fin = s + 0.375;
    const puente = s >= INICIO_PUENTE && s < FIN_PUENTE;
    const ancho = puente ? 2.214 : BORDE;
    const tono = puente ? j % 2 ? '#a86939' : '#c48149' : j % 5 === 0 ? '#deae70' : '#e1b273';
    tira(s, fin, -ancho, ancho, 0, 0, tono);
    for (const lado of [-1, 1]) {
      const borde = ancho * lado, interior = (ancho - 0.175) * lado;
      tira(s, fin, lado < 0 ? borde : interior, lado < 0 ? interior : borde,
        0.017, 0.017, puente ? '#efb665' : '#f7d391');
      const salida = lado === 1 && pasos.some(p => abs(s - p.s) < 2.91);
      const margen = salida ? 4.35 : ancho;
      if (salida) tira(s, fin, ancho, margen, -0.003, -0.003, '#cf9a60');
      tira(s, fin, margen * lado, margen * lado, lado === 1 ? 0 : -0.739, lado === 1 ? -0.739 : 0,
        puente ? '#693924' : '#976245');
      if (puente) {
        const a = colocar((s + fin) / 2, lado * 2.168, 0.444);
        pieza('#623925', a.x, a.y, a.z, 0.111, 0.122, 0.568, undefined, 0, angulo(s));
        if (j % 2 === 0) {
          pieza('#804f30', a.x, a.y - 0.46, a.z, 0.181, 1.129, 0.18, undefined, 0, angulo(s));
          pieza('#ffcb72', a.x, a.y + 0.138, a.z, 0.197, 0.084, 0.208, undefined, 0, angulo(s));
        }
      } else {
        const h = colocar(s + 0.145, lado * (0.32 + azar() * 1.76), 0.012);
        pieza(j % 3 ? '#c59054' : '#f6d29a', h.x, h.y, h.z,
          0.046 + azar() * 0.123, 0.017, 0.224, bola, cuesta(s), angulo(s));
        if (j % 4 === 0 && !salida) {
          const u = colocar(s, lado * 2.442, -0.134);
          pieza(j % 8 ? '#795442' : '#6a5349', u.x, u.y, u.z, 0.561, 0.713, 0.94, bola, 0.14, angulo(s) + 0.072);
        }
      }
    }
    if (j % 26 === 0) reunir(padre);
    if (puente) tira(s, s + 0.026, -ancho, ancho, 0.006, 0.006, '#643425');
    else if (j % 4 === 0) tira(s, fin, -0.042, 0.042, 0.014, 0.014, '#fff3cf');
  }
  for (const cruce of pasos) {
    for (const s of [cruce.s - 2.99, cruce.s + 3.01]) {
      const p = colocar(s, 3.31, -0.262);
      pieza('#ae7543', p.x, p.y, p.z, 2.216, 0.456, 0.712, bola, 0, angulo(s));
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = (i - 5) * 0.442;
    for (let j = 0; j < 2; j++) tira(META - 0.442 + j * 0.442, META + j * 0.442, x, x + 0.442,
      0.027, 0.027, (i + j) % 2 ? '#fffaeb' : '#364754');
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const calzada = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }));
  calzada.receiveShadow = true;
  calzada.castShadow = true;
  padre.add(calzada);
  reunir(padre);
}
