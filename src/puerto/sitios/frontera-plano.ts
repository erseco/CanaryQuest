import type { Suelo } from '../../data/pueblos';
import { SUELOS as SUELOS_SALMOR, VALLAS as VALLAS_SALMOR } from './salmor-plano';
import { SUELOS_SENDERO } from './sendero-plano';
import { SUELOS_MACETA, VALLAS_MACETA } from './maceta-plano';

export { huecoMaceta } from './maceta-plano';
export { PARADAS } from './sendero-plano';

/** Costa de El Golfo abatida sobre el eje X. Hacia la derecha se llega al
 * nordeste (Las Puntas). El Atlántico está al noroeste, hacia −Z. */
export const MUELLE: Suelo[] = [
  { r: [55, 2, 60, 10.1], y: 0.4 }, // curva tras la ermita
  { r: [58, 6.7, 67, 10.1], y: 0.4 },
  { r: [63.6, 8, 67, 20.7], y: 0.4 },
  { r: [65, 17.4, 76.4, 20.7], y: 0.4 },
  { r: [74.6, 16, 86.4, 21.3], y: 0.4 }, // mirador
  { r: [79.7, 12, 84.4, 16.8], y: 0.4 }, // istmo entre dos ensenadas
  { r: [78.2, 9.7, 84.4, 12.6], y: 0.4 }, // ante la escalera
  { r: [83.5, 0.2, 85.4, 10.7], y: 0.4 }, // paso por estribor
  { r: [77.1, -0.8, 85.4, 1.3], y: 0.4 }, // antiguo embarcadero
];
export const PLAZAS: Suelo[] = [
  { r: [20, -1, 44, 5], y: 0.4 },
  { r: [43.8, -2, 60, 5], y: 0.4 },
  { r: [45.43, 4.94, 55.2, 6.69], y: 0.4 }, // acera junto a la ermita
  { r: [45.27, 6.51, 60, 9.84], y: 0.4 }, // cruce de la calle General
  { r: [45.27, 9.73, 48.21, 12.35], y: 0.4 }, // llegada del paso de peatones
  ...MUELLE,
];
// El pasillo de la escalera se interpola sobre los ocho peldaños. La
// losa del muelle sigue debajo, en la misma cota que la base del primer paso.
export const PORTAL = { x: 80.35, rellano: 10.316, inicio: 11.876, alto: 1.68, pasos: 8 };
const entrada: Suelo[] = [
  { r: [79.7, 9.79, 81, PORTAL.rellano], y: PORTAL.alto },
  { r: [79.7, PORTAL.rellano, 81, PORTAL.inicio], y: PORTAL.alto, y2: 0.4, eje: 'z' },
];
/** Al tocar un escalón se camina hasta él. La placa de historia queda al pie. */
export function escaleraHotel(x: number, z: number) {
  return entrada.some(({ r }) => x >= r[0] && z >= r[1] && x <= r[2] && z <= r[3]);
}

export const SUELOS: Suelo[] = [...entrada, ...SUELOS_MACETA, ...PLAZAS, ...SUELOS_SENDERO, ...SUELOS_SALMOR];
export const VALLAS: Suelo['r'][] = [
  ...VALLAS_MACETA,
  ...VALLAS_SALMOR,
  [24.7, 0, 27.9, 1.4], // marquesina
  [46.9, 0.96, 53.1, 4.79], // ermita de San Juan Bautista
  [49.76, 4.61, 50.92, 5.55], // alcorque
  [53.7, 0.51, 60.05, 4.68], // patios de la calle General
  [77.1, 1.36, 83.44, 9.76], // hotel
  [78.8, 9.6, 79.82, 11.99], // pretiles, remate lateral y faroles
  [80.88, 9.6, 81.9, 11.99],
  [79.81, 9.7, 80.89, 10.096], // doble hoja de la entrada
];
export const SALINERO = { x: 70.717, y: 1.733, z: 15.602, escala: .435, giro: -1.087, paso: 18.614 };
export const LLEGADA = { x: 80.82, z: 18.35 };
export const ACCESO_MACETA = 'la-maceta';

const RAMPA_MACETA = -67.85, EXPLANADA_HOTEL = 74.6;

/** El paseo alto de los charcos termina en la rampa y el mirador del
 * hotel empieza en la explanada. Entre ambos se conserva el último extremo. */
export function entreExtremos(x: number) {
  return x > RAMPA_MACETA && x < EXPLANADA_HOTEL;
}

export function escalaDelPaseo(x: number, anterior?: string) {
  if (x <= RAMPA_MACETA) return ACCESO_MACETA;
  if (x >= EXPLANADA_HOTEL) return undefined;
  return anterior;
}
