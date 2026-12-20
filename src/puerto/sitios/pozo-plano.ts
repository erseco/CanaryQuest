import type { Rincon, Suelo } from '../../data/pueblos';
import { POZO } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// El mar está al norte. Se acortan las dos manzanas de la calle
// y se ensanchan los descansillos del paseo al borde de la lava.
export const INICIO = { x: -11.824, z: 17.915 };
export const SALIDA = { x: -4.33, z: 22.37 };
export const CALLE = 5.91,
  ANDEN = 3.67,
  ESCALON = 2.456,
  BROCAL = 1.896,
  PUNTA = 3.329;

export const SUELOS: Suelo[] = [
  { r: [-13.658, 5.598, 43.76, 10.32], y: CALLE },
  { r: [-2.27, 5.25, 1.63, 5.914], y: CALLE },
  { r: [40.469, 5.25, 43.76, 5.914], y: CALLE },
  { r: [-13.658, 9.9, -10.31, 23.41], y: CALLE },
  { r: [-6.904, 9.9, -3.25, 23.41], y: CALLE },
  { r: [-13.658, 19.71, -3.25, 23.41], y: CALLE },
  { r: [-15.927, 6.1, -13.1, 14.58], y: CALLE },
  { r: [-2.27, -1.11, 1.63, 5.25], y: ANDEN, y2: CALLE },
  // Los callaos rodean el círculo de piedra del mirador.
  { r: [-13.625, -3.26, 1.633, -1.11], y: ANDEN },
  { r: [-1.7, -7.76, 1.655, -2.61], y: ANDEN },
  { r: [1.341, -6.98, 2.4, -4.06], y: ANDEN },
  { r: [-13.625, -7.76, -5.347, -2.61], y: ANDEN },
  { r: [-7.5, -7.76, -0.85, -6.11], y: ANDEN },
  { r: [-13.239, -10.48, -9.812, -7.441], y: ANDEN },
  { r: [-12.777, -10.61, -10.111, -10.056], y: ANDEN },
  // Un rellano asoma por encima del brocal y da paso al recinto hundido.
  { r: [2.4, -6.98, 6.12, -4.06], y: ANDEN, y2: ESCALON, eje: 'x' },
  { r: [6.12, -6.98, 14.441, -4.34], y: ESCALON },
  { r: [7.594, -7.452, 12.744, -6.811], y: ESCALON },
  { r: [12.913, -5.1, 14.53, -1.958], y: ESCALON },
  { r: [7.081, -4.34, 9.531, -3.07], y: ESCALON, y2: BROCAL },
  { r: [7.081, -3.07, 9.531, -0.832], y: BROCAL },
  // Patios, tres bocacalles y la vuelta detrás de las casas de baño.
  { r: [4.126, 9.36, 12.79, 11.878], y: CALLE },
  { r: [15.632, 9.81, 18.212, 22.633], y: CALLE },
  { r: [26.931, 9.84, 29.42, 22.633], y: CALLE },
  { r: [40.469, 9.61, 43.76, 22.633], y: CALLE },
  { r: [16.28, 19.65, 42.85, 22.633], y: CALLE },
  { r: [15.866, 3.966, 24.79, 5.888], y: CALLE },
  { r: [40.469, -2.251, 43.76, 5.25], y: PUNTA, y2: CALLE },
  { r: [39.597, -6.557, 45.263, -2.814], y: PUNTA },
  { r: [40.469, -3.146, 43.76, -2.251], y: PUNTA },
];
export type Motivo = keyof typeof POZO;
function parada(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  const { nombre, texto, reverso } = POZO[motivo];
  return {
    nombre,
    texto,
    reverso,
    x,
    z,
    vista: 0,
    detalle: { tema: 'pozo', motivo, x: a, y, z: b, segunda: Math.PI },
  };
}
export const PARADAS = [
  parada('hotel', -14.117, 10.584, -17.176, 8.936, 8.993),
  parada('callaos', -1.319, -3.843, -3.497, 3.851, -4.681),
  parada('gorames', -11.315, -10.214, -11.341, 4.145, -11.984),
  parada('brocal', 8.924, -1.981, 10.74, 3.146, -2.082),
  parada('abrigo', 13.79, -3.318, 14.742, 3.219, -1.12),
  parada('rosa', 6.874, 10.902, 8.417, 7.248, 12.689),
  parada('horno', 17.372, 4.78, 17.521, 6.782, 2.247),
  parada('pocetas', 21.082, 5.114, 22.345, 6.451, 2.885),
  parada('arco', 25.322, 9.157, 25.351, 7.107, 11.029),
  parada('palos', 42.27, -5.468, 42.705, 4.521, -8.112),
];
export function siguientePozo(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  const a =
    i >= 0
      ? (i + 1) % PARADAS.length
      : (x < -8 && z > 5) || z > 19
        ? 0
        : x > 36
          ? 9
          : x > 24
            ? 8
            : x > 19
              ? 7
              : x > 15
                ? 6
                : z > 5 && x > 3
                  ? 5
                  : z >= -1.11 && x < 3
                    ? 1
                    : x < 2
                      ? 2
                      : x < 12
                        ? 3
                        : 4;
  return POZO[PARADAS[a].detalle!.motivo as Motivo];
}
