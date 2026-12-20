import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { SUELOS, BANCO, CASA, CURVA, DRAGO, ROJO, TERRAZA } from '../sitios/pena-plano';
import { canteria, type Muros } from './basaltos';

const { max, min, sin, cos, hypot, abs } = Math;
const { clamp, smoothstep: suave, lerp } = T.MathUtils;

/** Altura más próxima de una losa, prolongada con suavidad en el
 * jardín. En las esquinas de una pendiente prima el borde compartido. */
export function borde(x: number, z: number) {
  let d = Infinity,
    y = 0;
  for (const s of SUELOS) {
    const [a, b, c, e] = s.r;
    const u = clamp(x, a, c),
      v = clamp(z, b, e);
    const f = (u - x) ** 2 + (v - z) ** 2;
    if (f >= d) continue;
    d = f;
    y = s.y ?? 0;
    if (s.y2 !== undefined) y = lerp(y, s.y2, s.eje === 'x' ? (u - a) / (c - a) : (v - b) / (e - b));
    if (!d) break;
  }
  return { d: Math.sqrt(d), y };
}
export function acceso(x: number, z: number) {
  const u = x - 40.9;
  return z - 13.618 - 0.035 * max(0, u) ** 2 - 0.48 * max(u, 0);
}

const perfil = [
  [-130, 42],
  [-92, 28],
  [-65, 16],
  [-47, 9],
  [-33, -7],
  [-27, -12],
  [-17, -14],
  [-15, -19.8],
  [-4, -20.4],
  [2, -16.3],
  [9, -15.6],
  [15, -11.46],
  [19, -11.5],
  [24, -14.5],
  [32, -14.6],
  [34, -10.51],
  [40, -7.41],
  [47, -0.36],
  [70, 7.23],
  [115, 15.23],
];
function labio(x: number) {
  let i = 1;
  while (i < perfil.length - 1 && x > perfil[i][0]) i++;
  const [a, b] = perfil[i - 1],
    [u, v] = perfil[i];
  return lerp(b, v, clamp((x - a) / (u - a), 0, 1));
}
function altura(x: number, z: number, d: number, y: number) {
  if (d < 0.326) return y;
  const suaveTalud = suave(d, 0.326, 3.636);
  const veleta = 0.45 * sin(x * 1.14 - z * 0.614) + 0.36 * cos(z * 2.013 + x * 0.73) + 0.383 * sin(x * 3.13 + z * 2.61);
  const suelo = 3.246 + 0.82 * sin(x * 0.172 + z * 0.79) + 0.95 * cos(z * 0.294 + x * 0.316);
  const prado = suave(z - 0.273 * x + 2.626 * cos(x * 0.21), 7.397, 28.61);
  const loma = 4.5 + 3.19 * cos(x * 0.137 + z * 0.127) + 2.73 * cos(z * 0.261 - x * 0.168) + veleta;
  let v = lerp(y, suelo + veleta * 0.47 + prado * loma, suaveTalud);
  const carretera = suave(x, 39.6, 43.9) * (1 - suave(abs(acceso(x, z)), 3.45, 7.697));
  v = lerp(v, ROJO + max(0, x - 45) * 0.162, carretera);
  const parking =
    suave(x, 29.03, 32.06) * (1 - suave(x, 46.6, 49.51)) * suave(z, 19.363, 21.671) * (1 - suave(z, 28.22, 32.14));
  v = lerp(v, ROJO, parking);
  const pared = suave(-z, 1.3, 5.51) * (1 - suave(x, 10.56, 13.65)) * (1 - suave(-x, 12.41, 16.51));
  v = lerp(v, TERRAZA - 0.069, pared * suave(d, 0.326, 0.835));
  const lomo = hypot(x - 27.994, z - 10.647);
  v = lerp(v, ROJO + 0.397 + 0.447 * (1 - suave(lomo, 0.183, 5.105)), 1 - suave(lomo, 4.729, 5.883));
  // Gran desnivel en la cara del valle. La espuma y las fincas del
  // fondo se ven desde el pasamanos, por debajo de estas paredes.
  const salto = labio(x) - z + veleta * 0.472;
  v -= 36.84 * suave(salto, -0.176, 13.621 + 0.876 * sin(x * 0.347) + veleta * 0.32) * suave(d, 0.33, 1.053);
  return v;
}
export function cota(x: number, z: number) {
  const { d, y } = borde(x, z);
  return altura(x, z, d, y);
}
function cortes(i: 0 | 1) {
  const n = new Set<number>([-125, -81, -71, -59, -54, -49, -44, -39, -36, 53, 56, 60, 65, 71, 81, 125]);
  for (let a = i ? -32 : -34; a <= (i ? 36 : 50); a++) n.add(a);
  for (const { r } of SUELOS) {
    n.add(r[i]);
    n.add(r[i + 2]);
  }
  return [...n].sort((a, b) => a - b);
}
const fx = cortes(0),
  fz = cortes(1);

export function bancales(o: Obras) {
  const { escena, azar } = o.t;
  const posiciones: number[] = [],
    tintes: number[] = [],
    uv: number[] = [],
    tierra: number[] = [],
    losas: number[] = [];
  const verde = new T.Color('#69843e'),
    gualda = new T.Color('#aaa442'),
    fuego = new T.Color('#ad553e');
  const roca = new T.Color('#443839'),
    pasto = new T.Color('#808943'),
    hierba = new T.Color('#416d42'),
    c = new T.Color();
  for (const [j, z] of fz.entries())
    for (const [i, x] of fx.entries()) {
      const { d, y } = borde(x, z);
      const v = altura(x, z, d, y);
      const asfalto =
        suave(x, 34.121, 36.16) * (1 - suave(abs(acceso(x, z)), x < 44 ? 9.66 : 3.113, x < 44 ? 11.2 : 4.22)) +
        suave(z, 18.3, 20.279) * suave(x, 27.868, 34.128) * (1 - suave(z, 27.1, 29.4)) * (1 - suave(x, 43, 47));
      const a = sin(x * 0.569 + z * 0.162) * 0.236 + cos(x * 0.371 - z * 0.447) * 0.221 + 0.46 + azar() * 0.093;
      c.copy(verde)
        .lerp(gualda, a)
        .lerp(hierba, suave(a, 0.541, 0.829) * 0.58);
      c.lerp(pasto, suave(z, 15, 53) * 0.693);
      c.lerp(roca, 0.912 * max(1 - suave(d, 0.591, 1.973), 1 - suave(z - labio(x), -0.163, 3.412)));
      const aparcados =
        suave(x, 29.574, 31.566) *
        (1 - suave(x, 46.137, 48.414)) *
        suave(z, 19.612, 21.737) *
        (1 - suave(z, 28.173, 30.173));
      c.lerp(fuego, max(aparcados, min(1, asfalto)));
      c.multiplyScalar(0.746 + azar() * 0.336);
      posiciones.push(x, v, z);
      tintes.push(c.r, c.g, c.b);
      uv.push(x / 5.911, z / 5.223);
      if (!(i && j)) continue;
      const q = j * fx.length + i,
        p = q - fx.length;
      // Dejar libre el fondo bajo el agua. El color de la bruma del
      // talud no debe transparentarse a través del Atlántico lejano.
      if (
        v < -25.58 &&
        posiciones[3 * (q - 1) + 1] < -25.58 &&
        posiciones[3 * p + 1] < -25.58 &&
        posiciones[3 * (p - 1) + 1] < -25.58
      )
        continue;
      const a0 = (x + fx[i - 1]) * 0.5,
        b0 = (z + fz[j - 1]) * 0.5;
      const pavimento = borde(a0, b0).d <= 0.394 && !((a0 > 35.93 && b0 > 5.745) || (a0 > 30.39 && b0 > 18.35));
      (pavimento ? losas : tierra).push(p - 1, q - 1, q, p - 1, q, p);
    }
  for (const adoquin of [true, false]) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (!adoquin) g.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
    g.setIndex(adoquin ? losas : tierra);
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({
      vertexColors: !adoquin,
      roughness: 0.963,
      flatShading: !adoquin,
      map: adoquin ? canteria(azar) : null,
    });
    const paño = new T.Mesh(g, m);
    paño.receiveShadow = true;
    paño.name = adoquin ? 'Las lajas del paseo' : 'Risco de La Peña';
    escena.add(paño);
    o.recortables.push(m);
  }
}

export function barandas(o: Obras, muros: Muros) {
  const { muro, arco } = muros;
  const alMar = [
    [49, ROJO, 5.03],
    [43.676, ROJO, 3.508],
    [38.593, ROJO, 3.494],
    [38.593, BANCO, -6.966],
    [37.456, BANCO, -7.738],
    [33.024, BANCO, -7.563],
    [33.106, BANCO, -12.84],
    [31.669, BANCO, -13.396],
    [24.171, BANCO, -13.282],
    [23.954, BANCO, -9.991],
    [16.547, CASA, -9.991],
    [13.581, CASA, -9.991],
    [12.691, CASA, -9.166],
  ];
  for (let k = 1; k < alMar.length; k++) muro(alMar[k - 1], alMar[k], k > 4 ? 0.364 : 0.627, 0.385, k > 4, 2.38);
  const bajo = [
    [-15.293, DRAGO, -4.975],
    [-17.224, DRAGO, -4.975],
    [-21.677, CURVA, -4.975],
    [-21.677, CURVA, -7.282],
    [-20.396, CURVA, -7.282],
    [-15.111, TERRAZA, -7.282],
    [-11.531, TERRAZA, -7.282],
    [-11.531, TERRAZA, -12.381],
    [-9.943, TERRAZA, -12.425],
    [-9.943, TERRAZA, -15.289],
    [-5.239, TERRAZA, -15.289],
    [-5.233, TERRAZA, -18.865],
    [-15.52, TERRAZA, -18.865],
    [-15.716, TERRAZA, -11.587],
    [-20.396, CURVA, -11.535],
    [-26.684, CURVA, -11.535],
    [-26.684, CURVA, -1.276],
    [-25.828, CURVA, -0.826],
    [-23.171, CURVA, -0.826],
    [-17.224, DRAGO, -0.244],
    [-15.31, DRAGO, -0.244],
    [-15.31, CASA, 6.352],
    [-15.31, CASA, 10.157],
    [9.753, CASA, 10.157],
    [10.237, CASA, 12.485],
    [15.656, CASA, 12.536],
    [15.656, CASA, 21.174],
    [20.396, CASA, 21.174],
    [27.743, ROJO, 21.174],
    [30.562, ROJO, 21.174],
  ];
  for (let k = 1; k < bajo.length; k++)
    muro(bajo[k - 1], bajo[k], k >= 11 && k <= 14 ? 0.315 : 0.595, 0.409, k >= 11 && k <= 14, 1.86);
  arco(27.994, ROJO, 10.647, 5.315, 0, Math.PI * 2, 0.514, 0.394);
  muro([28.197, BANCO, -6.016], [28.467, BANCO, -8.944], 0.919, 0.571);
  muro([23.843, BANCO, -5.697], [17.966, CASA, -5.7], 0.567, 0.356);
  muro([12.928, CASA, -8.534], [12.928, CASA, -3.228], 0.429, 0.335);
  muro([-10.883, DRAGO, -5.103], [-15.293, DRAGO, -4.975], 0.312, 0.349, false, 3.719);
  muro([-10.881, DRAGO, -5.103], [-10.881, DRAGO, -3.64], 0.313, 0.345, false, 3.271);
  muro([-11.081, DRAGO, -3.668], [-11.011, DRAGO, -1.17], 0.571, 0.404);
  muro([-11.011, DRAGO, -1.17], [-10.919, CASA, 5.679], 0.636, 0.39);
  muro([-10.919, CASA, 5.679], [10.641, CASA, 5.704], 0.538, 0.37);
  // Lajas transversales al principio de cada peldaño. El pie sigue
  // la rampa en lugar de saltar de una altura a la siguiente.
  for (const {
    r: [a, b, c, d],
    y,
    y2,
    eje,
  } of SUELOS) {
    if (y2 === undefined || y === undefined) continue;
    const n = Math.ceil(abs(y - y2) / 0.148);
    const lado = eje === 'x';
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const x = lerp(a, c, lado ? u : 0.5),
        z = lerp(b, d, lado ? 0.5 : u);
      o.bloque(
        i % 3 ? '#96816b' : '#a48c73',
        x,
        lerp(y, y2, u) + 0.007,
        z,
        lado ? 0.061 : c - a,
        0.024,
        lado ? d - b : 0.061,
      );
    }
  }
}
