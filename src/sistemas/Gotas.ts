export interface PuntoGota {
  x: number;
  z: number;
}
export interface Borde {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export const ANCHO = 11,
  FONDO = 9,
  RADIO = 0.249;
export const ALTO_BARRERA = 0.245;
export const distancia = (a: PuntoGota, b: PuntoGota) => Math.hypot(a.x - b.x, a.z - b.z);
const libre = (mapa: string[], x: number, z: number) => {
  const c = mapa[z]?.[x];
  return !!c && c !== '#' && c !== 'X';
};
type Nervio = [eje: 'x' | 'z', linea: number, inicio: number, fin: number];

/** Las líneas doradas son estrechas y se pueden saltar. Los contornos
 * del limbo y las piedras altas detienen la gota incluso en el aire. */
function tablero(mapa: string[], nervios: Nervio[]) {
  const perlas: PuntoGota[] = [],
    poros: PuntoGota[] = [],
    piedras: PuntoGota[] = [],
    orillas: PuntoGota[] = [];
  let partida!: PuntoGota, meta!: PuntoGota;
  for (let z = -1; z <= FONDO; z++)
    for (let x = -1; x <= ANCHO; x++) {
      const k = mapa[z]?.[x];
      if (k === 'I') partida = { x, z };
      if (k === 'M') meta = { x, z };
      if (k === 'o') perlas.push({ x, z });
      if (k === 'O') poros.push({ x, z });
      if (k === 'X') piedras.push({ x, z });
      if (!libre(mapa, x, z)) orillas.push({ x, z });
    }
  const barreras = nervios.map(([eje, l, a, b]) => {
    const centro = l + 0.5,
      h = 0.072;
    return eje === 'x'
      ? { x0: centro - h, x1: centro + h, z0: a - 0.5, z1: b + 0.5 }
      : { z0: centro - h, z1: centro + h, x0: a - 0.5, x1: b + 0.5 };
  });
  const muros = orillas.map(({ x, z }) => ({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.5, z1: z + 0.5 }));
  const piso = (x: number, z: number) => libre(mapa, Math.round(x), Math.round(z));
  const poro = (p: PuntoGota) => poros.findIndex(v => distancia(p, v) < 0.445);
  return { mapa, partida, meta, perlas, poros, piedras, barreras, muros, piso, poro };
}

// I entrada, M salida, o gotas, O bocas comunicadas de la roca, > corriente.
export const TRAMOS = [
  tablero(
    [
      '###....####',
      '##..o...###',
      '#..XX....##',
      '..o....X..#',
      '.I........M',
      '...X......#',
      '#..X...o.##',
      '##......###',
      '####..#####',
    ],
    [
      ['z', 4, 0, 2],
      ['z', 4, 4, 9],
      ['x', 8, 3, 5],
    ],
  ),
  tablero(
    [
      '####...I###',
      '##....X..o#',
      '#.oXX...X.#',
      '#..X.XX.X.#',
      '##O.......#',
      '###########',
      '#.o..X.O..#',
      '#..X....X.#',
      '###..M..###',
    ],
    [
      ['x', 2, 1, 1],
      ['x', 7, 1, 1],
      ['x', 5, 4, 4],
      ['x', 4, 7, 8],
    ],
  ),
  tablero(
    [
      '###....####',
      '#.o..X..o##',
      '#.XX.X.X..#',
      '#.X..X.XX.#',
      'I..X...X..#',
      '..XX.X....#',
      '#.>>.XX.X.#',
      '#..X.>>>..M',
      '###..o.####',
    ],
    [
      ['x', 3, 0, 1],
      ['z', 3, 9, 9],
      ['x', 6, 7, 7],
      ['x', 9, 7, 7],
    ],
  ),
];
export type Tablero = (typeof TRAMOS)[number];

export function obstaculo(t: Tablero, p: PuntoGota) {
  return t.barreras.find(b => p.x > b.x0 - RADIO && p.x < b.x1 + RADIO && p.z > b.z0 - RADIO && p.z < b.z1 + RADIO);
}
export function cabe(t: Tablero, p: PuntoGota) {
  return (
    t.piso(p.x, p.z) &&
    !t.muros.some(
      b =>
        p.x > b.x0 - RADIO + 1e-8 &&
        p.x < b.x1 + RADIO - 1e-8 &&
        p.z > b.z0 - RADIO + 1e-8 &&
        p.z < b.z1 + RADIO - 1e-8,
    )
  );
}

/** Guía por los centros de las celdas. Se puede saltar sobre una veta,
 * pero el único atajo a través de la piedra une las dos bocas de un poro. */
export function senda(t: Tablero, desde: PuntoGota, tomadas: boolean[]) {
  const salida = { x: Math.round(desde.x), z: Math.round(desde.z) };
  const pendientes = t.perlas.filter((_, i) => !tomadas[i]);
  const destinos = pendientes.length ? pendientes : [t.meta];
  const clave = (p: PuntoGota) => p.z * ANCHO + p.x;
  const de = new Map<number, PuntoGota>();
  const cola = [salida];
  for (let i = 0; i < cola.length; i++) {
    const p = cola[i];
    if (destinos.some(d => clave(d) === clave(p))) {
      const ruta = [p];
      while (ruta[0] !== salida) ruta.unshift(de.get(clave(ruta[0]))!);
      return ruta;
    }
    const { x, z } = p;
    const vecinos = [
      { x: x + 1, z },
      { x: x - 1, z },
      { x, z: z + 1 },
      { x, z: z - 1 },
    ];
    const k = t.poro(p);
    if (k !== -1) vecinos.push(t.poros[1 - k]);
    for (const q of vecinos)
      if (t.piso(q.x, q.z) && clave(q) !== clave(salida) && !de.has(clave(q))) {
        de.set(clave(q), p);
        cola.push(q);
      }
  }
  return [];
}
export function cruce(t: Tablero, a: PuntoGota, b: PuntoGota) {
  if (distancia(a, b) > 1.1) return 'poro';
  const medio = { x: (a.x + b.x) * 0.5, z: (a.z + b.z) * 0.5 };
  return obstaculo(t, medio) ? 'salto' : 'paso';
}
