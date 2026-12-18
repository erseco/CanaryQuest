import type { Suelo } from '../../data/pueblos';
import { SUELOS_MACETA, VALLAS_MACETA } from './maceta-plano';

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
  { r: [-56, -1, 44, 5], y: 0.4 },
  { r: [-62, 2.5, -54, 7.5], y: 0.4 },
  { r: [43.8, -2, 60, 5], y: 0.4 },
  ...MUELLE,
];
export const SUELOS: Suelo[] = [...SUELOS_MACETA, ...PLAZAS];
export const VALLAS: Suelo['r'][] = [
  ...VALLAS_MACETA,
  [24.7, 0, 27.9, 1.4], // marquesina
  [47, 1, 53, 4.5], // ermita de San Juan Bautista
  [77.1, 1.36, 83.44, 9.76], // hotel
  [78.8, 9.6, 81.9, 11.99], // escalera
];
export const LLEGADA = { x: 80.82, z: 18.35 };
