import type { Rincon, Suelo } from '../../data/pueblos';
import { TIMIJIRAQUE } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// La HI-30 sale hacia el SO y gira al sur. Al este del túnel la
// carretera antigua llega a las almohadillas por encima del muro.
export const INICIO = { x: -1.676, z: -10.716 };
export const LAS_PLAYAS = { x: -2.057, z: 30.611 };
export const SALIDA = { x: -1.317, z: -16.338 };
export const CALLE = 3.275,
  PLAZA = 3.701,
  MEDIO = 1.445,
  PIE = -0.123;
export const PALMAS = [-7.93, -2.36, 2.214, 6.693];
export const ESTATUA = { x: 1.824, z: -13.503 };
export const LAGARTO = { x: 3.721, y: 2.196, z: 5.186 };
export const MESA = { x: -15.092, z: 8.274 };
export const SOMBRA = 8.706;
export const via = (x: number) => -14.937 - 0.245 * x;
const mezcla = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const rampa = (z: number) => CALLE + (MEDIO - CALLE) * mezcla(z, -9.244, 3.737);
export const segunda = (z: number) => PIE + (MEDIO - PIE) * mezcla(z, -4.213, 6.288);
export const atajo = (x: number) => CALLE + (MEDIO - CALLE) * mezcla(x, 0, 3.271);
export const gradas = (x: number) => MEDIO + (PIE - MEDIO) * mezcla(x, 3.8, 6.71);
export const plaza = (x: number) => CALLE + (PLAZA - CALLE) * mezcla(x, -10.171, -12.128);
export const rompiente = (z: number) => 16.021 + 0.0255 * (z - 5.751) ** 2 + 0.327 * Math.sin(z * 0.551 - 0.83);
export const arena = (x: number, z: number) => PIE - 0.717 * Math.max(0, (x - 7.91) / (rompiente(z) - 7.91));
// También lo usan las botas, la cámara y la intersección del toque.
// Los muros quedan fuera de los rectángulos transitables.
export function cota(x: number, z: number) {
  if (x < 0) return z > 4.8 ? plaza(x) : CALLE;
  if (z < -11.592) return CALLE;
  if (z > 24.347 && x < 6.56) return atajo(x);
  if (z > 21.55 && x < 6.56) return MEDIO;
  if (x < 3.788) return rampa(z);
  if (x > 7.024) return arena(x, z);
  if (z > 12.663 && z < 16.073) return gradas(x);
  if (z > 10.9) return PIE;
  return segunda(z);
}

export const SUELOS: Suelo[] = [
  { r: [-3.147, -12.674, -0.407, 26.497] },
  // La acera deja paso entre el extremo del banco y el bordillo.
  { r: [-3.147, 26.218, -2.423, 28.898] },
  { r: [-3.147, 28.354, -0.776, 31.475] },
  { r: [-2.807, -13.968, -0.391, -12.41] },
  { r: [-2.345, -15.284, -0.338, -13.429] },
  { r: [-1.774, -16.67, -0.463, -14.255] },
  ...Array.from({ length: 34 }, (_, i): Suelo => {
    const a = -1.689 + 0.694 * i;
    return { r: [a, via(a) - 1.213, a + 0.694, via(a + 0.694) + 1.218] };
  }),
  { r: [-1.355, -14.588, 1.138, -11.33] },
  { r: [-1.078, -11.362, 3.317, -9.469] },
  { r: [0.542, -10.23, 3.343, 23.874] },
  { r: [2.712, 6.813, 6.652, 9.85] },
  { r: [4.219, -6.075, 6.688, 7.452] },
  { r: [5.926, -6.091, 9.584, -4.541] },
  { r: [2.921, 13.227, 8.615, 15.419] },
  // La lámina de agua avanza y se retira al lado del viajero.
  ...Array.from({ length: 30 }, (_, i): Suelo => {
    const b = -10.327 + 1.062 * i;
    return { r: [7.497, b, Math.min(17.66, rompiente(b + 0.538) - 1.307), b + 1.062] };
  }),
  { r: [7.43, 19.376, 12.531, 23.01] },
  { r: [2.519, 21.826, 5.773, 23.871] },
  { r: [3.649, 22.857, 5.746, 26.59] },
  { r: [-2.187, 24.731, 4.311, 26.593] },
  { r: [-13.497, 10.951, -2.691, 13.188] },
  { r: [-18.338, 6.263, -12.792, 13.65] },
  { r: [-13.918, 11.288, -12.283, 21.719] },
  { r: [-15.112, 13.399, -12.284, 14.803] },
];
// El paso de cebra es el único cruce de la carretera. Las dos
// palmeras están en arriates pegados al borde de la plaza.
export const VALLAS: Suelo['r'][] = [
  ...PALMAS.map((z): Suelo['r'] => [SOMBRA - 0.348, z - 0.351, SOMBRA + 0.348, z + 0.351]),
  [MESA.x - 2.214, MESA.z - 1.016, MESA.x + 1.51, MESA.z + 1.016],
  [-18.65, 5.981, -17.117, 7.662],
  [-13.851, 5.981, -12.242, 7.681],
  [-18.671, 12.531, -17.198, 13.81],
];
export type Motivo = keyof typeof TIMIJIRAQUE;
function parada(motivo: Motivo, x: number, z: number, u: number, y: number, v: number): Rincon {
  const { nombre, texto, reverso } = TIMIJIRAQUE[motivo];
  return {
    x,
    z,
    nombre,
    texto,
    reverso,
    vista: 0,
    detalle: { tema: 'timijiraque', motivo, x: u, y, z: v, segunda: Math.PI },
  };
}
export const PARADAS = [
  parada('tunel', -2.013, -14.365, -4.083, 5.906, -19.871),
  parada('figura', 0.924, -13.952, ESTATUA.x, 4.59, ESTATUA.z),
  parada('colada', 13.563, via(13.563) + 0.473, 14.218, 4.66, -20.264),
  parada('vencejo', 20.943, via(20.943), 18.947, 7.13, -17.93),
  parada('lagarto', 2.45, 5.212, LAGARTO.x, LAGARTO.y, LAGARTO.z),
  parada('sombra', 9.965, -2.804, SOMBRA, 1.728, PALMAS[1]),
  parada('ola', 14.368, 7.236, 16.449, -0.793, 7.36),
  parada('parque', 9.536, 21.603, 9.278, 1.31, 24.636),
  parada('banco', -1.539, 25.58, -0.163, 3.831, 27.295),
  parada('bahia', -12.912, 17.963, -14.643, 5.188, 18.305),
  parada('pozo', -16.737, 10.644, -18.942, 5.015, 10.871),
  parada('salina', -15.181, 9.951, MESA.x, 4.713, MESA.z),
];
export function siguienteTimijiraque(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  if (i >= 0) return TIMIJIRAQUE[PARADAS[(i + 1) % PARADAS.length].detalle!.motivo as Motivo];
  if (x < -9.748) return z > 13.33 ? TIMIJIRAQUE.bahia : z > 9.684 ? TIMIJIRAQUE.pozo : TIMIJIRAQUE.salina;
  if (z < -11.59)
    return x > 14.68
      ? TIMIJIRAQUE.vencejo
      : x > 2
        ? TIMIJIRAQUE.colada
        : x > -0.751
          ? TIMIJIRAQUE.figura
          : TIMIJIRAQUE.tunel;
  if (x > 7.02) return z > 13.86 ? TIMIJIRAQUE.parque : z > 1.207 ? TIMIJIRAQUE.ola : TIMIJIRAQUE.sombra;
  if (z > 19.476) return TIMIJIRAQUE.banco;
  if (x > 4.15) return TIMIJIRAQUE.sombra;
  if (x > 0) return TIMIJIRAQUE.lagarto;
  return z > 5.13 ? TIMIJIRAQUE.bahia : TIMIJIRAQUE.tunel;
}
