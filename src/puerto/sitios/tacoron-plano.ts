import type { Rincon, Suelo } from '../../data/pueblos';
import { TACORON } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

// Desde el mirador de la HI-410 el mar queda al sur. Se reúnen las
// curvas de la carretera en una sola vuelta antes del quiosco.
export const INICIO = { x: 10.461, z: -33.976 };
export const SALIDA = { x: 15.529, z: -34.61 };
export const COTA = { mirador: 11.84, curva: 9.18, terraza: 6.36, ramal: 3.32, codo: 2.565, oeste: 0.29, este: 0.108 };

const { mirador, curva, terraza, ramal, codo, oeste, este } = COTA;
export type Bajada = {
  desde: number;
  hasta: number;
  y: number;
  fin: number;
  medio: (f: number) => number;
  ancho: number;
};
const { sin, PI } = Math;
// La colisión y el empedrado siguen el mismo eje. Las rampas
// tienen la misma altura a ambos lados de cada curva.
export const BAJADAS: Bajada[] = [
  {
    desde: -12.867,
    hasta: -4.38,
    y: terraza,
    fin: ramal,
    medio: f => -2.472 + 1.648 * f + 0.536 * sin(f * PI * 2),
    ancho: 2.743,
  },
  {
    desde: 6.44,
    hasta: 14.727,
    y: codo,
    fin: oeste,
    medio: f => -11.97 + 0.476 * sin(f * PI * 2) - 0.15 * sin(f * PI * 4),
    ancho: 2.065,
  },
  {
    desde: 1.518,
    hasta: 14.91,
    y: ramal,
    fin: este,
    medio: f => 7.283 + 2.436 * f + 0.684 * sin(f * PI * 3) - 0.299 * sin(f * PI * 6),
    ancho: 2.112,
  },
];
function curvaSuelo(b: Bajada): Suelo[] {
  const n = Math.ceil((b.hasta - b.desde) / 0.533);
  return Array.from({ length: n }, (_, i) => {
    const f = (i + 0.5) / n;
    const x = b.medio(f),
      w = b.ancho / 2;
    const h = (b.fin - b.y) / n,
      l = (b.hasta - b.desde) / n;
    return { r: [x - w, b.desde + i * l, x + w, b.desde + (i + 1) * l], y: b.y + h * i, y2: b.y + h * (i + 1) };
  });
}
export const SUELOS: Suelo[] = [
  { r: [7.224, -36.79, 16.15, -30.68], y: mirador },
  { r: [6.72, -34.69, 7.387, -30.68], y: mirador },
  { r: [7.24, -30.82, 12.555, -29.977], y: mirador },
  { r: [-2.54, -34.69, 6.72, -30.68], y: curva, y2: mirador, eje: 'x' },
  { r: [-6.708, -34.69, -2.54, -30.68], y: curva },
  { r: [-6.708, -30.68, -2.634, -21.68], y: curva, y2: terraza },
  { r: [-6.708, -21.68, -2.634, -19.313], y: terraza },
  { r: [-3.148, -21.21, 2.38, -19.313], y: terraza },
  { r: [-3.85, -19.58, -1.115, -12.867], y: terraza },
  { r: [-1.6, -18.231, 3.717, -17.874], y: terraza },
  { r: [-0.085, -18.54, 3.717, -13.646], y: terraza },
  { r: [-1.748, -15.153, 0.086, -14.634], y: terraza },
  { r: [-7.914, -4.38, 8.448, -0.494], y: ramal },
  { r: [-1.241, -0.713, 1.241, 5.975], y: ramal },
  { r: [-2.353, 5.34, 2.353, 6.726], y: ramal },
  { r: [-8.67, -1.344, -6.436, 3.83], y: ramal },
  { r: [-8.67, 3.83, -6.436, 6.44], y: ramal },
  { r: [-10.808, 3.83, -8.67, 6.44], y: codo, y2: ramal, eje: 'x' },
  { r: [-13.224, 3.83, -10.808, 6.44], y: codo },
  { r: [6.376, -1.047, 8.448, 1.518], y: ramal },
  ...BAJADAS.flatMap(curvaSuelo),
  { r: [-13.612, 14.727, -10.355, 20.852], y: oeste },
  { r: [-14.158, 15.863, -12.462, 19.927], y: oeste },
  { r: [-10.657, 16.016, -8.902, 20.065], y: oeste },
  { r: [8.306, 14.91, 12.554, 19.715], y: este },
  { r: [6.527, 16.487, 8.721, 19.157], y: este },
  { r: [12.319, 16.344, 13.659, 18.929], y: este },
];

export type Motivo = keyof typeof TACORON;
function punto(motivo: Motivo, x: number, z: number, a: number, y: number, b: number): Rincon {
  const { nombre, texto, reverso } = TACORON[motivo];
  return { nombre, texto, reverso, x, z, vista: 0, detalle: { tema: 'tacoron', motivo, x: a, y, z: b, segunda: PI } };
}
export const PARADAS = [
  punto('mirador', 8.24, -30.218, 6.246, 13.223, -29.51),
  punto('quiosco', -2.482, -17.806, -4.823, 7.877, -16.518),
  punto('dos', 1.494, -14.442, 1.13, 3.489, 1.372),
  punto('sombra', -0.631, 1.661, -3.743, 4.217, 2.453),
  punto('cuerda', -11.934, 5.173, -12.252, 2.814, 3.211),
  punto('calmas', -13.682, 17.392, -14.881, 1.511, 16.045),
  punto('paso', -9.252, 18.93, -7.912, 0.284, 19.047),
  punto('punta', 0.23, 6.147, 0.354, 2.332, 10.05),
  punto('banco', 7.024, 18.068, 2.644, -1.178, 18.597),
  punto('lapillas', 13.325, 17.046, 16.277, 0.885, 19.039),
];
export function siguienteTacoron(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  const j =
    i >= 0
      ? (i + 1) % PARADAS.length
      : z < -30
        ? 0
        : z < -16.3
          ? 1
          : z < -12.8
            ? 2
            : z < -4.38
              ? 3
              : x < -5
                ? z < 13
                  ? 4
                  : z < 18
                    ? 5
                    : 6
                : x > 5
                  ? z > 14.9 && x > 11.5
                    ? 9
                    : 8
                  : z < 3.86
                    ? 3
                    : 7;
  return TACORON[PARADAS[j].detalle!.motivo as Motivo];
}
