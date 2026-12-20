import type { Suelo } from '../../data/pueblos';

/** El paseo ocupa la coronación del dique. Las escaleras de la maqueta
 * quedan separadas de la calzada para que solo se pueda entrar por el pie. */
export const CORONA = 2.44;
export const ESCALERAS = [-22, 34];
export const ALTO = [-16, 28];
export const EJE = 30.55;
export const PASOS = 16;
export const DIQUE: Suelo[] = [
  { r: [-26.5, 26.3, 36.5, 28.7] },
  { r: [-25.54, 28.6, ESCALERAS[0], 31.18] },
  { r: [ESCALERAS[1], 28.6, 36.5, 31.18] },
  { r: [ESCALERAS[0], 29.92, ALTO[0], 31.18], eje: 'x', y: 0, y2: CORONA },
  { r: [ALTO[0], 29.92, ALTO[1], 31.18], y: CORONA },
  { r: [ALTO[1], 29.92, ESCALERAS[1], 31.18], eje: 'x', y: CORONA, y2: 0 },
];
export const BALIZA = { x: -25.42, z: 27.5 };
export const FAROLAS = [-19.45, -5.7, 9.5, 24.7];

/** La cadena de pantalanes une los dos muelles, más altos que la tarima.
 * La pasarela frente a la playa baja hacia el sur. La del muelle viejo
 * baja hacia el este. El tramo oblicuo va entre dos descansillos. */
export const FLOTANTE = -0.6;
export const ORIENTE = 1.2;
export const CENTRO = -6.86;
export const PONIENTE = -14.1;
export const CODOS = { x: -13.2, z: 12.35, u: -10.5, v: 9.65 };
export const BRAZOS = [
  { x: ORIENTE, z: CODOS.v, fin: 19.43, tope: 2.69 },
  { x: CENTRO, z: CODOS.v, fin: 20.25, tope: 4.42 },
  { x: PONIENTE, z: CODOS.z, fin: 18.42, tope: 1.52 },
];
export const CANTIL = 5.65;
export const BAJADA = 9.18;
export const PUENTE = -14.87;
export const MUELLE = -17;
export const TABLONES: Suelo[] = [
  { r: [-19, 3.4, MUELLE, 17.16] }, // muelle viejo
  { r: [0.1, 3.4, 2.3, CANTIL] }, // pequeño muelle junto a la playa
  { r: [0.62, CANTIL, 1.78, BAJADA], y: 0, y2: FLOTANTE },
  { r: [MUELLE, CODOS.z - 0.53, PUENTE, CODOS.z + 0.53], y: 0, y2: FLOTANTE, eje: 'x' },
  { r: [PUENTE, CODOS.z - 0.56, CODOS.x + 0.24, CODOS.z + 0.56], y: FLOTANTE },
  { r: [CODOS.u - 0.24, BAJADA, 1.79, 10.21], y: FLOTANTE },
];
for (const { x, z, fin, tope } of BRAZOS) {
  tablon(x - 0.53, z, x + 0.53, fin);
  tablon(x - tope / 2 + 0.17, fin - 0.49, x + tope / 2 - 0.17, fin + 0.49);
}
// Escalonar solo el límite de colisión, sin salir de la diagonal de 1,62 m.
for (let i = 0; i < 9; i++) {
  const x = CODOS.x + i * 0.3, z = CODOS.z - i * 0.3;
  tablon(x - 0.24, z - 0.7, x + 0.54, z + 0.4);
}
function tablon(x0: number, z0: number, x1: number, z1: number) {
  TABLONES.push({ r: [x0, z0, x1, z1], y: FLOTANTE });
}

/** El paseo alto enlaza una rampa por poniente y dos escalinatas.
 * La playa sigue un único plano hasta la zona mojada por el vaivén del agua. */
export const MADERA = 4;
export const PIE = 5.8;
export const COTA_ARENA = -0.46;
export const ORILLA = 8.67;
export const INCLINACION = 0.095;
export const LAVAPIES = { x: 9.69, z: 6.24 };
export const DESCARGA = 2.84;
/** El pulsador y el último paso de la visita comparten la misma superficie útil. */
export function sobreRejilla(x: number, z: number) {
  return Math.abs(x - LAVAPIES.x) <= 0.57 && Math.abs(z - LAVAPIES.z) <= 0.44;
}
export const BAJADAS = [
  { x: 4.12, ancho: 1.65, escalones: 0 },
  { x: 7.43, ancho: 1.96, escalones: 5 },
  { x: 11.59, ancho: 1.57, escalones: 4 },
];
export const cotaArena = (z: number) => COTA_ARENA - INCLINACION * (z - PIE);
export const PLAYA: Suelo[] = [
  { r: [3, 3.4, 12.74, MADERA] },
  ...BAJADAS.map(({ x, ancho }): Suelo => ({
    r: [x - ancho / 2, MADERA, x + ancho / 2, PIE], y: 0, y2: COTA_ARENA,
  })),
  { r: [3, PIE, 12.7, ORILLA], y: COTA_ARENA, y2: cotaArena(ORILLA) },
];

/** Mantener el cruce al muelle viejo, el carril junto a las terrazas y
 * todos los portales libres. Las medidas incluyen el espacio de las botas. */
export const BANCOS = [-14.75, -6.73, 5.79];
export const ALUMBRADO = [-29, -20.48, -16.22, -9.1, -3.27, 2.75, 9.18];
export const ARAUCARIAS = [-11.74, -1.32];
export const PALMAS: [number, number, number][] = [[10.8, 1.4, 4]];
export const MESAS = [-28.27, -25.74, -8.28, -5.57];
export const PLAZAS = [-28.17, -25.6, -23.03, -13.49, -10.92, -8.35, -5.78];
export const COCHES = [
  { x: PLAZAS[0], color: '#f0efea', furgo: true },
  { x: PLAZAS[2], color: '#c34a3d', furgo: false },
  { x: PLAZAS[3], color: '#d9dce1', furgo: false },
  { x: PLAZAS[5], color: '#8fa3b6', furgo: false },
];
export const NORAYES = Array.from({ length: 10 }, (_, i) => -21 + i * 6);
type Limite = [number, number, number, number];
export const VALLAS: Limite[] = [
  ...BANCOS.map((x): Limite => [x - 0.99, 2.45, x + 0.99, 3.49]),
  ...ALUMBRADO.map((x): Limite => [x - 0.25, 2.94, x + 0.25, 3.47]),
  ...ARAUCARIAS.map((x): Limite => [x - 0.45, 2.41, x + 0.45, 3.5]),
  ...PALMAS.map(([x, z]): Limite => [x - 0.32, z - 0.31, x + 0.37, z + 0.31]),
  ...MESAS.map((x): Limite => [x - 0.89, -2.55, x + 0.89, -1.47]),
  ...COCHES.map(({ x, furgo }): Limite => {
    const radio = furgo ? 1.32 : 1.13;
    return [x - radio, 0.34, x + radio, 1.58];
  }),
  [4.5, -3.2, 5.58, -2.36], // botellas de buceo
  ...NORAYES.map((x): Limite => [x - 0.27, 26.19, x + 0.27, 26.72]),
  ...ESCALERAS.map((x): Limite => [x - 0.18, 29.33, x + 0.18, 29.79]),
];

/** Hacia poniente, el paseo se ensancha en la plaza del mero Pancho.
 * Una rampa corta da a la vereda que serpentea por encima de la colada.
 * Este trazado de juego enlaza de nuevo con el muelle viejo. */
export const PANCHO = { x: -25.03, z: 5.12 };
export const PERGOLAS = [-27.42, -22.64];
export const BAJIO = { oeste: -28.15, este: -21.43, z: 9.41, y: -0.33, pie: 8.84, inicio: 6.91 };
export const ANCHO_VEREDA = 1.48;
export function bordeVereda(x: number) {
  const u = Math.max(0, Math.min(1, (x - BAJIO.oeste) / (BAJIO.este - BAJIO.oeste)));
  return BAJIO.z + 0.64 * Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI) + 0.176 * Math.sin(u * Math.PI * 4);
}
export const SENDA = { x: -25.85, z: bordeVereda(-25.85) };
export const PLAZA: Suelo[] = [
  { r: [-29.5, 3.4, -20.32, BAJIO.inicio] },
  { r: [BAJIO.oeste - 0.57, BAJIO.inicio, BAJIO.oeste + 0.57, BAJIO.pie], y: 0, y2: BAJIO.y },
  { r: [BAJIO.oeste - 0.57, BAJIO.pie, BAJIO.oeste, BAJIO.z + 0.57], y: BAJIO.y },
  { r: [BAJIO.este, BAJIO.pie, -19, BAJIO.z + 0.57], eje: 'x', y: BAJIO.y, y2: 0 },
];
for (let i = 0; i < 24; i++) {
  const paso = (BAJIO.este - BAJIO.oeste) / 24;
  const x = BAJIO.oeste + i * paso;
  const z = bordeVereda(x + paso / 2);
  PLAZA.push({ r: [x, z - 0.548, x + paso, z + 0.548], y: BAJIO.y });
}
VALLAS.push(
  [PANCHO.x - 0.77, PANCHO.z - 1.041, PANCHO.x + 0.77, PANCHO.z + 1.19],
  ...PERGOLAS.map((x): Limite => [x - 0.456, 3.56, x + 0.456, 6.043]),
  [-29.78, 3.51, -28.48, 5.85], [-21.55, 3.56, -20.08, 5.8],
);
