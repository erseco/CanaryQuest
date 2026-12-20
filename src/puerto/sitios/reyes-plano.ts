import type { Rincon, Suelo } from '../../data/pueblos';
import { REYES } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// La nave marca el eje de la maqueta. Su puerta (+z) se abre al
// suroeste. El empedrado de la izquierda lleva por fuera de la tapia.
export const INICIO = { x: -0.782, z: 6.753 };
export const SABINAR = { x: 0.19, z: -41.372 };
export const FARO = { x: -29.27, z: 10.616 };
export const PATIO = 2.26,
  PIE = 0.629,
  CUEVA = 3.575,
  LOMA = 4.951,
  ALTO = 6.125;
export const EJE = 0.19,
  CANCELA = -33.401,
  ARCO = 9.531;
export const SUELOS: Suelo[] = [
  // La calzada queda libre a los dos lados de la entrada de madera.
  { r: [-8.51, 1.357, 8.259, 5.921], y: PATIO },
  { r: [-2.871, 5.53, 2.871, 6.077], y: PATIO },
  { r: [-1.292, 5.557, 1.292, 12.518], y: PATIO },
  { r: [-8.51, -17.628, -4.291, 2.613], y: PATIO },
  { r: [5.143, -17.628, 8.259, 2.613], y: PATIO },
  { r: [-8.51, -20.768, 8.259, -17.471], y: PATIO },
  { r: [-16.98, 11.616, 3.575, 14.315], y: PATIO },
  { r: [-1.329, 14.315, 1.329, 24.21], y: PATIO, y2: PIE },
  { r: [-4.9, 24.21, 4.522, 27.485], y: PIE },
  { r: [-16.98, 3.731, -14.458, 11.616], y: CUEVA, y2: PATIO },
  { r: [-16.98, -0.473, -14.458, 3.731], y: CUEVA },
  { r: [-24.76, -0.473, -16.22, 2.18], y: CUEVA },
  { r: [-28.934, -1.569, -23.84, 3.14], y: CUEVA },
  { r: [-27.291, 2.81, -24.536, 9.738], y: CUEVA },
  { r: [-30.377, 8.316, -24.536, 11.694], y: CUEVA },
  { r: [-16.98, -15.27, -14.458, -0.473], y: LOMA, y2: CUEVA },
  { r: [-16.98, -27.65, -14.458, -15.27], y: LOMA },
  { r: [-15.612, -27.65, 1.142, -24.59], y: LOMA },
  { r: [-2.65, -30.4, 3.251, -24.59], y: LOMA },
  { r: [-1.189, -37.1, 1.569, -30.4], y: ALTO, y2: LOMA },
  { r: [-1.631, -42.341, 2.01, -37.1], y: ALTO },
];
export type Motivo = keyof typeof REYES;
function visita(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  const { nombre, texto, reverso } = REYES[motivo];
  return { x, z, nombre, texto, reverso, vista: 0, detalle: { tema: 'reyes', motivo, x: a, y, z: b, segunda: Math.PI } };
}
export const PARADAS = [
  visita('fachada', -2.571, 3.738, 0.209, 5.842, -0.17),
  visita('bronces', 3.845, 2.648, 3.467, 8.473, -1.25),
  visita('alero', 6.572, -11.392, 3.498, 6.142, -10.567),
  visita('bejeques', -2.425, 5.917, -2.671, 3.21, 7.38),
  visita('arco', 0.117, 13.054, 0, 4.094, ARCO),
  visita('caracol', -26.26, 0.883, -26.383, 4.937, -2.516),
  visita('piedra', -1.677, -28.636, -3.527, 5.494, -29.205),
  visita('cancela', EJE, -36.835, EJE, 6.207, CANCELA),
];
// El tabobo tiene sus propias pausas y se puede visitar desde las
// campanas o las rosetas sin interrumpir la vuelta de ocho paradas.
export const RINCONES = [...PARADAS, visita('tabobo', -4.374, 4.296, -3.608, 2.641, 7.084)];
export function siguienteReyes(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  const paso =
    i >= 0
      ? (i + 1) % PARADAS.length
      : x < -21
        ? 5
        : z < -22
          ? 6
          : x < -12
            ? z > 2
              ? 5
              : 6
            : z >= 10
              ? 4
              : x > 4 && z < 1
                ? 2
                : 0;
  return REYES[PARADAS[paso].detalle!.motivo as Motivo];
}
