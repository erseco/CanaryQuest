import { rasante, unir } from '../caleta/rasante';
import { PONIENTE } from '../caleta/poniente-plano';
import type { Suelo } from '../../data/pueblos';
import { franjas, huecosDeVasos, type Punto } from './vasos-plano';
export type { Punto } from './vasos-plano';

/**
 * Plano de las piscinas de La Caleta (El Hierro), sin Three.js: lo usan `PUEBLOS['la-caleta']`
 * para caminar y `caleta.ts` para dibujar. Medido sobre la ortofoto PNOA `la-caleta-pnoa.webp`
 * a 2,5 m por unidad. Norte hacia −z, como en los demás lugares: el mar abierto queda al sur y
 * al este, la carretera baja del pueblo por el norte y el origen está junto al vaso alto.
 */
/** Vértice de un camino: x, z y altura del firme. */
export type Paso = [number, number, number];
type Rect = [number, number, number, number];

/**
 * Contornos de los vasos: el alto junto al mirador, el grande de abajo y el pequeño pegado a él.
 * Trazados en píxeles sobre la ortofoto y pasados a unidades de juego.
 */
export const VASOS: Punto[][] = [
  [[1.88, 1.87], [3.13, 1.73], [4.13, 2.68], [4.51, 4.04], [5.63, 4.99], [7.01, 5.53], [8.14, 7.02], [8.64, 8.51], [7.89, 9.32], [5.26, 10.27], [4.26, 9.86], [2.88, 8.24], [1.88, 6.61], [1.13, 4.44], [1.13, 2.95]],
  [[-2.75, 15.15], [-1.13, 14.47], [-0.13, 13.66], [0.38, 11.9], [1.13, 11.76], [1.5, 12.58], [1.5, 13.8], [2.38, 14.34], [3.13, 15.42], [2.75, 16.37], [1.25, 17.86], [-0.75, 18.81], [-2.63, 18.95], [-3.63, 18.4], [-3.63, 17.05]],
  [[1.88, 12.03], [3.13, 11.08], [4.76, 11.22], [5.26, 11.76], [4.51, 13.12], [3.76, 13.93], [2.75, 13.93], [2, 13.25]],
];
/** Plataforma alta (solárium y vaso alto), plataforma baja (vasos de abajo) y azotea del mirador. */
export const ALTA = 0.55,
  BAJA = 0.1,
  MIRADOR = 1.95;

export const BORDES = [ALTA, BAJA, BAJA];
export const huecoCaleta = huecosDeVasos(VASOS, BORDES);

/** Jardineras redondas del solárium: x, z y radio. La última es de tierra; las otras, de picón. */
export const JARDINERAS: [number, number, number][] = [
  [-8.6, 5.9, 0.9],
  [-11.6, 7, 0.9],
  [-9.7, 8.5, 0.9],
  [-10, 11, 1.05],
];
/** Palmas bajas del solárium. La tercera jardinera queda para los verodes. */
export const PALMAS: [number, number, number][] = [3.98, 3.41, 0, 3.92].flatMap((altura, i) => {
  const [x, z] = JARDINERAS[i];
  return altura ? [[x, z, altura]] : [];
});

/** Parterres de lava y plantas entre los paseos del solárium. */
export const PARTERRES: Rect[] = [
  [-7.2, 2.6, -4.6, 6.8],
  [-8.2, 11.4, -4.4, 15],
  [-7.55, 16.2, -6.6, 20.2],
  [-2.6, 1, -0.6, 7.5], // jardín dentro de la rampa en curva
];
/** Coches del aparcamiento, de morro al norte: x y z. */
export const APARCADOS: Punto[] = [
  [-21, 8.3],
  [-19.3, 8.3],
];
/** Mirador redondo junto al vaso alto: centro y radio. */
export const CASETA = { x: 11.6, z: 4, r: 2 };

// --- Calles y caminos, de un extremo a otro, con la altura del firme en cada vértice ---
/** Carretera que baja del pueblo por el noroeste hasta la horquilla sobre el acantilado. */
export const CARRETERA_OESTE: Paso[] = [
  [-21, -62, 12.4], [-23, -45, 9.2], [-25, -31, 6.9], [-27, -28, 6.6], [-30, -22, 5.8], [-33, -16, 5],
  [-36, -10, 4.3], [-38.5, -4.5, 3.7], [-40.5, 0, 3.3], [-42, 2, 3.1], [-44.5, 6, 2.8], [-47, 10, 2.55],
  [-48.3, 14, 2.4], [-47, 18, 2.3], [-44, 20.6, 2.3], [-40, 21.4, 2.3], [-36, 20.3, 2.25], [-32, 17.3, 2.2],
  [-28, 14.5, 2.1], [-24, 10, 2], [-20, 6, 1.95],
];
/** La diagonal que sube del aparcamiento al cruce, con los coches aparcados al lado de la montaña. */
export const DIAGONAL: Paso[] = [
  [-20, 6, 1.95], [-16, 3.3, 2.1], [-12, 0.2, 2.4], [-6, -4.3, 2.9], [0, -9.8, 3.35], [6, -14, 3.8],
  [12, -17.5, 4.25], [16, -19.5, 4.55],
];
/** Acera de El Horno, desplazada hacia el mar respecto al carril.
 * En el cruce termina antes de las plazas del ramal de la cancha. */
export const ACERA: Paso[] = DIAGONAL.slice(0, -1).map(([x, z, y], i) => {
  const antes = DIAGONAL[Math.max(0, i - 1)], despues = DIAGONAL[i + 1];
  const dx = despues[0] - antes[0], dz = despues[1] - antes[1];
  const k = 1.23 / Math.hypot(dx, dz);
  return [x - dz * k, z + dx * k, y + 0.06];
});
/** Del cruce sigue hacia el pueblo, al norte. */
export const CARRETERA_NORTE: Paso[] = [
  [16, -19.5, 4.55], [18.5, -23, 4.95], [20.5, -27, 5.45], [22, -31, 6], [23.5, -38, 7.4], [25, -46, 9.2],
  [26.5, -62, 12.6],
];
/** Ramal del cruce hacia el sur, con aparcamiento a los dos lados, hasta la calle del este. */
export const RAMAL: Paso[] = [
  [16, -19.5, 4.55], [17, -14, 4.05], [18, -8, 3.5], [20, -4, 3.2], [22, -2, 3.1],
];
export const CALLE_ESTE: Paso[] = [
  [22, -2, 3.1], [30, 0, 3.1], [40, 2.1, 3.2], [48, 3.7, 3.25], [56, 5.3, 3.3],
];
/** Laja de observación frente al paseo de la barandilla. */
export const LAJA = { x: 17.58, z: 13.42, y: -0.162 };
/** Senda que baja de la calle a la azotea del mirador. */
export const ACCESO: Paso[] = [
  [20.4, -0.75, 3.056], [16, 0, 2.45], [10.977, 0.4, MIRADOR],
];
/** Paseo de la orilla, de las piscinas hacia el este, junto a la rompiente. */
export const ORILLA: Paso[] = [
  [13.6, 9.5, ALTA], [19, 9.9, 0.6], [24, 10.9, 0.7], [30.6, 11.3, 0.85],
];
/** Camino de la barandilla blanca: sube de la orilla a la plaza de la calle del este. */
export const SENDA: Paso[] = [
  [30.6, 11.3, 0.85], [31.4, 9.8, 1.25], [32.4, 8.3, 1.7], [33.4, 7, 2.1], [34.9, 5.8, 2.5], [36.6, 5.2, 2.7],
  [43, 4.9, 3.2],
];

export const VUELTA: Paso[] = [...ORILLA, ...SENDA.slice(1)];
const alturaBaranda = rasante(VUELTA);
const alturaAcceso = rasante(ACCESO);
const alturaHorno = rasante(DIAGONAL);
const alturaRamal = rasante(RAMAL);
const alturaCalle = rasante(CALLE_ESTE);

function paseo(x: number, z: number) {
  const suelo = unir(ALTA, alturaBaranda(x, z), x, 15.3, 16.3);
  return unir(suelo, 3.25, x, 42, 42.89);
}

// El mismo descansillo une la senda y la caseta. Dos líneas de pasos
// distintas pueden llegar al mismo borde, también al cortar una esquina.
function mirador(x: number, z: number) {
  const y = alturaAcceso(x, z);
  if (x < 13) {
    const pasarela = unir(MIRADOR, y, x, 12.07, 12.64);
    return unir(y, pasarela, z, 0.41, 1.34);
  }
  const alto = unir(unir(y, 2.25, x, 13.42, 13.78), y, x, 15.22, 15.66);
  const comienzo = unir(y, alto, z, 0.33, 0.8);
  const peldaños = comienzo - 1.65 * Math.min(1, Math.max(0, (z - 0.8) / 7.8));
  return unir(peldaños, ALTA, z, 8.11, 8.53);
}

function calle(x: number, z: number) {
  if (x < 14 || z < -15) {
    // Vado junto al paso de cebra. La acera desciende hasta el aparcamiento.
    const carril = alturaHorno(x, z);
    if (x < -15) return unir(carril, 1.9, z, 5.26, 7.2);
    if (x < 14) return carril;
    const ramal = unir(carril, alturaRamal(x, z), z, -19.56, -17.32);
    return unir(carril, ramal, x, 14.16, 15.76);
  }
  if (x > 40) return unir(alturaCalle(x, z), 3.25, z, 3.17, 4);
  if (z < -1.6 && x < 23) {
    const ramal = unir(alturaRamal(x, z), 3.1, z, -3.88, -2.94);
    return unir(ramal, unir(3.45, ramal, x, 15.5, 17.12), z, -8.67, -7.2);
  }
  const salida = unir(alturaAcceso(x, z), alturaCalle(x, z), x, 20.26, 21.48);
  return x < 23 ? unir(3.1, salida, z, -1.6, -1.24) : salida;
}

/** Cada franja limita el paso. La altura sigue la cinta completa al pasar de una a otra. */
function tira(camino: Paso[], ancho: number, paso: number, cota: NonNullable<Suelo['cota']>): Suelo[] {
  const suelos: Suelo[] = [];
  for (let k = 1; k < camino.length; k++) {
    const a = camino[k - 1],
      b = camino[k];
    const porX = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]);
    const n = Math.ceil(Math.abs(porX ? b[0] - a[0] : b[1] - a[1]) / paso);
    for (let i = 0; i < n; i++) {
      const p = a.map((v, j) => v + ((b[j] - v) * i) / n),
        q = a.map((v, j) => v + ((b[j] - v) * (i + 1)) / n);
      // Ordenar los extremos sobre el eje dominante de esta franja.
      const [m, M] = (porX ? p[0] < q[0] : p[1] < q[1]) ? [p, q] : [q, p];
      suelos.push(
        porX
          ? { r: [m[0], Math.min(m[1], M[1]) - ancho, M[0], Math.max(m[1], M[1]) + ancho], cota }
          : { r: [Math.min(m[0], M[0]) - ancho, m[1], Math.max(m[0], M[0]) + ancho, M[1]], cota },
      );
    }
  }
  return suelos;
}
const llano = (x0: number, z0: number, x1: number, z1: number, y: number): Suelo => ({ r: [x0, z0, x1, z1], y });
const rampa = (r: Rect, y: number, y2: number, eje: 'x' | 'z' = 'z'): Suelo => ({ r, y, y2, eje });

/** Zonas pisables. Las primeras mandan donde se solapan: escalones, mirador y escaleras. */
export const SUELOS: Suelo[] = [
  ...PONIENTE,
  rampa([-4.4, 10.676, 9.8, 11.124], ALTA, BAJA), // gradas entre el vaso alto y los de abajo
  rampa([-12.56, 12.47, -8.2, 13.25], ALTA, BAJA), // y entre el solárium y el paseo del oeste
  llano(10.5, 2.6, 12.7, 5.3, MIRADOR), // azotea del mirador
  { r: [11.13, 0.79, 12.07, 2.7], cota: mirador }, // pasarela a la senda
  { r: [13.78, 0.8, 15.22, 8.6], cota: mirador }, // escalera del mirador a la plataforma
  rampa([-16, 7.4, -12.6, 9.8], 1.9, ALTA, 'x'), // escalinata del aparcamiento al solárium
  llano(-21.5, 7.2, -16, 10, 1.9), // aparcamiento
  llano(9, -9.5, 15.5, -3.5, 3.45), // cancha
  { r: [15.43, -7.2, 18.23, -5.8], cota: calle }, // su entrada desde el ramal
  // Plataforma alta: solárium al oeste y vaso alto al este.
  llano(-8, 0.8, 7, 10.676, ALTA),
  llano(7, 3, 9.4, 10.676, ALTA),
  llano(-12.6, 3.4, -8, 12.47, ALTA),
  llano(9.4, 6.4, 13.41, 10.516, ALTA),
  llano(13.4, 8.53, 13.77, 10.332, ALTA),
  llano(13.6, 8.56, 15.297, 10.32, ALTA),
  // Plataforma baja, cerrada por el muro de la rompiente, y el paseo que baja por el oeste.
  llano(-4.4, 11.1, 9, 14.6, BAJA),
  llano(-11.767, 13, -8.2, 13.41, BAJA),
  // El pretil impide atajar en diagonal desde arriba hasta el salvavidas.
  llano(-7.811, 14.6, 6, 16.152, BAJA),
  llano(-7.12, 16.152, 6, 18, BAJA),
  llano(-7.12, 18, 1.5, 20.21, BAJA),
  llano(-6.692, 20.21, 1.5, 21, BAJA),
  llano(-6.674, 21, -2.5, 22.518, BAJA),
  // Descansillo entre los coches y el primer peldaño. Une la calle
  // y el solárium sin obligar a dar la vuelta por la playa.
  { r: [-18.62, 5.42, -16.38, 7.47], cota: calle },
  ...tira(DIAGONAL, 0.87, 0.44, calle),
  ...tira(ACERA, 0.91, 0.43, calle),
  { r: [20.26, -1.757, 22.616, -0.314], cota: calle },
  ...tira(RAMAL, 0.84, 0.54, calle),
  ...tira(CALLE_ESTE, 0.884, 0.74, calle),
  ...tira(ACCESO, 0.661, 0.42, (x, z) => x > 18 ? calle(x, z) : mirador(x, z)),
  ...tira(ORILLA, 0.617, 0.49, paseo),
  ...tira(SENDA, 0.471, 0.231, paseo),
  llano(42.89, 4, 43.56, 5.615, 3.25),
  llano(43.56, 4, 53, 6.044, 3.25), // plaza al final del camino de la barandilla
];

export const VALLAS: Rect[] = [
  ...VASOS.flatMap((v) => franjas(v)),
  ...PARTERRES.map(([a, b, c, d]): Rect => [a - 0.092, b - 0.092, c + 0.082, d + 0.089]),
  [-8.615, 13.078, -8.134, 13.59], [-12.324, 13.063, -11.736, 13.605],
  [-7.532, 21.509, -6.859, 21.966], [-8.624, 22.368, -7.739, 22.83],
  // Peldaños metálicos, postes de las duchas y el lado interior del pretil.
  [0.809, 3.298, 1.174, 4.113], [8.12, 7.319, 8.917, 8.263],
  [-3.982, 17.322, -3.482, 18.166], [4.821, 11.962, 5.381, 12.827],
  [10.086, 7.285, 10.33, 7.52], [-11.466, 13.355, -10.931, 13.852],
  [-3.832, 22.33, -2.272, 22.67], [-2.856, 22.16, -2.317, 22.36],
  [8.822, 14.378, 9.168, 14.782], [5.554, 17.627, 6.126, 18.13], [1.124, 20.794, 1.643, 21.225],
  [-12.73, 3.31, -11.46, 4.183], // muro de contención de la calle El Horno
  ...JARDINERAS.flatMap(([x, z, r]) => franjas(Array.from({ length: 16 }, (_, i): Punto =>
    [x + Math.cos(i * Math.PI / 8) * r, z + Math.sin(i * Math.PI / 8) * r]))),
  [11.214, -9.186, 13.287, -8.812], [11.214, -4.176, 13.287, -3.816], // porterías
  ...APARCADOS.map(([x, z]): Rect => [x - 0.5, z - 1, x + 0.5, z + 1]),
];

/** Debajo de las losas se retira la lava. Un margen para las caras de la
 * retícula evita que reaparezca entre los peldaños y la lámina de agua. */
export function vaciarVasos(x: number, z: number, y: number) {
  // Bajo la laja de las limícolas, al otro lado de la baranda.
  if (Math.abs(x - LAJA.x) < 3.64 && z >= 12.21 && z < 16.81) return Math.min(y, LAJA.y - 0.522);
  // La paleoplaya tiene relieve propio entre la plataforma y el risco.
  if (x >= -22.29 && x < -11.421 && z >= 18.052 && z <= 24.79) return Math.min(y, -1.392);
  // Bajo el paseo de poniente no debe asomar la retícula que sigue
  // la cota del pretil al cruzar el descansillo y las dos escaleras.
  if (x >= -13.1 && x < -5.316 && z >= 11.112 && z < 22.234) return Math.min(y, -0.486);
  // Vaciado para los peldaños y los anclajes que se sumergen en el mar.
  if (x > -10.864 && x < -0.183 && z >= 21.84 && z <= 31.14)
    return Math.min(y, -1.279 - 0.291 * (z - 21.84));
  // En el codo la plataforma de la carretera domina la senda.
  // El talud queda justo bajo su borde, también entre dos vértices.
  if (x >= 29 && x <= 42.88 && z > 3.72 && z < 12.6) {
    for (let i = 1; i < SENDA.length; i++) {
      const [ax, az, ay] = SENDA[i - 1], [bx, bz, by] = SENDA[i];
      const u = bx - ax, v = bz - az;
      const t = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * v) / (u * u + v * v)));
      if ((x - ax - t * u) ** 2 + (z - az - t * v) ** 2 < 2.44)
        y = Math.min(y, ay + t * (by - ay) - 0.181);
    }
  }
  // Bajo el paso de la caseta los vértices altos del mirador y la
  // escalera no deben sobresalir por la losa del paseo inferior.
  if (x >= 9.11 && x <= 15.967 && z >= 4.318 && z < 11.65) return Math.min(y, 0.32);
  if (x > -14.41 && x < -5.84 && z >= (x < -9.32 ? 1.39 : -1.032) && z < 6.82) return Math.min(y, 0.35);
  if (x >= -1.15 && x <= 10.36 && z >= -0.22 && z <= 12.1) return Math.min(y, -0.61);
  if (x >= -5.57 && x <= 7 && z >= 9.16 && z <= 20.86) return Math.min(y, -0.69);
  return y;
}

export { pulsoMar as pulsoCaleta } from './vasos-plano';
