import type { Rincon, Suelo } from '../../data/pueblos';
import { PENA } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// La cumbrera sigue el eje +x hacia el aparcamiento (NNO). El valle
// se abre hacia -z, con Las Puntas a la izquierda y Salmor a la derecha.
export const INICIO = { x: 38.152, z: 15.755 };
export const SALIDA = { x: 41.518, z: 13.41 };
export const ROJO = 3.275,
  BANCO = 2.393,
  CASA = 4.355,
  DRAGO = 3.14,
  CURVA = 1.503,
  TERRAZA = 0.194;

export const SUELOS: Suelo[] = [
  { r: [34.462, 4.212, 43.641, 21.893], y: ROJO },
  { r: [33.347, 14.173, 36.872, 18.888], y: ROJO },
  { r: [27.743, 16.847, 36.71, 20.48], y: ROJO },
  // Ramal de la casa. La curva se abre por el lado de la ladera.
  { r: [20.396, 16.847, 27.743, 20.48], y: CASA, y2: ROJO, eje: 'x' },
  { r: [16.347, 8.74, 20.396, 20.48], y: CASA },
  { r: [10.735, 7.12, 19.918, 11.818], y: CASA },
  { r: [11.893, 1.375, 15.978, 8.71], y: CASA },
  { r: [11.139, -2.482, 16.279, 3.662], y: CASA },
  // Ramal del mar. Dos descansillos y un banco bajo la piedra.
  { r: [34.462, -3.72, 37.895, 4.212], y: BANCO, y2: ROJO },
  { r: [29.184, -6.822, 37.895, -3.72], y: BANCO },
  { r: [29.184, -11.224, 32.273, -5.241], y: BANCO },
  { r: [24.641, -12.591, 32.273, -9.431], y: BANCO },
  { r: [24.641, -10.156, 27.477, -6.381], y: BANCO },
  { r: [16.547, -9.319, 24.641, -6.381], y: CASA, y2: BANCO, eje: 'x' },
  { r: [13.81, -9.319, 16.547, -5.414], y: CASA },
  { r: [13.81, -6.046, 17.294, -1.383], y: CASA },
  // Paso del drago, detrás del tejado. Las dos vueltas de la
  // bajada dejan la terraza a los pies del comedor.
  { r: [-14.632, 6.352, 12.59, 9.513], y: CASA },
  { r: [-14.632, -0.948, -11.585, 6.352], y: DRAGO, y2: CASA },
  { r: [-17.224, -4.319, -11.585, -0.948], y: DRAGO },
  { r: [-23.171, -4.319, -17.224, -1.546], y: CURVA, y2: DRAGO, eje: 'x' },
  { r: [-26.022, -6.922, -23.171, -1.546], y: CURVA },
  { r: [-26.022, -10.849, -22.278, -5.418], y: CURVA },
  { r: [-23.112, -10.849, -20.396, -7.86], y: CURVA },
  { r: [-20.396, -10.849, -15.111, -7.86], y: CURVA, y2: TERRAZA, eje: 'x' },
  { r: [-15.111, -14.833, -12.11, -7.86], y: TERRAZA },
  { r: [-14.795, -18.17, -10.584, -13.159], y: TERRAZA },
  { r: [-10.982, -18.17, -5.848, -16.008], y: TERRAZA },
];
export type Motivo = keyof typeof PENA;
function visita(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  const { nombre, texto, reverso } = PENA[motivo];
  return { x, z, nombre, texto, reverso, vista: 0, detalle: { tema: 'pena', motivo, x: a, y, z: b, segunda: Math.PI } };
}
export const PARADAS = [
  visita('palmas', 35.732, 10.517, 33.231, 3.876, 10.486),
  visita('risco', 26.373, -11.657, 28.32, 2.878, -8.98),
  visita('roques', 14.787, -8.476, 15.085, 5.417, -9.946),
  visita('cubierta', 15.284, -4.516, 10.743, 6.033, -5.738),
  visita('entrada', 13.337, 0.693, 10.296, 5.937, 0),
  visita('drago', -12.781, 6.946, -10.475, 6.818, 4.657),
  visita('revuelta', -24.315, -8.755, -24.691, 2.284, -11.416),
  visita('cristalera', -13.304, -13.802, -9.79, 1.94, -10.931),
  visita('puntas', -7.387, -17.282, -7.228, 1.136, -18.767),
  visita('maceta', -10.748, -17.239, -10.742, 1.55, -18.751),
  visita('tejas', 0.759, 7.919, 0.845, 6.364, 3.366),
];
export function siguientePena(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  const a =
    i >= 0
      ? (i + 1) % PARADAS.length
      : x > 32 && z > 1
        ? 0
        : x >= 24 && z < 1
          ? 1
          : x >= 13 && z <= -6
            ? 2
            : x > 10 && z < -2
              ? 3
              : x > 10
                ? 4
                : z < -15
                  ? 8
                  : x < -20
                    ? 6
                    : z < -6
                      ? 7
                      : x < -14
                        ? 6
                        : 5;
  return PENA[PARADAS[a].detalle!.motivo as Motivo];
}
