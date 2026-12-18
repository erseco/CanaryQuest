import type { Rincon, Suelo } from '../../data/pueblos';
import { GOLFO } from '../../data/dialogos';

/** Perfil del sendero en la maqueta. Los rellanos horizontales acogen los
 * miradores. La Maceta queda a la izquierda y el hotel a la derecha.
 * Las distancias y las alturas están comprimidas a escala de paseo. */
type Estacion = [x: number, centro: number, altura: number];
export const EJE_SENDERO: Estacion[] = [
  [-62, 6.04, 0.4], [-55, 6.04, 0.4],
  [-51, 3.28, 1.13], [-48, 3.78, 1.65],
  [-46, 1.8, 2.01], [-40, 1.8, 2.01],
  [-37, 4.12, 1.67], [-34, 2, 1.48], [-28, 2, 1.48],
  [-24, 4, 1.84], [-18, 4, 1.84],
  [-14, 0.52, 1.42], [-8, 0.52, 1.42],
  [-5, 2.52, 0.95], [-2, 1.65, 0.4], [1, 1.65, 0.4],
  [3, 0.64, 0.89], [9, 0.64, 0.89],
  [12, 3.29, 0.66], [14, 2.12, 0.4], [20, 2.12, 0.4],
];

export function ejeSendero(x: number) {
  const i = EJE_SENDERO.findIndex(p => p[0] >= x);
  const [u, v, h] = EJE_SENDERO[i < 0 ? EJE_SENDERO.length - 1 : Math.max(0, i - 1)];
  if (i <= 0) return { z: v, y: h };
  const [a, b, c] = EJE_SENDERO[i], f = (x - u) / (a - u);
  return { z: v + f * (b - v), y: h + f * (c - h) };
}

type Mirador = keyof typeof GOLFO.miradores;
function plataforma(id: Mirador, x: number, vista: number, sombra = false) {
  const eje = ejeSendero(x);
  const borde = id === 'arco' ? -1.32 : eje.z - 1.73;
  const z = borde - (sombra ? 2.15 : 1.04);
  const parada = { ...GOLFO.miradores[id], x, z, vista };
  const fondo = sombra ? 3.73 : 2.49;
  const paso = sombra ? 1.48 : 2.19;
  const suelo: Suelo = { r: [x - paso, borde - fondo + 0.36, x + paso, borde + 0.71], y: eje.y };
  return { id, x, borde, fondo, y: eje.y, sombra, parada, suelo };
}

export const MIRADORES = [
  plataforma('pozo', -58, -0.5),
  plataforma('gusmines', -43, 0.42),
  plataforma('zamora', -31, -2.72),
  plataforma('columnas', -21, 0.21),
  plataforma('izquierdo', -11, -0.41, true),
  plataforma('puntas', 6, 0.6),
  plataforma('rio', 17, -0.45, true),
  plataforma('arco', 36, 0.09),
];

/** La colisión cabe entera en la cinta oblicua del camino. Se subdivide
 * por cambio lateral, conservando la pendiente exacta en cada subtramo. */
export const SEMIANCHO = 1.73;
export const SUELOS_SENDERO: Suelo[] = MIRADORES.map(m => m.suelo);
for (let i = 1; i < EJE_SENDERO.length; i++) {
  const [x0, z0] = EJE_SENDERO[i - 1], [x1, z1] = EJE_SENDERO[i];
  const n = Math.max(1, Math.ceil(Math.abs(z1 - z0) / 0.54));
  const libre = SEMIANCHO - 0.31;
  for (let j = 0; j < n; j++) {
    const x = x0 + j * (x1 - x0) / n, u = x0 + (j + 1) * (x1 - x0) / n;
    const a = ejeSendero(x), b = ejeSendero(u);
    SUELOS_SENDERO.push({
      r: [x, Math.max(a.z, b.z) - libre, u, Math.min(a.z, b.z) + libre],
      y: a.y, y2: b.y, eje: 'x',
    });
  }
}

export const PARADAS: Rincon[] = [
  ...MIRADORES.map(m => m.parada),
  { ...GOLFO.plaza, x: 30, z: 1 },
  { ...GOLFO.lavaderos, colada: 'jugar' as const, x: -61.28, z: 5.3, vista: -0.428,
    detalle: { tema: 'pilas' as const, x: -62.871, z: 2.913, y: 1.243, segunda: 0.648 } },
  { ...GOLFO.finca, x: -26, z: 3.61, vista: 2.84 },
  { nombre: GOLFO.paseo, x: 0, z: 3, texto: GOLFO.basalto },
].sort((a, b) => a.x - b.x);
