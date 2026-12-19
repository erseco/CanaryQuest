import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Taller } from '../maqueta';

/** Cuatro modelos de fundición a cada lado de la escalera. Cambian la
 * postura de las patas, el porte del cuello, el hocico y las orejas. */
export const MOLDES = ['vigía', 'rastro', 'descanso', 'braco'] as const;
export type Molde = (typeof MOLDES)[number];

export function moldeCan(molde: Molde) {
  const erguido = molde === 'vigía' || molde === 'braco';
  const corto = molde === 'vigía' || molde === 'descanso';
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const liso = new T.IcosahedronGeometry(0.5, 1);
  const hueso = new T.CylinderGeometry(0.448, 0.561, 1, 7);
  const musgo = '#4b7161',
    claro = '#5c806b',
    verde = '#385e50',
    pliegue = '#294a42',
    fondo = '#1e3731';
  const nuca = erguido ? 0.819 : molde === 'rastro' ? 0.534 : 0.397;
  const frente = erguido ? 0.146 : 0.266;
  const esternon = erguido ? 0.448 : 0.207;
  const vientre = erguido ? 0.289 : 0.211;
  const torso = erguido ? 0.14 : 0.064;
  const ancho = corto ? 0.359 : 0.316;
  // Lomo, caderas y pecho. El volumen más ancho queda entre los hombros.
  p(verde, -0.059, vientre, 0, 0.622, 0.314, ancho, liso, 0, 0, erguido ? 0.644 : 0.018);
  p(musgo, torso, esternon, 0, 0.326, 0.403, ancho + 0.037, liso, 0, 0, 0.235);
  p(verde, -0.219, 0.192, 0.005, 0.328, 0.315, ancho, liso);
  const largo = nuca - esternon;
  p(musgo, frente - 0.035, nuca - largo * 0.5, 0, 0.257, largo + 0.113, 0.284, hueso, 0, 0, erguido ? -0.16 : -0.459);
  p(claro, frente + 0.066, nuca - largo * 0.527, 0, 0.106, largo, 0.161, bola, 0, 0, erguido ? -0.095 : -0.552);
  // Cuartos traseros replegados. En el perro echado una pata queda
  // más adelantada que la otra. La cola vuelve sobre la base.
  for (const s of [-1, 1]) {
    const pie = s * (ancho * 0.5 - 0.032);
    p(musgo, -0.169, 0.167, pie, 0.257, 0.27, 0.112, liso, 0, 0, -0.074);
    p(verde, -0.219, 0.087, pie + s * 0.002, 0.291, 0.133, 0.105, bola, 0, 0, 0.27);
    p(verde, -0.104, 0.063, pie, 0.236, 0.087, 0.107, bola);
    const punta = erguido ? 0.209 : 0.434 + (s === -1 ? 0.026 : -0.08);
    if (erguido) {
      p(verde, 0.16, 0.339, pie, 0.14, 0.245, 0.146, liso, 0, 0, 0.22);
      p(musgo, 0.188, 0.18, pie, 0.078, 0.254, 0.078, hueso, 0, 0, -0.163);
      p(musgo, 0.199, 0.097, pie, 0.096, 0.092, 0.094, bola);
    } else {
      p(musgo, 0.138, 0.162, pie, 0.231, 0.263, 0.165, liso, 0, 0, -0.276);
      p(verde, 0.5 * (punta + 0.093), 0.085, pie, punta - 0.039, 0.114, 0.101, bola, 0, 0, -0.117);
    }
    p(claro, punta + 0.036, 0.055, pie, 0.149, 0.106, 0.114, bola);
    for (const e of [-1, 0, 1]) p(musgo, punta + 0.099, 0.046, pie + e * 0.032, 0.079, 0.063, 0.042, bola);
  }
  p(verde, -0.38, 0.132, 0.029, 0.101, 0.251, 0.112, bola, 0, 0, -0.354);
  p(pliegue, -0.383, 0.053, 0.138, 0.101, 0.084, 0.307, bola, 0, -0.266);
  p(musgo, -0.259, 0.045, 0.244, 0.268, 0.07, 0.078, bola, 0, 0.181);
  const giro = molde === 'braco' ? -0.285 : molde === 'rastro' ? 0.272 : molde === 'vigía' ? 0.082 : -0.108;
  const alzar = molde === 'vigía' ? 0.22 : molde === 'descanso' ? -0.201 : 0.04;
  // Dibujar toda la cabeza en la misma base inclinada.
  const cara = (t: string, a: number, b: number, c: number, w: number, h: number, d: number, geo = liso, g = 0, r = 0) => {
    const x = a * Math.cos(alzar) - b * Math.sin(alzar),
      y = b * Math.cos(alzar) + a * Math.sin(alzar);
    p(
      t,
      frente + x * Math.cos(giro) + c * Math.sin(giro),
      nuca + y,
      c * Math.cos(giro) - x * Math.sin(giro),
      w,
      h,
      d,
      geo,
      g,
      giro,
      alzar + r,
    );
  };
  cara(verde, 0, 0, 0, corto ? 0.321 : 0.287, 0.288, 0.274);
  cara(claro, 0.066, 0.059, 0.002, 0.221, 0.147, 0.263, bola);
  cara(musgo, 0.132, -0.039, 0, corto ? 0.217 : 0.293, 0.143, 0.175);
  cara(verde, 0.147, -0.093, 0, corto ? 0.163 : 0.231, 0.067, 0.115, bola);
  cara(fondo, corto ? 0.228 : 0.264, -0.023, 0, 0.067, 0.081, 0.116, bola);
  for (const s of [-1, 1]) {
    cara(pliegue, 0.126, 0.041, s * 0.093, 0.091, 0.087, 0.081, bola);
    cara(fondo, 0.149, 0.055, s * 0.106, 0.051, 0.056, 0.046, bola);
    cara('#c5b88b', 0.162, 0.063, s * 0.119, 0.017, 0.017, 0.017, bola);
    cara(musgo, 0.093, 0.092, s * 0.083, 0.138, 0.044, 0.089, bola, 0, -0.138);
    if (corto) {
      cara(pliegue, -0.069, 0.132, s * 0.094, 0.14, 0.147, 0.082, bola, s * 0.39, 0.427);
      cara(verde, -0.033, 0.135, s * 0.099, 0.066, 0.111, 0.065, bola, s * 0.39, 0.393);
    } else {
      cara(pliegue, -0.075, -0.021, s * 0.128, 0.148, 0.277, 0.076, liso, s * 0.104, 0.173);
      cara(verde, -0.042, -0.067, s * 0.154, 0.102, 0.169, 0.054, bola, s * 0.11, -0.04);
    }
  }
  if (erguido) {
    p(pliegue, frente - 0.023, nuca - 0.168, 0, 0.305, 0.064, 0.31, hueso, 0, 0, -0.214);
    p('#a69760', frente + 0.129, nuca - 0.221, 0, 0.029, 0.068, 0.071, bola);
  }
  const grupo = new T.Group();
  reunir(grupo);
  liso.dispose();
  hueso.dispose();
  const can = grupo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  can.material.roughness = 0.541;
  can.material.metalness = 0.138;
  can.name = molde;
  return can;
}

export function plantarCanes(t: Taller) {
  const {
    pieza,
    formas: { caja },
  } = t;
  const perros: T.Mesh[] = [],
    pinturas: T.MeshStandardMaterial[] = [];
  const x = 12.988;
  for (const [i, molde] of MOLDES.entries()) {
    const original = moldeCan(molde);
    pinturas.push(original.material);
    for (const signo of [-1, 1]) {
      const z = 6.1 + signo * (1.648 + i * 0.977);
      pieza(caja, '#897f73', x, 0.26, z, 1.317, 0.24, 0.822);
      pieza(caja, '#b1aa9c', x, 0.43, z, 1.255, 0.241, 0.763);
      pieza(caja, '#c7bfad', x, 0.566, z, 1.363, 0.11, 0.853);
      pieza(caja, '#3f5143', x, 0.646, z, 1.135, 0.059, 0.577);
      const can = signo === 1 ? original : original.clone();
      can.position.set(x, 0.671, z);
      can.rotation.y = signo * (i === 0 ? -0.221 : 0.057);
      t.escena.add(can);
      perros.push(can);
    }
  }
  return { perros, pinturas };
}
