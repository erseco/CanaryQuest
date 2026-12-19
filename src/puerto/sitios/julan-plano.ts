import { CERNICALO, JULAN } from '../../data/dialogos';
import type { Suelo, Rincon } from '../../data/pueblos';

/** El origen queda en el cuerpo principal. El eje X sigue su fachada
 * al suroeste. El Z apunta al talud de la carretera. El quiebro del
 * porche y la curva se han abierto para recorrerlos con el viajero. */
export const LLEGADA = { x: -24.504, z: -6.132 },
  SALIDA = { x: -24.37, z: -14.261 };
export const PELDANO = 0.142,
  RELLANO = 6 * PELDANO;
export const RAMAL: Suelo = { r: [-27.62, -15.86, -21.426, 5.02], y: -2.678, y2: 0 };
export const CALZADA: Suelo = { r: [-27.62, 6.664, 14.5, 12.611] };
export const CURVA: Suelo = { r: [-27.62, 5.02, -20.061, 7.161] };
export const ACERA: Suelo = { r: [-20.521, 4.274, 14.561, 6.67] };
export const RAMPA: Suelo = { r: [6.557, 4.274, 11.685, 6.67], y: RELLANO, y2: 0, eje: 'x' };
export const GRADA: Suelo = { r: [1.012, 4.274, 3.682, 6.67], y: 0, y2: RELLANO, eje: 'x' };
export const PUERTA: Suelo = { r: [3.682, 4.274, 6.557, 6.67], y: RELLANO };
export const PORTICO: Suelo = { r: [-19.337, -7.42, -10.751, 5.63] };
export const OESTE: Suelo = { r: [12.312, -3.96, 32.62, 12.61] };
export const FONDO: Suelo = { r: [21.57, 11.52, 32.62, 19.37] };
export const SUELOS = [RAMPA, GRADA, PUERTA, ACERA, PORTICO, CALZADA, RAMAL, CURVA, OESTE, FONDO];
export const PILARES = [-6.998, -4.43, -1.682, 1.099, 3.924];
export const BANCOS = [-0.821, 1.997];
export const COCHES = [18.373, 21.753, 24.194, 26.635];
export const UMBRAL = { x: -11.527, z: 0.641 };
export const ATRIL = { x: 14.224, z: -3.555 };
type Rect = [number, number, number, number];
export const VALLAS: Rect[] = [
  [-11.029, -4.71, -10.412, 4.37],
  [12.057, -4.703, 12.613, 4.71],
  [12.23, -4.37, 33.071, -3.791],
  [21.391, 12.443, 21.736, 19.37],
  [21.431, 19.225, 33.011, 19.641],
  [-21.758, -8.981, -20.306, 5.432],
  [-11.272, 4.037, 12.623, 4.682],
  [0.726, 5.937, 12.015, 6.936], // pasamanos de la puerta, solo se sube por los dos extremos
  [-20.643, -1.285, -16.563, 5.46], // pequeña ala de servicio junto a la entrada
  [-19.69, -7.94, -19.167, 5.693],
  [-19.531, -7.939, -10.276, -7.132],
  [-19.641, -1.311, -17.438, 4.818],
  [-19.585, -6.985, -17.829, -1.194], // macetas
  ...[-16.069, -12.929].flatMap(x => PILARES.map((z): Rect => [x - 0.534, z - 0.534, x + 0.534, z + 0.534])),
  ...COCHES.map((x): Rect => [x - 1.331, -3.907, x + 1.331, 1.489]),
  [12.923, -4.268, 15.529, -2.713],
  [12.057, -1.847, 13.07, 4.268], // contrafuerte de poniente
];
export const RECORRIDO: Rincon[] = [
  [-24.116, -4.314, -1.986, -1.19, -18.801, -0.22, -1.51],
  [-13.926, 5.416, -0.342, 0.65, -14.351, 1.138, 2.1],
  [-14.309, -5.985, 0.141, -0.763, -14.309, 1.38, -5.985],
  [4.835, 5.188, 0.455, -0.41, 4.981, 2.23, 3.998],
  [13.878, -2.026, 0.24, -0.389, ATRIL.x, 0.846, ATRIL.z],
].map(([x, z, vista, segunda, a, y, b], i) => ({
  ...JULAN.paradas[i],
  ...(i === 2 ? { poi: 'el-julan' } : {}),
  x,
  z,
  vista,
  detalle: { tema: 'julan', x: a, y, z: b, segunda },
}));
export function proximoJulan(nombre: string) {
  const i = RECORRIDO.findIndex(r => r.nombre === nombre);
  return RECORRIDO[(i + 1) % RECORRIDO.length];
}

/** En el tramo de parapeto al que se llega por el lado libre del
 * aparcamiento. Un desvío opcional al acabar las cinco paradas. */
export const MURETE = { x: 31.391, y: 1.068, z: -4.559 };
export const MIRAR_BARRANCO: Rincon = {
  nombre: CERNICALO.nombre,
  texto: CERNICALO.texto,
  reverso: CERNICALO.reverso,
  x: 30.683, z: -2.732, vista: 0.561,
  detalle: { tema: 'cernicalo', ...MURETE, segunda: -0.725 },
};
