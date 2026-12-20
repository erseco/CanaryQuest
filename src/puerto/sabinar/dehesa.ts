import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { ALTO, LOMA, PIE, SUELOS } from '../sitios/sabinar-plano';

const { max, min, sin, cos, hypot, PI, abs } = Math;
const rampa = T.MathUtils.smoothstep;
const fraccion = (f: number) => max(0, min(1, f));

/** Mar de poniente debajo de la calima. El reborde al norte y el
 * cordal del interior se levantan en 3D delante de este cilindro. */
export function cieloDehesa() {
  const b = document.createElement('canvas');
  b.width = 2048;
  b.height = 512;
  const c = b.getContext('2d')!;
  const cielo = c.createLinearGradient(0, 0, 0, 381);
  cielo.addColorStop(0, '#4f9fd8');
  cielo.addColorStop(0.51, '#86cce5');
  cielo.addColorStop(0.84, '#c7e6ea');
  cielo.addColorStop(0.96, '#ffecce');
  cielo.addColorStop(1, '#ffe2b7');
  c.fillStyle = cielo;
  c.fillRect(0, 0, 2048, 512);
  const halo = c.createRadialGradient(1393, 318, 12, 1393, 318, 208);
  halo.addColorStop(0, '#fff5cd');
  halo.addColorStop(0.25, '#ffda88a3');
  halo.addColorStop(1, '#fff3d100');
  c.fillStyle = halo;
  c.fillRect(1174, 93, 430, 330);
  c.fillStyle = '#fffdcf';
  c.beginPath();
  c.arc(1393, 318, 12, 0, PI * 2);
  c.fill();
  for (let i = 0; i < 17; i++) {
    const x = 79 + i * 116,
      y = 106 + 181 * (0.5 + 0.5 * sin(i * 1.824));
    for (let j = 0; j < 2; j++) {
      c.fillStyle = j ? '#fff9e584' : '#f1f8f968';
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = 5 + 16 * (0.52 + 0.48 * cos(k * 0.78 + i * 1.38));
        c.moveTo(x + k * 10 + 23, y + j * 4);
        c.ellipse(x + k * 10, y - 0.76 * r - j * 5, 25, r * 0.86, 0, 0, 2 * PI);
      }
      c.fill();
    }
  }
  const agua = c.createLinearGradient(0, 378, 0, 512);
  agua.addColorStop(0, '#a8ced5');
  agua.addColorStop(0.11, '#67acbd');
  agua.addColorStop(0.44, '#3387a6');
  agua.addColorStop(1, '#246f92');
  c.fillStyle = agua;
  c.fillRect(0, 378, 2048, 139);
  for (let i = 1; i <= 467; i++) {
    const x = (i * 167.871) % 2048,
      y = 378 + ((i * 91.263) % 126);
    c.fillStyle = '#d9f9ff55';
    c.fillRect(x, y, 4 + 12 * sin(i * 53.18) ** 2, 0.74);
  }
  for (let i = 0; i < 184; i++) {
    const y = 380 + i * 0.638;
    c.fillStyle = i % 3 ? '#fff0bf66' : '#fffadc92';
    c.fillRect(1392 + sin(i * 4.782) * (9 + i * 0.267), y, 6 + sin(i * 0.823) * 4, 1.56);
  }
  const mapa = new T.CanvasTexture(b);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}

export function distanciaSendero(x: number, z: number) {
  let d = Infinity;
  for (const {
    r: [a, b, c, e],
  } of SUELOS)
    d = min(d, max(0, a - x, x - c) ** 2 + max(0, b - z, z - e) ** 2);
  return Math.sqrt(d);
}

export function cota(x: number, z: number, d = distanciaSendero(x, z)) {
  const piso = ALTO - (ALTO - PIE) * fraccion((z - 12.62) / 13.19) - (ALTO - LOMA) * fraccion((-x - 8.59) / 10.13);
  if (d < 0.72 || max(abs(x), abs(z)) < 5.94) return piso;
  // Al oeste cae la ladera. La vaguada oriental protege la segunda sabina.
  const monte = rampa(x + 2 * sin(z * 0.342), 19.43, 35.42);
  const norte = rampa(-z + sin(x * 0.287), 13.11, 53.42);
  const sur = rampa(z, 26.37, 58.4);
  const oeste = rampa(-x, 7.579, 43.53);
  const cumbre = 6.019 + 1.91 * sin(x * 0.172 + z * 0.156) + 1.23 * sin(z * 0.086 - x * 0.279) + 0.434 * sin(z * 0.423);
  const roca =
    0.336 * sin(x * 0.848 + z * 0.133) + 0.221 * cos(z * 0.971 + x * 0.285) + 0.093 * sin(x * 2.824) * sin(z * 1.971);
  const conito = 4.37 * rampa(16.2 - hypot(x + 18.47, z - 34.6), 0, 16.2);
  const a =
    (monte * 0.928 + norte * 0.716 + sur * 0.67) * cumbre +
    sur * 4.125 +
    norte * (1.042 + 0.098 * max(0, x)) +
    conito +
    roca +
    1.441 * rampa(x, 8.94, 15.18) * (1 - rampa(x, 15.18, 19.82)) * rampa(-z, -8, 2) -
    0.427 * max(0, -x - 22.71) -
    0.22 * max(0, -x - 12.6) * oeste;
  const arbol = max(abs(x), abs(z));
  return piso + rampa(d, 0.74, 4.52) * rampa(arbol, 5.94, 10.48) * rampa(hypot(x - 18.436, z + 5.27), 2.712, 6.927) * a;
}

/** Meseta, vaguadas y senda comparten la misma superficie. Se insertan
 * exactamente los cambios de pendiente antes de triangular la ladera. */
function eje(x: boolean) {
  const e = new Set<number>([
    -122, -99, -86, -74, -65, -59, -54, -49, -44, -40, -36, -33, -31, 36, 39, 42, 45, 49, 54, 60, 67, 75, 84, 96, 122,
  ]);
  for (let a = -29; a < 34; a += 0.811) e.add(a);
  for (const { r } of SUELOS) {
    for (const a of x ? [r[0], r[2]] : [r[1], r[3]]) {
      for (const k of [...e]) if (abs(k - a) < 0.176) e.delete(k);
      e.add(a);
    }
  }
  return [...e].sort((a, b) => a - b);
}
const este = eje(true),
  sur = eje(false);
function superior(e: number[], p: number) {
  let a = 0,
    b = e.length - 1;
  while (a + 1 < b) {
    const m = (a + b) >> 1;
    if (e[m] < p) a = m;
    else b = m;
  }
  return b;
}
/** En las laderas lejanas un triángulo abarca varios metros y puede
 * dejar una piedra en el aire si se evalúa el relieve sin triangular. */
export function suelo(x: number, z: number) {
  const i = superior(este, x),
    j = superior(sur, z);
  const a = este[i - 1],
    b = este[i],
    c = sur[j - 1],
    d = sur[j];
  const u = (x - a) / (b - a),
    v = (z - c) / (d - c);
  if ((i + j) % 2)
    return u + v <= 1
      ? cota(a, c) * (1 - u - v) + cota(b, c) * u + cota(a, d) * v
      : cota(b, d) * (u + v - 1) + cota(b, c) * (1 - v) + cota(a, d) * (1 - u);
  return v >= u
    ? cota(a, c) * (1 - v) + cota(b, d) * u + cota(a, d) * (v - u)
    : cota(a, c) * (1 - u) + cota(b, d) * v + cota(b, c) * (u - v);
}

export function dehesa(o: Obras) {
  const x = este,
    z = sur,
    verts: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const { azar } = o.t;
  const tierra = new T.Color('#b87946'),
    hierba = new T.Color('#bdab58'),
    seco = new T.Color('#e3b264');
  const pasto = new T.Color('#789346'),
    senda = new T.Color('#d19760'),
    polvo = new T.Color('#f3c883'),
    gris = new T.Color('#a47a5f');
  const color = new T.Color();
  for (const [j, b] of z.entries())
    for (const [i, a] of x.entries()) {
      const d = distanciaSendero(a, b);
      const v = cota(a, b, d);
      const humedad =
        0.45 + 0.217 * cos(a * 0.57 + b * 0.22) + 0.121 * cos(b * 0.678) + 0.143 * sin(a * 1.68 - b * 0.28) + 0.11 * azar();
      const secoCerca = 1 - rampa(hypot(a, b), 3.14, 7.89);
      color
        .copy(tierra)
        .lerp(hierba, humedad)
        .lerp(pasto, rampa(humedad, 0.61, 1))
        .lerp(seco, secoCerca * 0.628);
      const huella = 1 - rampa(d, 0.1, 0.821 + 0.447 * sin(a * 2.312 + b * 1.823));
      color
        .lerp(senda, huella * 0.521)
        .lerp(polvo, huella * (0.231 + azar() * 0.486))
        .lerp(gris, rampa(b, 6.94, 13) * huella * 0.67);
      if (v < 0) color.lerp(pasto, 0.492);
      color.multiplyScalar(0.827 + 0.262 * azar());
      verts.push(a, v, b);
      col.push(color.r, color.g, color.b);
      if (i && j) {
        const q = j * x.length + i,
          p = q - x.length;
        if ((i + j) % 2) idx.push(p - 1, q - 1, p, q - 1, q, p);
        else idx.push(p - 1, q - 1, q, p - 1, q, p);
      }
    }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });
  const prado = new T.Mesh(g, material);
  prado.name = 'La Dehesa';
  prado.receiveShadow = true;
  o.t.escena.add(prado);
}
