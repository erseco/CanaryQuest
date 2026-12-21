import type { Rincon, Suelo } from '../../data/pueblos';
import { BONANZA } from '../../data/dialogos';
import { paradaCercana } from '../alcance';

const { cos, sin, min, max } = Math;
const BOCA = -0.244,
  FIN = 1.32,
  RADIO = 11.94,
  RECTA = 19.8;
const VUELTA = RECTA + (FIN - BOCA) * RADIO;
const inicioX = 9.26 - RECTA * cos(BOCA),
  inicioZ = -3.15 + RECTA * sin(BOCA);
export const fin = 53.8;
export function orientacion(s: number) {
  return min(FIN, BOCA + max(s - RECTA, 0) / RADIO);
}
// La HI-2 sale del túnel hacia el NO, dobla en el apartadero
// y baja al SO. La parte de grava se ensancha para el paseo del juego.
export function orilla(s: number, d = 0) {
  const u = orientacion(s),
    recta = min(s - RECTA, 0) + max(0, s - VUELTA);
  const x = inicioX + RADIO * (sin(BOCA) - sin(u)) - recta * cos(u) + d * sin(u);
  const z = inicioZ + RADIO * (cos(BOCA) - cos(u)) + recta * sin(u) + d * cos(u);
  return { x, z };
}
export function ancho(s: number) {
  return (
    1.94 +
    1.204 * Math.exp(-((s - 13) ** 2) / 24) +
    1.751 * Math.exp(-((s - 37.6) ** 2) / 28) +
    1.412 * Math.exp(-((s - 49.281) ** 2) / 16)
  );
}
export function cota(x: number, z: number) {
  const u = min(1, max(0, (-x + z - 9.166) / 34.317));
  return 3.925 - 2.772 * u * u * (3 - 2 * u);
}
export const INICIO = orilla(8.828, 0.04);
export const SALIDA = orilla(1.131, -1.057);
export const SUR = orilla(fin);
export const EJE = { x: 10.941, z: 14.86, angulo: 2.046 };
export const MAR = -0.84;
export function local(x: number, y: number, d: number): [number, number, number] {
  return [
    EJE.x + cos(EJE.angulo) * x + sin(EJE.angulo) * d,
    MAR + y,
    EJE.z - sin(EJE.angulo) * x + cos(EJE.angulo) * d,
  ];
}

export const SUELOS: Suelo[] = [];
for (let i = 0; i <= 98; i++) {
  const s = (i * fin) / 98,
    a = ancho(s);
  for (let j = 0; j < 3; j++) {
    const { x, z } = orilla(s, -0.955 + (j * (a + 0.176)) / 2);
    const f = j === 1 ? 0.93 : 0.538;
    SUELOS.push({ r: [x - f, z - f, x + f, z + f] });
  }
}
export type Motivo = keyof typeof BONANZA;
function parada(motivo: Motivo, s: number, d: number, x: number, y: number, z: number): Rincon {
  const { nombre, texto, reverso } = BONANZA[motivo];
  return {
    nombre,
    texto,
    reverso,
    ...orilla(s, d),
    vista: 0,
    detalle: { tema: 'bonanza', motivo, x, y, z, segunda: Math.PI },
  };
}
function borde(m: Motivo, s: number, d: number, v: number, h: number) {
  const { x, z } = orilla(s, v);
  return parada(m, s, d, x, cota(x, z) + h, z);
}
export const PARADAS = [
  borde('paso', 4.576, -0.592, -2.085, 2.388),
  borde('via', 1.803, 0.934, 2.067, 1.58),
  parada('arco', 12.912, 1.432, ...local(-2.225, 2.745, 0)),
  borde('salado', 19.732, 0.723, 2.485, 0.456),
  borde('callaos', 26.586, 0.723, 6.192, -4.019),
  borde('dique', 32.472, -0.799, -12.874, 9.525),
  parada('charran', 37.643, 1.822, ...local(-3.381, 6.8, 5.234)),
  parada('ventana', 43.479, 1.044, ...local(4.576, 0.992, 0)),
  borde('bahia', 49.2, 1.689, 3.555, 0.763),
];
export function siguienteBonanza(x: number, z: number, actual?: string) {
  const i = actual ? PARADAS.findIndex(r => r.nombre === actual) : paradaCercana(PARADAS, x, z);
  if (i >= 0) return BONANZA[PARADAS[(i + 1) % PARADAS.length].detalle!.motivo as Motivo];
  if (x > -1.9) return BONANZA.paso;
  if (x > -7.8) return BONANZA.arco;
  if (x > -13.74) return BONANZA.salado;
  if (x > -19.236) return BONANZA.callaos;
  return z < -1 ? BONANZA.dique : z < 4.563 ? BONANZA.charran : z < 9.444 ? BONANZA.ventana : BONANZA.bahia;
}
