import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Sitio, Taller } from '../maqueta';
import { CALETA } from '../../data/dialogos';
import { terreno } from './terreno';
import { paredDelSolarium } from './solarium';
import { aparcar } from './coches';
import { calleDelHorno, solarPedregoso } from './el-horno';
import { lajasDeCosta } from './lajas';
import { piscinas } from './piscinas';
import { losaPlana } from './vasos';
import { avesDeBajamar } from './laja';
import { pleamar } from './pleamar';
import {
  ACCESO,
  ALTA,
  APARCADOS,
  BAJA,
  CALLE_ESTE,
  CARRETERA_NORTE,
  CARRETERA_OESTE,
  CASETA,
  DIAGONAL,
  JARDINERAS,
  LAJA,
  MIRADOR,
  ORILLA,
  PARTERRES,
  RAMAL,
  SENDA,
  VASOS,
  vaciarVasos,
  type Paso,
  type Punto,
} from './caleta-plano';

/** Interpolación lineal en una lista de [x, valor] ordenada por x. */
function perfil(puntos: Punto[], x: number): number {
  if (x <= puntos[0][0]) return puntos[0][1];
  for (let i = 1; i < puntos.length; i++) {
    const [x1, y1] = puntos[i];
    if (x <= x1) {
      const [x0, y0] = puntos[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return puntos[puntos.length - 1][1];
}
const suave = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Distancia de un punto a un camino y altura del firme en el punto más cercano. */
function cerca(x: number, z: number, camino: Paso[]): [number, number] {
  let mejor = Infinity,
    y = 0;
  for (let i = 1; i < camino.length; i++) {
    const [ax, az, ay] = camino[i - 1],
      [bx, bz, by] = camino[i];
    const dx = bx - ax,
      dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < mejor) {
      mejor = d;
      y = ay + (by - ay) * t;
    }
  }
  return [mejor, y];
}
/** Puntos de un camino cada `paso` unidades, con la dirección de avance en cada uno. */
function muestrear(camino: Paso[], paso = 1) {
  const puntos: { x: number; z: number; y: number; dx: number; dz: number }[] = [];
  for (let i = 1; i < camino.length; i++) {
    const [ax, az, ay] = camino[i - 1],
      [bx, bz, by] = camino[i];
    const largo = Math.hypot(bx - ax, bz - az),
      n = Math.max(1, Math.ceil(largo / paso));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      puntos.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, y: ay + (by - ay) * t, dx: (bx - ax) / largo, dz: (bz - az) / largo });
    }
  }
  // En los vértices, la dirección media de los dos tramos para que la cinta no se pellizque.
  return puntos.map((p, i) => {
    const q = puntos[Math.min(i + 1, puntos.length - 1)];
    const dx = p.dx + q.dx,
      dz = p.dz + q.dz,
      l = Math.hypot(dx, dz);
    return { ...p, dx: dx / l, dz: dz / l };
  });
}
/**
 * Piscinas naturales de La Caleta (Valverde, El Hierro), trazadas sobre la ortofoto PNOA.
 * La carretera baja del pueblo en serpentina hasta el aparcamiento; de allí una escalinata lleva
 * al solárium de las jardineras redondas y a la plataforma de hormigón con sus tres vasos de agua
 * turquesa, cerrada por el muro de la rompiente. Junto al vaso alto, la caseta redonda del
 * mirador; hacia el este, el paseo de la orilla y el camino de la barandilla blanca hasta las casas.
 * Lo pisable está en `caleta-plano.ts`, que también lee `PUEBLOS['la-caleta']`.
 */
export function trazarCaleta(t: Taller): Sitio {
  const { pieza, superficie, casa, azar, ventanas, blanco } = t;
  const { caja, esfera, poste } = t.formas;
  const { cal, basalto, teja } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const lava = tenido(basalto, '#4d4a4c'),
    losas = tenido(cal, '#b4b8bd'),
    asfalto = tenido(cal, '#596c8a'),
    muroBlanco = tenido(cal, '#ffffff'),
    muroOcre = tenido(cal, '#e3ad6a');
  muroBlanco.color.setRGB(1.45, 1.45, 1.5);

  // --- Terreno: lava que sube hacia el pueblo, acantilado al oeste y costa baja al este ---
  const costa: Punto[] = [
    [-64, 56], [-49, 50], [-47.5, 40], [-44, 35], [-40, 32.5], [-34, 30], [-30, 29.5], [-27.5, 32], [-25, 32],
    [-23, 30.5], [-22.5, 26], [-21, 22.5], [-17, 21], [-12.6, 20.6], [-9.5, 22.2], [-7, 24], [-3, 23.4],
    [1, 21.8], [5, 19.3], [8.6, 15.8], [10.6, 12.6], [14, 11.6], [20, 11.9], [24.5, 11.7], [27, 12.4],
    [35, 13.3], [45, 13.7], [64, 14.3],
  ];
  // Altura del borde de la costa: acantilado al oeste, la plataforma de las piscinas y lava baja al este.
  const reborde: Punto[] = [[-64, 2.2], [-24, 2.2], [-14, 0.8], [-9, 0.3], [10, 0.3], [14, 0.5], [64, 0.6]];
  const ladera = (x: number, z: number) => {
    const d = perfil(costa, x) - z;
    if (d <= 0) return -1.4 - 0.5 * Math.min(4, -d);
    const base = 1.8 + 0.07 * Math.max(0, 20 - z) + 0.06 * Math.max(0, -5 - z) + 0.1 * Math.max(0, -35 - z);
    const ruido = 0.3 * Math.sin(x * 0.45 + z * 0.3) + 0.3 * Math.sin(x * 0.17 - z * 0.52) + 0.15 * Math.sin(x * 1.3 + z * 0.9);
    let y = Math.min(base, perfil(reborde, x) + 0.35 * d) + ruido * Math.min(1, d / 4);
    y = -1.4 + (y + 1.4) * suave(0, x < -12 ? 1.4 : 3, d);
    // La carretera que no se pisa también va encajada en la ladera.
    for (const camino of [CARRETERA_OESTE, CARRETERA_NORTE]) {
      const [dist, firme] = cerca(x, z, camino);
      if (dist < 5) y = (firme - 0.1) * (1 - suave(1.9, 5, dist)) + y * suave(1.9, 5, dist);
    }
    return y;
  };
  const picon = tenido(basalto, '#ffffff');
  picon.vertexColors = true;
  const rocaAzul = new T.Color('#504e5b'), tierra = new T.Color('#9c826c');
  const estrato = (x: number, y: number, z: number) => {
    const bancos = Math.sin(2.16 * y + x * 0.35) + 0.79 * Math.cos(0.79 * z);
    return rocaAzul.clone().lerp(tierra, suave(1.05, 7.83, y + 0.54 * bancos));
  };
  const altura = terreno(t, 'la-caleta', [-62, -62, 62, 54], ladera, picon, 1.5, estrato, vaciarVasos);
  /** Altura más baja bajo un rectángulo: donde apoya una casa en la pendiente. */
  const apoyo = (x: number, z: number, w: number, d: number) =>
    Math.min(...[-0.5, 0.5].flatMap((i) => [-0.5, 0.5].map((j) => altura(x + i * w, z + j * d))), altura(x, z));

  // --- Plataformas de hormigón: alta con el solárium y el vaso alto, baja con los otros dos ---
  const fondo = -1.7;
  const solarium: Punto[] = [
    [-12.6, 3.2], [-10.5, 1.6], [-8, 0.4], [-5.5, -0.3], [-1.2, -0.7], [-1.2, 10.75], [-4.4, 10.75], [-7, 12.6],
    [-12.6, 12.6],
  ];
  const vasoAlto: Punto[] = [
    [-1.2, -0.7], [1, -0.8], [4.6, -1], [6.8, 0], [8.3, 1.6], [9.54, 2.972], [9.54, 6.182], [13.6, 6.2], [15.4, 6.6],
    [15.4, 10.3], [11.6, 10.75], [-1.2, 10.75],
  ];
  const paseoOeste: Punto[] = [
    [-12.6, 12.6], [-8.2, 12.6], [-8.2, 15], [-7.2, 20.4], [-5.8, 23.2], [-8, 23.4], [-9.4, 21.4], [-10.6, 17.5],
    [-12, 14],
  ];
  const plataformaBaja: Punto[] = [
    [-7, 12.6], [-4.4, 10.75], [9.8, 10.75], [10.3, 12.4], [8.8, 15.2], [5.2, 18.8], [1.2, 21.2], [-3, 22.6],
    [-5.8, 23.2], [-7.2, 20.4], [-8.2, 15], [-8.2, 12.6],
  ];
  const lajas = lajasDeCosta();
  for (const [contorno, y, huecos] of [
    [solarium, ALTA, []],
    [vasoAlto, ALTA, [VASOS[0]]],
    [paseoOeste, BAJA, []],
    [plataformaBaja, BAJA, VASOS.slice(1)],
  ] as const) {
    const geo = losaPlana(contorno, y, fondo, [...huecos]);
    superficie(geo, lajas, 0, 0, 0, 1, 1, 1, 4.28);
    geo.dispose();
  }
  // Muro de la rompiente: un pretil de hormigón corre por el borde de la plataforma baja que da al mar.
  for (let i = 3; i < 8; i++) {
    const [ax, az] = plataformaBaja[i],
      [bx, bz] = plataformaBaja[i + 1];
    pieza(caja, '#9b978f', (ax + bx) / 2, BAJA + 0.12, (az + bz) / 2, 0.3, 0.24, Math.hypot(bx - ax, bz - az) + 0.3, 0, Math.atan2(bx - ax, bz - az));
  }
  // Dos huellas cortas antes del borde del vaso infantil.
  for (let k = 0; k < 2; k++)
    pieza(caja, '#a19d96', 2.7, BAJA + ((ALTA - BAJA) * (2 - k)) / 3 - 0.1, 10.825 + k * 0.149, 14.32, 0.2, 0.156);
  for (let k = 0; k < 2; k++)
    pieza(caja, '#c9c3b7', -10.4, BAJA + ((ALTA - BAJA) * (2 - k)) / 3 - 0.1, 12.73 + k * 0.26, 4.4, 0.2, 0.27);

  const desbordar = pleamar(t.escena, plataformaBaja[5], plataformaBaja[6], BAJA);
  const reloj = { value: 0 };
  const aguaPiscinas = piscinas(t, reloj);
  // Escalera al mar al pie del paseo del oeste, con pasamanos hasta el agua.
  const acero = '#d7e5e8', cotaEscalon = (k: number) => BAJA - 0.16 * (k + 1);
  pieza(caja, '#b9afa2', -6.9, BAJA - 0.413, 23.278, 1.821, 0.834, 0.256);
  for (let k = 0; k < 7; k++) {
    const y = cotaEscalon(k), z = 23.574 + 0.34 * k;
    pieza(caja, k < 4 ? '#aea59a' : '#69716b', -6.9, y - 0.438, z, 1.805, 0.876, 0.352);
    pieza(caja, k < 4 ? '#d9d3bb' : '#8c9887', -6.9, y - 0.011, z + 0.135, 1.785, 0.035, 0.046);
    if (k % 3 === 0) for (const x of [-7.65, -6.15]) {
      pieza(poste, acero, x, y + 0.463, z, 0.064, 0.94, 0.064);
      pieza(poste, '#6d7f87', x, y + 0.024, z, 0.152, 0.052, 0.152);
      pieza(esfera, acero, x, y + 0.935, z, 0.043, 0.043, 0.043);
    }
  }
  for (const x of [-7.65, -6.15])
    pieza(poste, acero, x, cotaEscalon(3) + 0.935, 24.594, 0.072, Math.hypot(2.04, 0.96), 0.072,
      Math.PI / 2 + Math.atan2(0.16, 0.34));
  // Toallas de los bañistas sobre la plataforma.
  for (const [x, z, color, giro] of [
    [0.2, 9.6, '#d8453b', 0.3],
    [1.9, 9.462, '#f0c84a', 0.1],
    [6.6, 13.5, '#8e65ca', -0.4],
    [-4.04, 8.623, '#25c9ca', -0.26],
    [-3, 8.96, '#ef823f', -0.23],
    [-1.6, 20.2, '#d8453b', 0.6],
    [4.2, 16.6, '#f2f1ec', -0.2],
  ] as const)
  {
    const y = z > 10.8 ? BAJA : ALTA;
    pieza(caja, color, x, y + 0.019, z, 0.718, 0.029, 1.52, 0, giro);
    for (const d of [-0.66, -0.5, 0.5, 0.66])
      pieza(caja, Math.abs(d) > 0.6 ? '#fff1c1' : '#1f777f', x + Math.sin(giro) * d, y + 0.039,
        z + Math.cos(giro) * d, 0.723, 0.013, 0.079, 0, giro);
  }
  // Duchas de agua dulce en los accesos.
  for (const [x, z, y] of [
    [-8.6, 1.6, ALTA],
    [10.2, 7.4, ALTA],
    [-11.2, 13.6, BAJA],
  ]) {
    pieza(caja, '#b9b4aa', x, y + 0.03, z, 0.7, 0.06, 0.7);
    pieza(poste, '#cfd6d8', x, y + 1, z, 0.07, 2, 0.07);
    pieza(caja, '#cfd6d8', x + 0.2, y + 1.98, z, 0.4, 0.05, 0.05);
    pieza(poste, '#9aa3a6', x + 0.4, y + 1.92, z, 0.16, 0.06, 0.16);
  }

  // --- Solárium: jardineras redondas, parterres de lava y el jardín de la rampa en curva ---
  const verde = ['#7f9a52', '#93a35e', '#6d8a4a', '#a3aa6a'];
  const tabaiba = (x: number, y: number, z: number, r = 0.32) => {
    for (let k = 0; k < 3; k++)
      pieza(esfera, verde[k % 4], x + (azar() - 0.5) * r, y + r * 0.6, z + (azar() - 0.5) * r, r, r * 0.75, r);
  };
  const cardon = (x: number, y: number, z: number, alto = 1.1) => {
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4,
        r = k ? 0.17 : 0,
        h = alto * (0.6 + azar() * 0.4);
      pieza(poste, '#5f7d47', x + Math.cos(a) * r, y + h / 2, z + Math.sin(a) * r, 0.13, h, 0.13);
    }
  };
  const verode = (x: number, y: number, z: number) => {
    for (let k = 0; k < 5; k++) {
      const a = k * 1.26;
      pieza(esfera, '#8aa656', x + Math.cos(a) * 0.08, y + 0.1, z + Math.sin(a) * 0.08, 0.12, 0.05, 0.05, 0, a, 0.5);
    }
  };
  JARDINERAS.forEach(([x, z, r], i) => {
    pieza(poste, '#675f5e', x, ALTA + 0.135, z, r * 1.94, 0.27, r * 1.94);
    pieza(poste, '#ddd1b9', x, ALTA + 0.266, z, r * 1.912, 0.08, r * 1.912);
    pieza(poste, i === 3 ? '#7b5a3e' : '#2f2b29', x, ALTA + 0.31, z, r * 2 - 0.22, 0.04, r * 2 - 0.22);
    for (let k = 0; k < (i === 3 ? 2 : 3); k++) {
      const a = k * 2.1 + i;
      verode(x + Math.cos(a) * r * 0.45, ALTA + 0.3, z + Math.sin(a) * r * 0.45);
    }
    if (i === 2) {
      // La jardinera del verode se distingue por la roseta central.
      for (let k = 0; k < 15; k++) {
        const a = k * 2.4, r = k < 8 ? 0.161 : 0.089;
        pieza(esfera, k < 8 ? '#62a864' : '#9ccd4d', x + Math.cos(a) * r, ALTA + 0.419 + k * 0.018,
          z + Math.sin(a) * r, 0.25, 0.051, 0.113, 0, -a, 0.47 + k * 0.046);
      }
    }
  });
  PARTERRES.forEach(([x0, z0, x1, z1], i) => {
    // Contorno redondeado y algo irregular, de piedra de lava con picón dentro.
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      rx = (x1 - x0) / 2,
      rz = (z1 - z0) / 2;
    const contorno: Punto[] = Array.from({ length: 14 }, (_, k) => {
      const a = (k / 14) * Math.PI * 2,
        f = 0.92 + 0.08 * Math.sin(k * 2.7 + i);
      return [cx + Math.cos(a) * rx * f * 1.05, cz + Math.sin(a) * rz * f * 1.05];
    });
    const y = cz > 10.9 ? BAJA : ALTA;
    const geo = losaPlana(contorno, y + 0.32, y - 0.2);
    superficie(geo, lava, 0, 0, 0, 1, 1, 1, 2);
    geo.dispose();
    pieza(esfera, '#2e2a28', cx, y + 0.3, cz, rx * 0.95, 0.06, rz * 0.95);
    for (let k = 0; k < rx * rz * 3; k++) {
      const px = cx + (azar() - 0.5) * rx * 1.4,
        pz = cz + (azar() - 0.5) * rz * 1.4;
      const tipo = k % 5;
      if (tipo === 0) cardon(px, y + 0.3, pz, 0.8 + azar() * 0.6);
      else if (tipo < 3) tabaiba(px, y + 0.3, pz, 0.22 + azar() * 0.18);
      else if (tipo === 3) verode(px, y + 0.3, pz);
      else pieza(esfera, '#3e3936', px, y + 0.35, pz, 0.25 + azar() * 0.2, 0.2, 0.25);
    }
  });
  paredDelSolarium(t);
  // El camino en curva: un bordillo de basalto que rodea el vaso alto por el norte y baja al mirador.
  const curva: Paso[] = [
    [-1, 0.3, ALTA], [0.5, -0.3, ALTA], [3, -0.5, ALTA], [5.2, -0.2, ALTA], [6.5, 1.3, ALTA], [6.3, 3.2, ALTA],
    [7, 4.8, ALTA], [9, 5.8, ALTA],
  ];
  for (const p of muestrear(curva, 0.5)) pieza(caja, '#4c4642', p.x, ALTA + 0.08, p.z, 0.22, 0.16, 0.55, 0, Math.atan2(p.dx, p.dz));

  // --- Caseta redonda del mirador, con azotea, pretil blanco y escalera hasta la senda ---
  const { x: mx, z: mz, r: mr } = CASETA;
  const torre = new T.CylinderGeometry(1, 1, 1, 20);
  const salvia = tenido(cal, '#9bd0b5');
  const caseta = superficie(torre, salvia, mx, (MIRADOR + fondo) / 2, mz, mr, MIRADOR - fondo, mr, 2.4);
  pieza(torre, blanco, mx, MIRADOR - 0.082, mz, mr + 0.045, 0.117, mr + 0.045);
  pieza(torre, '#526263', mx, ALTA + 0.05, mz, mr + 0.018, 0.167, mr + 0.018);
  // Pretil curvo de la azotea, abierto al norte hacia la pasarela.
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2 + Math.PI / 20;
    if (Math.abs(Math.sin(a) + 1) < 0.25) continue;
    pieza(caja, blanco, mx + Math.cos(a) * (mr - 0.07), MIRADOR + 0.28, mz + Math.sin(a) * (mr - 0.07), 0.14, 0.56, 0.66, 0, -a);
  }
  // Puerta y ventanas hacia el vaso alto.
  for (const a of [Math.PI * 0.9, Math.PI * 0.75, Math.PI * 1.05]) {
    const px = mx + Math.cos(a) * (mr + 0.02),
      pz = mz + Math.sin(a) * (mr + 0.02),
      puerta = a === Math.PI * 0.9;
    const alto = puerta ? 1.18 : 0.57, centro = ALTA + (puerta ? 0.59 : 0.811);
    const tabla = (largo: number, lado: number, y: number, h: number, w: number, color: string) => {
      pieza(caja, color, px + Math.cos(a) * largo - Math.sin(a) * lado, y,
        pz + Math.sin(a) * largo + Math.cos(a) * lado, 0.046, h, w, 0, -a);
    };
    tabla(-0.027, 0, centro, alto + 0.09, 0.844, blanco);
    tabla(0, 0, centro, alto, 0.768, '#343331');
    if (puerta) {
      for (let i = 0; i < 6; i++) tabla(0.018, (i - 2.5) * 0.122, centro, alto - 0.031, 0.114,
        i % 2 ? '#744631' : '#895338');
      tabla(0.054, -0.251, centro, 0.081, 0.085, '#f5cb6b');
    } else {
      ventanas.push([px, centro, pz, 0.11, 0.44, 0.39]);
      for (const lado of [-1, 1]) for (let i = 0; i < 6; i++)
        tabla(0.022, lado * 0.268, centro + (i - 2.5) * 0.09, 0.068, 0.19, '#713d28');
    }
  }
  pieza(caja, '#9a958e', 11.6, MIRADOR - 0.06, 1.389, 1.374, 0.12, 2.691); // pasarela
  for (const lado of [-1, 1]) pieza(caja, blanco, 11.6 + lado * 0.62, MIRADOR + 0.25, 1.794, 0.1, 0.5, 1.198);
  // Escalera de hormigón con pasamanos, de la senda a la plataforma.
  for (let k = 0; k < 16; k++) {
    const z0 = 0.8 + (k * 7.8) / 16,
      y = 2.25 + ((0.6 - 2.25) * (k + 0.5)) / 16;
    pieza(caja, '#b3aea5', 14.5, (y + fondo) / 2, z0 + 0.25, 1.8, y - fondo, 0.5);
  }
  for (const x of [13.55, 15.45]) {
    pieza(caja, blanco, x, 2.104, 4.794, 0.1, 0.1, 7.03, Math.atan2(1.65, 7.8));
    for (let k = 0; k <= 4; k++) pieza(poste, blanco, x, 2.471 - k * 0.356, 1.412 + k * 1.68, 0.061, 0.776, 0.061);
  }
  torre.dispose();

  // --- Calles: asfalto encajado en la ladera, bordillos y muretes blancos, farolas y coches ---
  /** Cinta de firme sobre un camino, con faldones para que no se vea flotar en las curvas. */
  function cinta(camino: Paso[], ancho: number, material: T.MeshStandardMaterial, alto = 0.05, escala = 4) {
    const v: number[] = [];
    const puntos = muestrear(camino, 0.8);
    const borde = (p: (typeof puntos)[number], lado: number, dy: number) => {
      const x = p.x - p.dz * lado * ancho, z = p.z + p.dx * lado * ancho;
      const cruce = camino === carretera && lado > 0 && x > 13.72 && z > -19.5;
      const y = cruce ? Math.min(p.y, 4.55 - (z + 19.5) / 11) : p.y;
      return [x, y + alto + dy, z];
    };
    for (let i = 1; i < puntos.length; i++) {
      const a = puntos[i - 1],
        b = puntos[i];
      const [al, ar, bl, br] = [borde(a, -1, 0), borde(a, 1, 0), borde(b, -1, 0), borde(b, 1, 0)];
      // En XZ, el cruce entre la normal lateral y la tangente mira hacia +Y.
      v.push(...al, ...ar, ...bl, ...ar, ...br, ...bl);
      for (const lado of [-1, 1]) {
        const [a0, b0, a1, b1] = [borde(a, lado, 0), borde(b, lado, 0), borde(a, lado, -0.6), borde(b, lado, -0.6)];
        if (lado === 1) v.push(...a0, ...a1, ...b0, ...b0, ...a1, ...b1);
        else v.push(...a0, ...b0, ...a1, ...b0, ...b1, ...a1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    superficie(geo, material, 0, 0, 0, 1, 1, 1, escala);
    geo.dispose();
    return puntos;
  }
  /** Bordillo o murete a un lado del camino; `lado` positivo es a la derecha según se avanza. */
  function pretil(camino: Paso[], ancho: number, lado: number, alto: number, color: string, huecos: Punto[] = []) {
    const puntos = muestrear(camino, 0.8);
    for (let i = 1; i < puntos.length; i++) {
      if (huecos.some(([x, z]) => Math.hypot(puntos[i].x - x, puntos[i].z - z) < 3)) continue;
      const a = puntos[i - 1],
        b = puntos[i];
      const x = (a.x + b.x) / 2 - ((a.dz + b.dz) / 2) * lado * ancho,
        z = (a.z + b.z) / 2 + ((a.dx + b.dx) / 2) * lado * ancho;
      pieza(caja, color, x, (a.y + b.y) / 2 + alto / 2, z, 0.22, alto + 0.12, Math.hypot(b.x - a.x, b.z - a.z) + 0.05, 0, Math.atan2(b.x - a.x, b.z - a.z));
    }
  }
  const carretera = [...CARRETERA_OESTE, ...DIAGONAL.slice(1), ...CARRETERA_NORTE.slice(1)];
  const via = cinta(carretera, 2.4, asfalto, 0.036);
  const horno = muestrear(DIAGONAL, 0.534);
  calleDelHorno(t, horno);
  solarPedregoso(t, horno, altura);
  // El ramal se funde con la diagonal. Enterrar la esquina alta
  // que antes sobresalía por encima del carril de bajada.
  cinta([[16, -19.5, 4.468], ...RAMAL.slice(1, -1), [21.781, -2.247, 3.066]], 1.91, asfalto);
  cinta(CALLE_ESTE, 1.5, asfalto);
  // Muretes blancos a los dos lados de la serpentina, como en la ortofoto, abiertos en los cruces.
  const cruces: Punto[] = [[16.5, -19.5], [18, -21.5], [14, -18.6]];
  for (const tramo of [CARRETERA_OESTE, CARRETERA_NORTE]) {
    pretil(tramo, 2.4, -1, 0.35, '#efeae0', cruces);
    pretil(tramo, 2.4, 1, 0.5, '#f4f0e6', [...cruces, [-19, 7], [-20.72, 8.53]]);
  }
  pretil(CALLE_ESTE, 1.6, -1, 0.15, '#e4ded3');
  pretil(CALLE_ESTE.slice(0, 3), 1.6, 1, 0.15, '#e4ded3', [[21.75, -1.18]]);
  // Raya discontinua en el eje de la carretera del pueblo.
  via.forEach((p, i) => {
    if (i % 3 === 0 && p.z < -19.6 && p.x > 15) pieza(caja, '#f1eee6', p.x, p.y + 0.07, p.z, 0.08, 0.02, 0.9, 0, Math.atan2(p.dx, p.dz));
  });
  function farola(x: number, z: number) {
    const y = altura(x, z);
    pieza(poste, '#3f4648', x, y + 1.25, z, 0.09, 2.5, 0.09);
    pieza(caja, '#3f4648', x, y + 2.5, z + 0.25, 0.08, 0.08, 0.6);
    pieza(caja, '#3f4648', x, y + 2.47, z + 0.55, 0.26, 0.1, 0.34);
    ventanas.push([x, y + 2.38, z + 0.55, 0.2, 0.06, 0.26]);
  }
  // Farolas del lado del mar, cada tanto a lo largo de la carretera, y en la calle del este.
  muestrear(carretera, 7).forEach((p, i) => {
    if (i % 2 === 0 && p.z > -40 && (p.x < -22 || p.z < -23)) farola(p.x - p.dz * 2.633, p.z + p.dx * 2.633);
  });
  for (const [x, z] of [
    [32, -1.7],
    [44, 1.2],
  ])
    farola(x, z);
  const coloresCoche = ['#f2f1ec', '#f2f1ec', '#c23b30', '#2f4f8f', '#d9d8d2', '#3a3a3a', '#f2f1ec', '#7d8a8f'];
  let coches = 0;
  function coche(x: number, z: number, giro: number, y = altura(x, z), furgoneta = false) {
    aparcar(t, coloresCoche[coches++ % coloresCoche.length], x, y, z, giro, furgoneta);
  }
  // Coches aparcados en la diagonal, del lado de la montaña, y a los dos lados del ramal.
  muestrear(DIAGONAL, 2.6).forEach((p, i) => {
    if (i === 0 || i > 14 || [3, 6, 9, 10, 13].includes(i)) return;
    coche(p.x + p.dz * 1.782, p.z - p.dx * 1.782, Math.atan2(p.dx, p.dz), p.y + 0.044, i % 4 === 1);
  });
  muestrear(RAMAL, 2.4).forEach((p, i) => {
    if (i < 2 || i > 6) return;
    for (const lado of i % 2 ? [-1, 1] : [1]) {
      if (lado === 1 && p.z > -8.7) continue; // El acceso a la cancha queda libre.
      coche(p.x - p.dz * lado * 1.73, p.z + p.dx * lado * 1.73, Math.atan2(p.dx, p.dz), p.y + 0.045);
    }
  });
  for (const [x, z] of APARCADOS) coche(x, z, 0, 1.9);
  coche(-41.6, -3.6, 0.5);
  coche(21.3, -29, 0.3);
  pieza(caja, '#646970', 34, 2.979, -0.622, 3.28, 0.288, 1.664, 0, -0.207);
  coche(34, -0.72, Math.PI / 2 - 0.207, 3.14);
  // Aparcamiento y escalinata al solárium.
  pieza(caja, '#646970', -18.75, 1.819, 8.61, 5.63, 0.164, 2.89);
  pieza(caja, '#d7c4a4', -17.5, 1.82, 6.431, 2.376, 0.282, 2.276, Math.atan2(0.135, 2.05));
  for (let k = 0; k < 5; k++)
    pieza(caja, '#f6f0dc', -18.313 + k * 0.417, 1.923, 8.636, 0.181, 0.044, 2.458);
  for (let k = 0; k < 8; k++) {
    const x = -16 + (k + 0.5) * (3.4 / 8),
      y = 1.9 + (ALTA - 1.9) * ((k + 0.5) / 8);
    pieza(caja, '#c9c3b7', x, (y + fondo) / 2, 8.6, 3.4 / 8 + 0.02, y - fondo, 2.468);
  }
  for (const z of [7.35, 9.85]) pieza(caja, blanco, -14.3, 1.6, z, 3.4, 0.08, 0.08, 0, 0, -Math.atan2(1.35, 3.4));

  // --- Senda del mirador, paseo de la orilla y camino de la barandilla blanca ---
  pieza(caja, '#b4b8bd', 21.423, 3.023, -1.378, 2.452, 0.183, 2.306, 0, 0, 0.023);
  cinta(ACCESO, 0.822, losas, 0.029, 3);
  const vuelta = [...ORILLA, ...SENDA.slice(1)];
  cinta(vuelta, 1.045, losas, 0.011, 3);
  pieza(caja, '#d8d2c6', 47.912, 3.22, 5.2, 10.221, 0.12, 2.43); // plaza
  // Al subir hacia el pueblo el mar queda a la derecha. Un único
  // pasamanos dobla la esquina y sube con la rampa hasta la plaza.
  const camino = muestrear(vuelta, 0.88).filter(p => p.x > 15.36);
  const giro = new T.Euler();
  const baranda = camino.map(p => ({ x: p.x - p.dz * 0.992, y: p.y, z: p.z + p.dx * 0.992 }));
  for (const [i, a] of baranda.entries()) {
    pieza(caja, blanco, a.x, a.y + 0.427, a.z, 0.106, 0.874, 0.106);
    if (!i) continue;
    const b = baranda[i - 1];
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    giro.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ').reorder('XYZ');
    for (const [y, lado] of [[0.862, 0.076], [0.478, 0.053], [0.121, 0.125]])
      pieza(caja, blanco, (a.x + b.x) / 2, (a.y + b.y) / 2 + y, (a.z + b.z) / 2,
        lado, lado, Math.hypot(dx, dy, dz) + 0.038, giro.x, giro.y, giro.z);
  }
  pieza(caja, blanco, 43.223, 4.07, 6.135, 0.573, 0.086, 0.086, 0, -0.816);
  for (let x = 43.4; x < 53; x += 0.9) {
    pieza(caja, blanco, x, 3.67, 6.35, 0.12, 0.84, 0.12);
    pieza(caja, blanco, x + 0.45, 4.07, 6.35, 0.9, 0.08, 0.08);
  }

  // --- Cancha del barrio, junto al cruce ---
  const yc = 3.45;
  pieza(caja, '#bdd3b2', 16.848, 3.367, -6.5, 2.834, 0.146, 1.462, 0, 0, -0.02);
  pieza(caja, '#8fbea0', 12.25, yc - 0.04, -6.5, 6.58, 0.1, 6.08);
  for (const [x, z, w, d] of [
    [12.25, -9.2, 6, 0.06], [12.25, -3.8, 6, 0.06], [9.3, -6.5, 0.06, 5.4], [15.2, -6.5, 0.06, 5.4], [12.25, -6.5, 6, 0.06],
  ])
    pieza(caja, '#f4f4ee', x, yc + 0.02, z, w, 0.02, d);
  for (const z of [-9, -4]) {
    for (const dx of [-0.9, 0.9]) pieza(poste, blanco, 12.25 + dx, yc + 0.6, z, 0.08, 1.2, 0.08);
    pieza(caja, blanco, 12.25, yc + 1.2, z, 1.9, 0.08, 0.08);
  }
  for (let k = 0; k <= 13; k++)
    for (const z of [-9.6, -3.4]) {
      pieza(poste, '#3d5a45', 9 + k * 0.5, yc + 0.9, z, 0.05, 1.8, 0.05);
      if (k < 13) pieza(caja, '#3d5a45', 9.25 + k * 0.5, yc + 1.78, z, 0.5, 0.05, 0.05);
    }

  // --- Casas: blancas de azotea y herreñas de teja, en la ladera sobre la carretera ---
  /** Casa de muros blancos u ocres y tejado de teja a dos aguas, con zócalo de piedra en la pendiente. */
  function casaTeja(x: number, z: number, w: number, d: number, h: number, ocre = false, puerta = '#3f6b45') {
    const base = apoyo(x, z, w, d);
    pieza(caja, '#6f655c', x, base - 0.9, z, w + 0.12, 2, d + 0.12);
    superficie(caja, ocre ? muroOcre : muroBlanco, x, base + h / 2, z, w, h, d, 2.6);
    pieza(caja, ocre ? '#b98e5a' : '#d9d3c7', x, base + 0.2, z, w + 0.04, 0.4, d + 0.04);
    pieza(caja, blanco, x, base + h + 0.05, z, w + 0.2, 0.12, d + 0.2);
    for (const lado of [-1, 1])
      superficie(caja, teja, x, base + h + 0.33 + d * 0.06, z + lado * d * 0.25, w + 0.36, 0.13, d * 0.57, 1.85, lado * 0.24);
    const frente = z + d / 2;
    pieza(caja, puerta, x - w * 0.18, base + 0.6, frente + 0.04, 0.55, 1.15, 0.08);
    for (const dx of [-0.38, 0.22]) {
      if (w < 3 && dx < 0) continue;
      const wx = x + dx * w;
      pieza(caja, puerta, wx, base + h * 0.58, frente + 0.04, 0.6, 0.7, 0.08);
      ventanas.push([wx, base + h * 0.58, frente + 0.09, 0.4, 0.5, 0.04]);
    }
  }
  /** Casa blanca de azotea, la de la maqueta, apoyada en la pendiente. */
  function casaBlanca(x: number, z: number, w: number, h: number, d: number, tinte: string) {
    const base = apoyo(x, z, w, d);
    pieza(caja, '#d9d3c7', x, base - 0.9, z, w + 0.1, 2, d + 0.1);
    casa(x, z, w, h, d, tinte, base);
  }
  // Barrio del noreste, entre el cruce y la calle del este.
  casaTeja(23, -16.6, 6, 6.2, 2.8);
  casaBlanca(29.8, -12.8, 6.4, 2.6, 6.2, '#2f6f5f');
  casaBlanca(40.4, -10.6, 7, 4.6, 10.4, '#3c6f8f');
  casaTeja(23.3, 2.4, 4.4, 4.6, 2.5, true);
  casaBlanca(27.9, 2.78, 4.2, 2.2, 3, '#7a4b3a');
  casaTeja(14.8, -27.4, 7, 4.8, 2.6);
  casaBlanca(9.4, -29.6, 5, 2.6, 3, '#2f6f5f');
  casaTeja(29.6, -30, 5, 2.6, 2.4, true);
  // Barrio del noroeste: las hileras de teja sobre la horquilla y casas blancas cuesta arriba.
  for (const [i, [x, z]] of [
    [-47.5, 1.5],
    [-49, -1.5],
    [-50.5, -4.5],
    [-52, -7.5],
  ].entries())
    casaTeja(x, z, 4.6, 3, 2.6 + (i % 2) * 0.4, i === 2);
  for (const [i, z] of [-5.8, -2.8].entries()) casaTeja(-45.4, z, 3.6, 3, 2.6, i === 1);
  casaBlanca(-36.5, -25, 6, 2.8, 5, '#2f6f9f');
  casaBlanca(-39, -13.5, 5.6, 2.6, 6, '#3c8d7a');
  casaBlanca(-44, -12, 3.6, 2.2, 3, '#b8863b');
  casaTeja(-33, 4, 5, 4, 2.3);
  // A los dos lados de la carretera, junto al aparcamiento: el bar y las casas con patios verdes.
  casaBlanca(-19.6, 12.4, 6, 2.5, 3.6, '#2f6f9f');
  casaBlanca(-35.2, 13.8, 5, 2.4, 3.4, '#3c8d7a');
  casaBlanca(-30.5, 9.5, 3, 2.2, 3, '#b8863b');
  // Patios de césped artificial, sobre un murete que salva la pendiente.
  for (const [x, z, w, d] of [
    [-23.5, 14.5, 4, 3],
    [-29.5, 12.4, 4, 2.6],
  ]) {
    const base = Math.max(...[-0.5, 0.5].flatMap((i) => [-0.5, 0.5].map((j) => altura(x + i * w, z + j * d))));
    pieza(caja, '#d9d3c7', x, base - 0.9, z, w + 0.2, 2, d + 0.2);
    pieza(caja, '#5f9a6a', x, base + 0.12, z, w, 0.04, d);
  }
  // El pueblo sigue cuesta arriba, más allá de la ortofoto.
  for (const [x, z, w, d, ocre] of [
    [-20, -40, 5, 3.6, 0], [-8, -44, 4.4, 3.4, 1], [4, -40, 5.6, 3.6, 0], [34, -40, 5, 3.4, 1], [46, -32, 4.4, 3.2, 0],
    [-44, -36, 5, 3.6, 0], [12, -50, 5, 3.4, 0], [-30, -52, 4.6, 3.2, 1], [30, -54, 5, 3.4, 0],
  ] as const)
    if (ocre) casaTeja(x, z, w, d, 2.5, true);
    else casaBlanca(x, z, w, 2.4 + (Math.abs(x) % 3) * 0.6, d, ['#2f6f9f', '#3c8d7a', '#b8863b'][Math.abs(x) % 3]);

  // --- Costa: rocas negras, la punta de lava del este y la espuma de la rompiente ---
  const roca = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, azar() > 0.45 ? '#34302e' : '#4a4240', x, y, z, r, 0.45 + azar() * 0.55, r * 0.85, 0, azar() * 3, 0);
  for (let i = 0; i < 300; i++) {
    const x = -60 + azar() * 120,
      zc = perfil(costa, x),
      z = zc - 1.5 + azar() * 3.2;
    // Fuera de las plataformas de las piscinas y de su escalera al mar.
    if ((x > -10 && x < 11 && z < 24) || (Math.abs(x + 6.9) < 2 && z < 27)) continue;
    const r = 0.4 + azar() * 1.1;
    const reserva = x > 10 && x < 34;
    const libre = reserva && z < 12.93 ? Math.max(z, 12.123 + r) : z;
    const laja = Math.abs(x - LAJA.x) < 1.86 + r && Math.abs(libre - LAJA.z) < 0.931 + r;
    roca(x, laja ? -1.16 : Math.max(-1.1, altura(x, libre)) + 0.05, libre, r);
  }
  // Punta de lava que entra en el mar al este del paseo, y el roque del oeste.
  for (let k = 0; k < 18; k++) roca(25.6 + Math.sin(k) * 0.4 - k * 0.05, -0.55 + Math.max(0, 0.6 - k * 0.04), 13.41 + k * 0.41, 0.8 + azar() * 0.5);
  for (let k = 0; k < 14; k++) roca(-26.6 + (azar() - 0.5) * 2.4, -0.2 + azar() * 1.4, 31.5 + (azar() - 0.5) * 2.4, 0.9 + azar() * 0.6);
  // Matorral costero: tabaibas y cardones sueltos por la lava.
  for (let i = 0; i < 160; i++) {
    const x = -58 + azar() * 116,
      z = -45 + azar() * 70,
      y = altura(x, z);
    if (y < 0.3 || (x > -14 && x < 16 && z > -2 && z < 24)) continue;
    if (cerca(x, z, carretera)[0] < 3.42 || cerca(x, z, RAMAL)[0] < 2.64 ||
      cerca(x, z, CALLE_ESTE)[0] < 2.69 || cerca(x, z, SENDA)[0] < 1.54 ||
      cerca(x, z, ACCESO)[0] < 1.5 || cerca(x, z, ORILLA)[0] < 1.61 ||
      (x > 8 && x < 16 && z > -10 && z < -3)) continue;
    if (i % 4 === 0) cardon(x, y, z, 0.9 + azar() * 0.8);
    else tabaiba(x, y, z, 0.3 + azar() * 0.25);
  }
  const espuma = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.52, roughness: 1, depthWrite: false });
  espuma.onBeforeCompile = (s) => {
    s.uniforms.reloj = reloj;
    s.vertexShader =
      'uniform float reloj;\nvarying float vOla;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vOla = sin(reloj * 1.6 + position.x * 0.7 + position.z * 0.4);
        transformed.y += 0.07 * vOla;`,
      );
    s.fragmentShader =
      'varying float vOla;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= 0.6 + 0.38 * vOla;');
  };
  const blancas: T.BufferGeometry[] = [];
  const mancha = (x: number, z: number, r: number) => {
    const g = esfera.clone();
    g.scale(r * 0.62, 0.086, r * 0.34);
    g.rotateY(azar() * Math.PI);
    g.translate(x, -0.74, z);
    blancas.push(g);
  };
  // La rompiente: más fuerte en la costa baja del este, donde el mar entra de frente.
  for (let i = 0; i < 340; i++) {
    const x = -48 + azar() * 110;
    if (x > -8 && x < 11) continue;
    const este = x > 11 ? 1.4 : 1;
    mancha(x, perfil(costa, x) + 0.1 + azar() * 2.4 * este, (0.7 + azar() * 1.4) * este);
  }
  // Contra el muro de las piscinas rompe menos: algo de espuma al pie.
  for (let i = 0; i < 40; i++) {
    const k = 3 + azar() * 5,
      a = plataformaBaja[Math.floor(k)],
      b = plataformaBaja[Math.floor(k) + 1],
      f = k % 1;
    mancha(a[0] + (b[0] - a[0]) * f + 0.6, a[1] + (b[1] - a[1]) * f + 0.8, 0.4 + azar() * 0.6);
  }
  for (let k = 0; k < 16; k++) mancha(25.6 + (azar() - 0.5) * 3, 13 + k * 0.5, 0.5 + azar() * 0.6);
  const olas = mergeGeometries(blancas);
  for (const g of blancas) g.dispose();
  const rompiente = superficie(olas, espuma, 0, 0, 0, 1, 1, 1, 1);
  rompiente.castShadow = rompiente.receiveShadow = false;
  olas.dispose();

  const bajamar = avesDeBajamar(t);
  // Un pesquero faenando frente a la costa, un velero lejos y una falúa hacia el este.
  return {
    amarres: [
      [0, 20, 32],
      [1, -16, 46],
      [2, 38, 27],
    ],
    enSeco: [],
    recortables: [salvia],
    hitos: [
      { nombre: CALETA.mirador.nombre, superficies: [caseta] },
      { nombre: CALETA.agua.nombre, superficies: [aguaPiscinas] },
      bajamar.hito,
    ],
    actualizar(dt, _tiempo, pos, _dialogo, _hablar, reducir) {
      if (!reducir) reloj.value += dt;
      bajamar.actualizar(reloj.value, reducir, pos.x, pos.z);
      desbordar(reloj.value, reducir, Math.hypot(pos.x - 7, pos.z - 17));
    },
  };
}
