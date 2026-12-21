import type { Rincon, Suelo } from '../../data/pueblos';
import { PLAYAS } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// La costa se ha girado unos 30° para que +z siga la pasarela hacia el
// sureste. El roque queda a mano derecha y el Parador, a la izquierda.
export const ALTO = 5.12,
  LLANO = 0.42,
  GIRO = (ALTO + LLANO) / 2;
export const ARRIBA = -11.76,
  ABAJO = -5.38;
export const RAMPA = [3, 22.6] as const,
  GRADAS = [-30, -25] as const;
export const INICIO = { x: -5.714, z: ARRIBA };
export const SALIDA = { x: 1.923, z: -14.625 };
export const SUR = { x: -33.72, z: ARRIBA };
export const BONANZA = { x: 73.926, z: 40.76 };
export const PUENTE = { x: 1.36, z: 21.802 };
export const PELDANOS = 14;
export const NIVEL = (x: number, a: number, b: number) => (Math.min(b, Math.max(a, x)) - a) / (b - a);
export function cotaTramo(x: number, grada: boolean, arriba: boolean) {
  const [a, b] = grada ? GRADAS : RAMPA;
  const u = NIVEL(x, a, b);
  return arriba ? ALTO + (GIRO - ALTO) * u : LLANO + (GIRO - LLANO) * u;
}
export function paseo(z: number) {
  return LLANO - 0.816 * NIVEL(z, 3.8, PUENTE.z);
}
/** Eje de la HI-2 detrás de la terraza, compartido por la ladera y la cámara. */
export function via(x: number) {
  const { max, min } = Math;
  return -22.43 + 0.195 * max(0, -x - 22) + 0.0075 * max(0, min(25, x - 1)) ** 2 + 0.599 * max(0, x - 26);
}
export function costa(x: number) {
  return 15.98 + Math.min(0, x + 6) * 0.114 + Math.max(0, x - 3) * 0.255 + 0.254 * Math.cos(x * 0.368);
}
export const SUELOS: Suelo[] = [
  { r: [-34.264, -15.58, -30, -10.711], y: ALTO },
  { r: [-31, -15.58, -21.647, -13.636], y: ALTO },
  { r: [-21.647, -15.58, -19.589, -10.711], y: ALTO },
  { r: [-20.528, -12.904, 3, -10.711], y: ALTO },
  { r: [-2.476, -15.58, 2.898, -12.28], y: ALTO },
  { r: [3, -12.801, 22.6, -10.723], y: ALTO, y2: GIRO, eje: 'x' },
  { r: [22.6, -12.801, 25.156, -4.343], y: GIRO },
  { r: [3, -6.417, 22.6, -4.343], y: LLANO, y2: GIRO, eje: 'x' },
  { r: [-25, -12.733, -22.424, -4.408], y: GIRO },
  { r: [-30, -12.733, -25, -10.789], y: ALTO, y2: GIRO, eje: 'x' },
  { r: [-30, -6.352, -25, -4.408], y: LLANO, y2: GIRO, eje: 'x' },
  { r: [-32.454, -6.352, -30, -4.408], y: LLANO },
  { r: [-32.454, -5.668, -30.135, 2.916], y: LLANO },
  { r: [-32.454, -3.771, -21.878, 3.8], y: LLANO },
  { r: [-22.746, -3.853, 4.237, 3.8], y: LLANO },
  { r: [-20.444, -9.41, 3, -3.556], y: LLANO },
  { r: [-28.753, 3.8, 3.15, 7.004], cota: (_x, z) => paseo(z) },
  { r: [0.219, 6.943, 2.501, PUENTE.z - 0.36], cota: (_x, z) => paseo(z) },
];

export const VALLAS: [number, number, number, number][] = [
  // Postes frontales y bancos. Los pasos entre las mesas quedan abiertos.
  ...[-20.039, -14.761, -9.483, -4.205, -3.166, 2.734].map(
    x => [x - 0.388, -5.09, x + 0.388, -4.311] as [number, number, number, number],
  ),
  ...[-17.399, -12.121, -6.844, -0.384].map(
    x => [x - 1.724, -8.884, x + 1.724, -6.391] as [number, number, number, number],
  ),
  [-4.736, -9.624, -2.682, -5.294],
  [-19.313, -2.361, -14.1, 0.969],
  [-27.34, -2.716, -22.561, 0.337],
  [-1.479, -3.816, -0.414, -2.801],
  [1.337, -8.161, 2.512, -6.463],
];
export type Motivo = keyof typeof PLAYAS;
function parada(motivo: Motivo, x: number, z: number, X: number, Y: number, Z: number): Rincon {
  const { nombre, texto, reverso } = PLAYAS[motivo];
  return {
    nombre,
    texto,
    reverso,
    x,
    z,
    vista: 0,
    detalle: { tema: 'playas', motivo, x: X, y: Y, z: Z, segunda: Math.PI },
  };
}
export const PARADAS = [
  parada('panel', -1.197, ARRIBA, -1.333, ALTO + 1.551, -10.137),
  parada('curva', 23.945, -7.989, 25.799, GIRO + 1.03, -7.991),
  parada('libro', 1.14, -5.448, 0.268, 1.399, -7.655),
  parada('cesta', -7.213, -5.447, -6.941, 1.54, -7.604),
  parada('vaiven', -16.67, 1.946, -16.705, 1.727, -0.684),
  parada('tobogan', -23.784, 1.576, -24.75, 1.712, -1.164),
  parada('palma', -31.231, -5.121, -33.283, 2.879, -6.002),
  parada('huellas', -11.877, 5.641, -11.871, 0.32, 7.661),
  parada('vuelvepiedras', -3.18, 6.509, -3.306, 0.258, 10.447),
  parada('resaca', PUENTE.x, 12.148, 3.673, -0.49, 15.284),
  parada('punta', PUENTE.x, 20.633, PUENTE.x, -0.368, 21.666),
  parada('escalera', -23.688, -8.474, -26.994, GIRO + 1.079, ABAJO),
  parada('circo', -15.673, ARRIBA, -12.516, 10, -33.81),
];
export function siguientePlayas(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  if (i >= 0) return PLAYAS[PARADAS[(i + 1) % PARADAS.length].detalle!.motivo as Motivo];
  if (z < -10.53) return x > 3 ? PLAYAS.curva : x < -21 ? PLAYAS.escalera : PLAYAS.panel;
  if (z > 7.024) return z > 13 ? PLAYAS.punta : PLAYAS.resaca;
  if (x > 20) return PLAYAS.curva;
  if (x < -21 && z < -6.43) return PLAYAS.escalera;
  if (z > 3.74) return x < -6 ? PLAYAS.huellas : PLAYAS.vuelvepiedras;
  return x < -28.43
    ? PLAYAS.palma
    : x < -21.526
      ? PLAYAS.tobogan
      : x < -11.342
        ? PLAYAS.vaiven
        : x < -4.482
          ? PLAYAS.cesta
          : PLAYAS.libro;
}
