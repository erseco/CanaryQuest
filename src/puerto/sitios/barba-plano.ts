import { paradaCercana } from '../alcance';
import { BARBA, PASEO_BARBA } from '../../data/dialogos';
import type { Rincon, Suelo } from '../../data/pueblos';

/** Costa oriental de La Graciosa. X avanza hacia el NE desde Caleta
 * de Sebo y +Z mira a El Río. Distancias acortadas, sobre todo entre calas. */
export const INICIO = { x: 8.723, z: -1.571 };
export const SALIDA = { x: -106.28, z: -3.69 };
export const POZO = { x: -77.74, z: 0.77 };
export const BOCA = { x: -20.89, z: -8.97 };
export const HORNO = { x: -26.91, z: -8.693 };
export const MAREA_BAJA = -1.52;
export const PLAYA: Suelo = { r: [-6.31, 0, 8.19, 5.09], y2: -5.09 * 0.132 };
export const BARRANCO: Suelo = { r: [-56.37, -1.21, -50.566, 2.77], y2: -3.98 * 0.162 };
export const ESCALAS = [3.538, 9.746];
export const GRADAS: Suelo[] = ESCALAS.map(z => ({
  r: [10.67, z - 0.681, 12.11, z + 0.681],
  eje: 'x',
  y: -0.66,
  y2: 0,
}));

// Abscisa, centro del camino, cota, semiancho. Las dos hileras de piedras
// y el suelo se calculan sobre la misma poligonal.
export const HILERAS = [
  [-126, -3.69, 0, 1.81],
  [-96, -3.69, 0, 1.81],
  [-91, -4.21, 0.38, 1.747],
  [-84, -8.841, 1.17, 1.59],
  [-78.65, -4.63, 0, 1.98],
  [-74.48, -4.63, 0, 1.98],
  [-69, -5.19, 0.581, 1.667],
  [-64, -9.98, 2.067, 1.274],
  [-61.9, -9.98, 2.067, 1.274],
  [-56.91, -4.77, 0, 1.512],
  [-49.82, -4.77, 0, 1.512],
  [-44.636, -7.819, 1.657, 1.146],
  [-39.5, -4.7, 3.54, 1.124],
  [-37.27, -4.7, 3.54, 1.124],
  [-33.418, -8.217, 2.21, 1.198],
  [-29.81, -4.373, 0, 1.527],
  [-16, -3.054, 0, 1.885],
] as const;
export function perfilSenda(x: number) {
  let i = 1;
  while (i < HILERAS.length - 1 && HILERAS[i][0] < x) i++;
  const a = HILERAS[i - 1],
    b = HILERAS[i];
  const f = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
  return { z: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f, ancho: a[3] + (b[3] - a[3]) * f };
}
function franja() {
  const suelos: Suelo[] = [];
  for (let i = 1; i < HILERAS.length; i++) {
    const izq = Math.max(-108.18, HILERAS[i - 1][0]),
      der = HILERAS[i][0];
    const n = Math.max(1, Math.ceil(Math.abs(HILERAS[i][1] - HILERAS[i - 1][1]) / 0.394));
    for (let j = 0; j < n; j++) {
      const x = izq + ((der - izq) * j) / n,
        u = izq + ((der - izq) * (j + 1)) / n;
      const a = perfilSenda(x),
        b = perfilSenda(u);
      suelos.push({
        r: [x, Math.max(a.z - a.ancho, b.z - b.ancho), u, Math.min(a.z + a.ancho, b.z + b.ancho)],
        eje: 'x',
        y: a.y,
        y2: b.y,
      });
    }
  }
  return suelos;
}
export const SENDA = franja();
export const SUELOS: Suelo[] = [
  ...SENDA,
  { r: [-78.65, -5.75, -74.48, -1.719] },
  { r: [-56.37, -5.145, -50.566, -1.21] },
  BARRANCO,
  { r: [-29.33, -6.79, -17.33, -3.05] },
  { r: [-17.97, -23.61, 29.52, 0] },
  PLAYA,
  { r: [12.11, -0.22, 14.403, 13.164] },
  ...GRADAS,
  { r: [13.75, 11.021, 25.46, 13.164] },
  { r: [23.234, -0.172, 25.46, 12.216] },
  { r: [14.17, -0.2, 23.61, 2.188] },
];
// Parcela completa, incluidos el porche y el jardín. La escuela ocupa
// el centro de la segunda hilera. El interior de las calles queda libre.
export const PARCELAS: Suelo['r'][] = [
  [-18.16, -12.068, -11.671, -5.611],
  [-11.395, -12.42, -5.232, -5.177],
  [-1.717, -12.173, 5.061, -5.051],
  [5.387, -12.493, 10.718, -5.721],
  [14.765, -12.338, 21.918, -5.37],
  [22.316, -12.28, 30.36, -5.93],
  [-18.379, -21.456, -11.297, -15.86],
  [-10.637, -21.497, -5.236, -16.31],
  [-1.749, -21.321, 5.209, -15.713],
  [5.68, -21.087, 10.76, -15.855],
  [14.581, -21.123, 21.716, -16.314],
  [22.11, -21.031, 30.79, -15.852],
  [-13.84, -31.276, -6.608, -24.815],
  [-6.089, -30.172, -0.471, -25.03],
  [2.507, -31.175, 9.318, -25.329],
  [11.154, -31.524, 18.066, -24.82],
  [19.468, -30.551, 25.931, -24.655],
];
export const VALLAS: Suelo['r'][] = [
  ...PARCELAS.map(([x, z, a, b]): Suelo['r'] => [x - 0.316, z - 0.321, a + 0.316, b + 0.354]),
  [12.079, 6.212, 12.596, 7.23],
  [12.042, 12.447, 12.846, 13.26],
  [23.91, 12.02, 25.673, 13.64],
  [16.814, 10.631, 18.13, 11.576],
];
export type Motivo = keyof typeof BARBA;
type Parada = Rincon & { atajo: string };
function parada(motivo: Motivo, x: number, z: number, foco: [number, number, number]): Parada {
  return {
    ...BARBA[motivo],
    x,
    z,
    vista: 0,
    atajo: PASEO_BARBA.atajos[motivo],
    detalle: { tema: 'barba', motivo, x: foco[0], y: foco[1], z: foco[2], segunda: Math.PI },
  };
}
export const PARADAS: Parada[] = [
  parada('ladrillos', -99.64, -4.75, [-99.66, 1.355, -7.526]),
  parada('pozo', -77.563, -2.015, [POZO.x, -0.916, POZO.z]),
  parada('conejos', -53.27, 0.407, [-52.65, -0.367, 1.347]),
  parada('calera', HORNO.x, -6.352, [HORNO.x, 1.387, HORNO.z]),
  parada('aljibe', BOCA.x, -6.36, [BOCA.x, 1.102, BOCA.z]),
  parada('jardin', 1.583, -3.813, [1.601, 1.543, -7.08]),
  parada('escuela', 1.738, -14.539, [1.733, 1.875, -16.32]),
  parada('playa', 2.722, 2.42, [2.474, -0.384, 3.532]),
  parada('gradas', 13.047, 3.561, [10.798, -0.648, 3.548]),
  parada('dique', 18.34, 11.924, [18.95, -0.818, 6.6]),
];
/** Desde el camino se empieza por la siguiente cala. Desde Lugares,
 * por la playa. Otra vuelta vuelve a la casa de Los Ladrillos. */
export function siguienteCala(x: number, nombre?: string, z?: number) {
  const i = nombre || z === undefined ? PARADAS.findIndex(r => r.nombre === nombre) : paradaCercana(PARADAS, x, z);
  if (i >= 0) return PARADAS[(i + 1) % PARADAS.length];
  if (x < -17.51) return PARADAS.find(r => r.x >= x - 0.649) ?? PARADAS[4];
  return PARADAS[7];
}
