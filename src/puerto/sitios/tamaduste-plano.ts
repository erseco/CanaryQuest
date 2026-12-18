import type { Suelo } from '../../data/pueblos';

/** El Río se abre al este. El origen se sitúa en el arranque del trampolín.
 * La tarima bordea la orilla de las casas, a dos alturas del paseo.
 * Las distancias se acortan para recorrer las tres escaleras a pie. */
export type Orilla = [number, number][];
export const RIO = 0.12;
export const SALIDA = { x: -35.46, z: 18.19, y: 2.31, ancho: 5.1 };
export const CALLE = 3.24;
export const ANCHO = 3.64;
export const BORDE = -6.68;
export const TARIMA: Orilla = [
  [-25, 9.46], [-21, 8.44], [-19.5, 7.55], [-14.5, 7.55], [-12.6, 6.57],
  [-8.75, 3.8], [-7.6, 3.2], [1.32, 3.2], [1.94, 2.38], [5.16, 2.38],
  [7.2, 2.44], [8.46, 2.95], [11.3, 4], [14.2, 4.36], [17.12, 3.79],
  [19.1, 3.3], [24.5, 3.3],
];
export const CANTIL: Orilla = [
  [-38, 21.3], [-28, 21.28], [-24.3, 20.48], [-20.97, 21.76], [-17, 24.79],
  [-14, 25.93], [-10, 25.27], [-7.47, 24.35], [-3.34, 24.95], [1.65, 24.12],
  [6.9, 22.06], [10.9, 21.72], [15.25, 19.93], [18.4, 18.17], [25.1, 17.49],
  [30, 16.74], [34.27, 16.2], [37.02, 17.28], [38, 22], [39.6, 27], [42, 34],
];

export function linea(orilla: Orilla, x: number) {
  if (x <= orilla[0][0]) return orilla[0][1];
  for (let i = 1; i < orilla.length; i++) {
    const [b, z] = orilla[i];
    if (x > b) continue;
    const [a, u] = orilla[i - 1];
    return u + (z - u) * (x - a) / (b - a);
  }
  return orilla[orilla.length - 1][1];
}
export const ribera = (x: number) => linea(TARIMA, x);
export const ESCALERAS = [-17, 3.57, 21].map(x => ({
  x, z0: BORDE, z1: ribera(x) - ANCHO + 0.32,
}));
export const PILARES = [-19.28, -11.2, -7.5, 8.1, 11.6, 18.1];
export const PALMAS: [number, number, number][] = [
  [-9.34, -2.05, 7.28], [-6.51, -2.92, 6.63], [-0.73, -3.49, 7.42],
  [-27.88, 8.15, 7.73], [-32.58, -14.04, 8.57],
];

/** Cada rectángulo se inscribe en un tramo recto entre postes. El paseo
 * y la barandilla se dibujan con el mismo borde quebrado. */
function curva(): Suelo[] {
  const suelo: Suelo[] = [];
  for (let i = 1; i < TARIMA.length; i++) {
    const [a] = TARIMA[i - 1], [b] = TARIMA[i];
    const n = Math.max(1, Math.ceil(Math.abs(ribera(b) - ribera(a)) / 0.27));
    for (let k = 0; k < n; k++) {
      const x = a + k * (b - a) / n, u = a + (k + 1) * (b - a) / n;
      const z = ribera(x), v = ribera(u);
      suelo.push({ r: [x, Math.max(z, v) - ANCHO + 0.23, u, Math.min(z, v) - 0.41], y: RIO });
    }
  }
  return suelo;
}

export const SUELOS: Suelo[] = [
  ...ESCALERAS.map(({ x, z0, z1 }): Suelo =>
    ({ r: [x - 1.16, z0, x + 1.16, z1], y: CALLE, y2: RIO })),
  { r: [-25.78, -11.78, 32.32, BORDE], y: CALLE }, // calle Río de Tamaduste
  { r: [7.85, -22.83, 12.21, -11], y: CALLE }, // calle Los Verodes
  { r: [25.11, -7.48, 32.32, -0.02], y: CALLE }, // mirador y quiosco
  { r: [26.65, -21.12, 30.13, -11.27], y: CALLE },
  ...curva(),
  { r: [-1.03, 2.27, 1.03, 7.38], y: RIO }, // trampolín
  { r: [-25.55, 6.66, -22.82, 19.48], y: RIO }, // fondo de la ensenada
  { r: [SALIDA.x + SALIDA.ancho, 16.85, -24, 19.48], y: RIO },
  { r: [SALIDA.x, 16.85, SALIDA.x + SALIDA.ancho, 19.48], eje: 'x', y: SALIDA.y, y2: RIO },
  { r: [-39.61, 16.85, SALIDA.x, 19.48], y: SALIDA.y },
];
export const VALLAS: Suelo['r'][] = [
  [27.16, -5.9, 32.7, -2.53], // terraza del quiosco
  [12.93, -11.92, 19.36, -10.51], // banco y jardineras
  [-6.94, -12.33, -5.536, -11.11], // cesta de la mudada
  [6.25, -14.33, 8.48, -11.41],
  [11.52, -14.33, 13.42, -11.41],
  ...ESCALERAS.flatMap(({ x, z0, z1 }) => [-1, 1].map((signo): Suelo['r'] => {
    const poste = x + signo * 1.373;
    return [poste - 0.178, z0 - 0.189, poste + 0.178, z1 + 0.152];
  })),
  [-22.89, 15, -21.22, 16.34], // escala del fondo
];
