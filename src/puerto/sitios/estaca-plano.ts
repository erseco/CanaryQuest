import type { Rincon, Suelo } from '../../data/pueblos';
import { ESTACA } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// Norte hacia la estación (−z). Giramos el dique unos grados para
// alinearlo con z. Se acortan el tramo exterior y las curvas de la subida.
export const INICIO = { x: 11.46, z: -16.77 };
export const EMBARQUE = { x: 16.214, z: 12.21 };
export const VALVERDE = { x: -18.85, z: -22.397 };
export const TIMIJIRAQUE = { x: -24.013, z: 27.922 };
export const CALETA = { x: -14.11, z: -22.434 };
export const ALTO = 3.437;
export const FERRY = { x: 13.425, z: 18.35 };
export const POSTE = { x: 5.72, z: -2.841, y: 0.729 };
export const BANCO = { x: -23.18, z: 23.36 };
export const RAMPA = { x: -10.51, z: 1.961 };
export const ROJA = { x: 7.923, z: 5.12 };
export const VERDE = { x: 14.234, z: 7.288 };
export const GRANDE = { x: 20.265, z: 41.46 };
export const BOYA = { x: -8.628, z: 41.097 };
export const COTA_PLAYA = -0.596;

// Eje del paseo entre el muro de la carretera y la baranda sobre el agua.
export function orilla(z: number) {
  if (z < 6) return -17.45 - 0.71 * z;
  const u = Math.min(1, (z - 6) / 6);
  return -21.71 - 2.13 * (2 * u - u * u);
}
function diagonal(): Suelo[] {
  const r: Suelo[] = [];
  for (let i = 0; i < 38; i++) {
    const a = -15 + i * 0.75;
    r.push({ r: [orilla(a + 0.15) - 1.151, a, orilla(a + 0.6) + 1.193, a + 0.75] });
  }
  return r;
}
export const SUELOS: Suelo[] = [
  // Pasajeros, estaciones, tres anchuras del dique.
  { r: [-5.31, -18.741, 17.489, -14.315] },
  { r: [13.94, -14.577, 20.239, 7.782] },
  { r: [13.941, -14.655, 16.372, -5.411] },
  { r: [16.166, 7.606, 20.259, 27.674] },
  { r: [19.324, 27.543, 20.259, 40.392] },
  // Subida por García Escámez. Las dos salidas conservan su propio punto de regreso.
  { r: [-5.61, -20.403, -2.871, -15.812] },
  { r: [-13.773, -20.403, -5.61, -18.164], y: ALTO, y2: 0, eje: 'x' },
  { r: [-19.682, -22.671, -13.773, -16.878], y: ALTO },
  // Pantalán de la estación y muelle en ángulo de los pescadores.
  { r: [1.487, -14.513, 3.229, -10.841], y: 0, y2: -0.294 },
  { r: [1.487, -10.841, 3.229, -10.025], y: -0.294 },
  { r: [-8.017, -16.237, -4.216, -14.274] },
  ...diagonal(),
  { r: [-14.117, -7.732, -7.342, -5.231] },
  { r: [-16.235, -5.378, -10.519, 4.582] },
  { r: [-17.246, -1.815, -14.51, 4.751] },
  { r: [-19.832, 2.483, -14.676, 5.938] },
  { r: [-15.31, 4.338, 7.01, 5.765] },
  { r: [-10.519, -3.201, -7.712, -2.332], y: 0, y2: -0.274, eje: 'x' },
  { r: [-7.712, -3.201, 5.19, -2.332], y: -0.274 },
  // Un único rebaje en la baranda de la playa y dos descansillos.
  { r: [-24.968, 11.917, -22.669, 28.739] },
  { r: [-22.69, 15.094, -21.682, 16.682] },
  { r: [-21.682, 15.094, -18.873, 16.682], y: 0, y2: COTA_PLAYA, eje: 'x' },
  { r: [-18.873, 15.094, -17.451, 16.682], y: COTA_PLAYA },
  { r: [-19.345, 2.014, -16.949, 4.014] },
];
export const VALLAS: Suelo['r'][] = [
  [16.287, -14.68, 20.85, -6.3], // pabellón del café y pasarela
  [13.274, 6.468, 15.174, 7.925],
  [-13.154, -1.528, -10.129, 1.452], // barca sobre caballetes
  [-10.371, -6.398, -6.615, -5.114],
  [-11.289, -9.681, -7.456, -6.589],
  ...[11.662, 19.342, 29.418].map((z): Suelo['r'] => [-23.729, z - 1.243, -22.331, z + 1.243]),
  [-23.729, 22.107, -22.331, 24.61],
  [9.659, -18.942, 11.809, -17.781],
  [15.359, 15.723, 16.665, 18.567],
  [16.353, -15.248, 17.036, -14.634],
  [16.353, -18.695, 17.036, -17.946],
  [-21.234, 6.467, -20.347, 7.357],
  [-3.263, -20.879, -2.323, -20.072],
  [-10.985, 2.973, -10.141, 4.441],
  [-22.846, 13.964, -22.11, 14.555],
  [-4.675, -19.393, -3.974, -18.552],
  ...[-4.453, 5.673, 9.428, 12.79].map((x): Suelo['r'] => [x - 0.343, -14.989, x + 0.343, -14.161]),
  ...[1.216, 3.512].map((x): Suelo['r'] => [x - 0.261, -14.831, x + 0.261, -14.085]),
  [-14.104, -21.042, -13.636, -20.401],
  [-14.104, -18.161, -13.636, -17.496],
  [-5.719, -21.042, -5.294, -20.401],
  [-5.719, -18.161, -5.294, -17.496],
  [-10.966, -3.872, -10.286, -3.221],
  [-10.966, -2.289, -10.286, -1.647],
  [-19.099, 3.012, -18.067, 4.466],
  [-15.019, 3.012, -14.034, 4.466],
  [-4.488, -15.025, -3.742, -14.22],
  [4.51, -15.04, 5.27, -14.223],
  [11.327, -15.025, 11.989, -14.228],
];
export type Motivo = keyof typeof ESTACA;
function parada(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  const { nombre, texto, reverso } = ESTACA[motivo];
  return {
    nombre,
    texto,
    reverso,
    x,
    z,
    vista: 0,
    detalle: { tema: 'estaca', motivo, x: a, y, z: b, segunda: Math.PI },
  };
}
export const PARADAS = [
  parada('dique', 16.743, 16.848, 13.511, 1.189, 18.424),
  parada('muro', 19.526, 10.516, 21.079, 1.566, 10.516),
  parada('luces', 15.668, 6.634, 14.234, 1.842, 7.288),
  parada('terminal', 15.29, -16.335, 18.447, 2.743, -17.665),
  parada('mundi', 17.299, -18.462, 18.126, 1.464, -18.858),
  parada('subida', -16.737, -17.546, -16.911, 4.66, -16.181),
  parada('seco', -11.235, 2.274, -11.672, 0.875, -0.087),
  parada('marina', 4.517, -2.817, 5.72, 0.821, -2.841),
  parada('abrigo', 6.791, 4.962, 7.923, 1.828, 5.12),
  parada('varadero', -17.931, 15.872, -15.972, -0.807, 16.391),
  parada('balsas', -24.331, 23.467, -13.28, -0.664, 23.726),
];
export function siguienteEstaca(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  if (i >= 0) return ESTACA[PARADAS[(i + 1) % PARADAS.length].detalle!.motivo as Motivo];
  if (x > 12.776 && z > 9.2) return ESTACA.dique;
  if (x > 12.776 && z > -6) return ESTACA.luces;
  if (z < -15.9 && x < -9.4) return ESTACA.subida;
  if (z < -10.539) return x < 0.45 ? ESTACA.subida : ESTACA.terminal;
  if (z > 10.232) return z > 20.7 ? ESTACA.balsas : ESTACA.varadero;
  if (x < -10.5) return ESTACA.seco;
  return z > 1 ? ESTACA.abrigo : ESTACA.marina;
}
