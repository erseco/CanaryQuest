import type { Suelo } from '../../data/pueblos';

/** El eje X sigue la carretera hacia Las Puntas. El risco sube hacia -Z.
 * Se acortan el tramo de carretera y el ramal que baja al caserío.
 * La explanada y los patios son rellanos de la misma ladera. */
export const LLEGADA = { x: 1.18, z: 10.83 };
export const SALIDA = { x: 8.19, z: 13.42 };
export const CASA = { x: -22.67, z: 0.151, ancho: 5.144, fondo: 4.054, alto: 2.34 };
export const LAGARTARIO = { x: -9.43, z: -6.414 };
export const BOCA = { x: 10.15, z: -5.42 };

const rellano = (v: number, a: number, b: number) => {
  const f = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return f * f * (3 - 2 * f);
};

export function cotaGuinea(x: number, z: number) {
  return 0.15 + 0.597 * (1 - rellano(z, 3.13, 9.672))
    + 0.964 * (1 - rellano(z, -4.393, 0.371)) * rellano(x, -19.58, -13.173)
    + 0.63 * (1 - rellano(x, -35.461, -27.273)) * (1 - rellano(z, 4.982, 11.481));
}

export const SUELOS: Suelo[] = [
  { r: [-3.24, 7.371, 9.475, 14.234] }, // explanada
  { r: [-3.24, 5.682, 7.29, 9.43] },
  { r: [7.516, 1.329, 10.985, 9.702] },
  { r: [-2.112, -1.571, 1.342, 8.564] },
  { r: [-4.94, -4.56, 1.49, 1.42] }, // cruce de arriba
  { r: [-12.18, -4.867, -3.067, -1.459] }, // mirador del lagartario
  { r: [-1.98, -1.792, 12.675, 1.711] },
  { r: [7.66, -4.986, 12.675, 1.061] }, // guía del tubo volcánico
  { r: [-11.627, 2.433, -0.75, 5.105] }, // bajada al poblado
  { r: [-13.84, 2.433, -10.425, 10.91] },
  { r: [-22.028, 8.418, -10.423, 11.426] },
  { r: [-18.38, 6.477, -15.62, 11.395] },
  { r: [-19.751, 2.81, -12.902, 7.651] },
  { r: [-26.92, 2.491, -17.626, 6.134] }, // frente de la casa de colmo
  { r: [-18.426, -1.358, -15.752, 5.265] }, // aljibe
  { r: [-29.721, 4.213, -24.647, 11.468] },
  { r: [-27.509, 8.607, -20.912, 11.426] },
  { r: [-30.195, -3.682, -27.162, 5.532] }, // lagar
  { r: [-37.952, -3.85, -28.912, -0.735] },
  { r: [-38.898, -3.726, -36.352, 7.612] },
  { r: [-38.631, 5.66, -27.444, 8.432] }, // camino de la puerta baja
  { r: [-32.634, 6.586, -29.42, 14.369] },
  { r: [-32.634, 12.211, -11.632, 14.908] },
  { r: [-14.04, 10.219, -11.632, 13.754] },
];
export const VALLAS: Suelo['r'][] = [
  [1.32, 1.756, 6.88, 6.176], // puesto de recepción
  [5.04, 9.323, 7.303, 11.908], // islote de aloes
  [-26.18, 5.689, -22.947, 7.324],
  [-15.374, 5.861, -13.892, 7.753],
  [-22.314, 6.448, -18.476, 8.144], // pencas junto al cruce
  [-38.94, 1.923, -37.96, 4.283],
];
