import { paradaCercana } from '../alcance';
import type { Rincon, Suelo } from '../../data/pueblos';
import { VEGA as v } from '../../data/dialogos';

export const NIVEL = 1.6,
  ALTO = 2.034;
export const PASO = -48,
  OESTE = -8.97,
  ESTE = -3.09;

/** El tablero salva el arenal de lado a lado. El ramal hacia el sur
 * sigue dando acceso al punto de llegada de las primeras partidas. */
export const VEREDAS: Suelo[] = [
  { r: [OESTE, PASO - 0.902, ESTE, PASO + 0.902], y: NIVEL },
  { r: [-11.98, -49.181, OESTE, -43.703], y: NIVEL },
  { r: [-17.26, -49.181, -11.98, -46.82], y: NIVEL },
  { r: [-17.26, -55.012, -14.587, -49.181], y: ALTO, y2: NIVEL },
  { r: [-20.914, -56.726, -10.152, -55.012], y: ALTO },
  { r: [-20.914, -61.831, -19.103, -56.726], y: ALTO },
];
// Dos entradas, el crucero y las capillas a ambos lados de la cabecera.
// Compartimos los límites con la cantería para poder pisar cada vano.
export const PIES = -1.4,
  CRUCERO = 8.67,
  DIVISION = 13.137,
  TESTERO = 18.94;
export const EJE = -53.7,
  LUZ = 3.7,
  BRAZO = 8.18;
export const CAPILLAS: Suelo[] = [
  { r: [ESTE, EJE - 2.935, -1, -50], y: NIVEL },
  { r: [9, -57, TESTERO - 0.531, -50], y: NIVEL },
  { r: [CRUCERO + 0.587, EJE - BRAZO + 0.568, TESTERO - 0.572, -57], y: NIVEL },
  { r: [CRUCERO + 0.587, -50, TESTERO - 0.572, EJE + BRAZO - 0.568], y: NIVEL },
];
export const ALCORQUES = [
  [0.22, -43.743],
  [6.556, -43.743],
] as const;
export const MUROS: [number, number, number, number][] = [
  [PIES - 0.48, -57, PIES + 0.48, EJE - 0.857],
  [PIES - 0.48, EJE + 0.857, PIES + 0.48, -49.573],
  [PIES, -50.46, 3.238, -49.54],
  [4.762, -50.46, CRUCERO, -49.54],
  [CRUCERO - 0.493, -50, CRUCERO + 0.587, EJE + BRAZO + 0.476],
  [CRUCERO, EJE + BRAZO - 0.572, TESTERO + 0.42, EJE + BRAZO + 0.476],
  ...ALCORQUES.map(([x, z]): [number, number, number, number] => [x - 1.324, z - 1.274, x + 1.324, z + 1.274]),
];
for (const lado of [-1, 1]) {
  const z = EJE + lado * LUZ;
  const muro = (x0: number, x1: number, desde: number, hasta: number) => {
    const a = EJE + lado * desde,
      b = EJE + lado * hasta;
    MUROS.push([x0, Math.min(a, b), x1, Math.max(a, b)]);
  };
  muro(CRUCERO - 0.681, CRUCERO + 0.681, 2.115, LUZ);
  for (const [a, b] of [
    [CRUCERO, 9.743],
    [12.105, 14.598],
    [17.241, TESTERO],
  ])
    MUROS.push([a, z - 0.673, b, z + 0.673]);
  muro(DIVISION - 0.533, DIVISION + 0.514, LUZ, 4.223);
  muro(DIVISION - 0.533, DIVISION + 0.514, 5.322, BRAZO);
  muro(DIVISION - 0.984, DIVISION - 0.523, 5.243, BRAZO);
}
export type Motivo = 'gavia' | 'puente' | 'olivo' | 'ermita' | 'convento' | 'venera' | 'estrias' | 'ventana' | 'vasija';
function parada(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  return { ...v[motivo], x, z, vista: 0, detalle: { tema: 'vega', motivo, x: a, y, z: b, segunda: 1 } };
}
export const VISITAS: Rincon[] = [
  parada('gavia', 10.5, -26, 4.822, 1.127, -25.5),
  parada('puente', -6.134, PASO, -6.034, 1.21, PASO),
  parada('olivo', -15.846, -51.158, -13.21, 3.319, -51.741),
  parada('ermita', -15.88, -55.921, -14.871, 4.138, -57.551),
  parada('convento', 4, -53, CRUCERO, 4.875, EJE),
  parada('venera', 10.967, -60.173, 12.498, 3.587, -60.173),
  parada('estrias', 10.967, -47.227, 12.498, 3.587, -47.227),
  parada('ventana', 1.83, -52.492, 0.876, 5.255, -50),
  parada('vasija', 0.274, -51.891, -0.919, 4.61, -51.653),
];
const pasos = [v.gavia, v.puente, v.olivo, v.ermita, v.convento, v.venera, v.estrias, v.ventana, v.vasija, v.plaza];
export function siguienteVega(x: number, z: number, actual?: string) {
  const i = actual
    ? pasos.findIndex(r => r.nombre === actual)
    : paradaCercana(VISITAS, x, z);
  if (i >= 0) return pasos[(i + 1) % pasos.length];
  if (x <= OESTE) return z < -53 ? v.ermita : v.olivo;
  if (x > CRUCERO && z < -49.5) return v.venera;
  if (x > CRUCERO && z < -46) return v.estrias;
  if (z < -49) return v.convento;
  return z < -25 ? v.puente : v.gavia;
}
