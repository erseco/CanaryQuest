/** La ronda es un sueño de los canes de Santa Ana. Las letras mayúsculas
 * son los dos pedestales de llegada. Los azulejos pequeños también accionan
 * el puente (sol) o los canceles (luna), solo mientras los pisa su perro. */
export const CHAPA = 'chapa-de-los-canes';
export type Can = 0 | 1;
export type Pareja = [number, number];
export type HuellaCanes = { plaza: number; patas: Pareja; turno: Can };
export const ANCHO = 9,
  FILAS = 7;
const N = ANCHO * FILAS;
export const PASOS = [1, -1, ANCHO, -ANCHO] as const;
export const col = (i: number) => i % ANCHO;
export const fila = (i: number) => Math.floor(i / ANCHO);
export const otro = (a: Can): Can => (a === 0 ? 1 : 0);
export const casillaCan = (x: number, z: number) => (x < 0 || z < 0 || x >= ANCHO || z >= FILAS ? -1 : z * ANCHO + x);

function patio(turno: Can, ...filas: string[]) {
  const losa = filas.join('');
  const inicial: Pareja = [losa.indexOf('A'), losa.indexOf('B')];
  const meta: Pareja = [losa.indexOf('S'), losa.indexOf('M')];
  return { losa, turno, inicial, meta };
}

export const PLAZAS = [
  patio(1, '....#....', '.##.#..#.', '.B..|..M.', '....#....', '.A..|..S.', '.#..#.##.', '....#....'),
  patio(0, '....#....', '.M..#.S..', '...#...#.', '~~~~~~~~~', '.##.#....', '.B..#..A.', '....#....'),
  patio(1, '..#..~...', '...|m~.M.', '.#.#.~..#', '.B.|.~.#.', '...#.~..S', '.A.|.~.#.', '...#.~...'),
  patio(0, '.M..~s...', '...###.#.', '#####..m.', '.S..|...#', '#####.#..', '.A..~..#.', '.B..~....'),
];
export type Plaza = (typeof PLAZAS)[number];
export const pisa = (p: Plaza, quien: Can, i: number) => p.losa[i]?.toUpperCase() === (quien === 0 ? 'S' : 'M');
const firme = (p: Plaza, i: number) => i >= 0 && i < N && !'#~|'.includes(p.losa[i]);
const vecina = (i: number, d: number) => (Math.abs(d) === 1 && (col(i) + d < 0 || col(i) + d >= ANCHO) ? -1 : i + d);

/** Ningún perro puede detenerse a mitad de un salto o dentro del hierro.
 * El otro no se mueve hasta aterrizar, por lo que un paso siempre admite
 * el regreso por el mismo camino. */
export function avanzarCan(p: Plaza, quien: Can, desde: number, espera: number, d: number) {
  const b = vecina(desde, d),
    pieza = p.losa[b];
  let hasta = b;
  if (pieza === '|' || pieza === '~') {
    if ((pieza === '|' ? quien === 0 : quien === 1) && !pisa(p, otro(quien), espera)) return -1;
    hasta = vecina(b, d);
  }
  return hasta !== espera && firme(p, hasta) ? hasta : -1;
}

/** Búsqueda sobre un solo perro. Si se toca la reja o la acequia se
 * busca una losa de la otra orilla, nunca una parada sobre el obstáculo. */
export function caminoCan(p: Plaza, quien: Can, desde: number, espera: number, fin: number) {
  if (fin < 0 || fin >= N || fin === espera || fin === desde) return [];
  const padre = new Int16Array(N).fill(-1),
    cola = [desde];
  padre[desde] = desde;
  for (const i of cola)
    for (const d of PASOS) {
      const b = avanzarCan(p, quien, i, espera, d);
      if (b < 0) continue;
      if (b === fin || (Math.abs(b - i) > Math.abs(d) && (b + i) * 0.5 === fin)) {
        const r = [b];
        for (let j = i; j !== desde; j = padre[j]) r.push(j);
        return r.reverse();
      }
      if (padre[b] !== -1) continue;
      padre[b] = i;
      cola.push(b);
    }
  return [];
}

const clave = (a: number, b: number) => a * N + b;
const memoria = new WeakMap<Plaza, Int16Array>();
/** Distancia en pasos desde cada pareja posible hasta los dos pedestales.
 * Solo se calcula al validar una partida o al pedir ayuda. */
export function distanciasCanes(p: Plaza) {
  const previa = memoria.get(p);
  if (previa) return previa;
  const pasos = new Int16Array(N * N).fill(-1);
  const meta = clave(...p.meta),
    cola = [meta];
  pasos[meta] = 0;
  for (const id of cola) {
    const a = Math.floor(id / N),
      b = id % N;
    for (const d of PASOS) {
      const l = avanzarCan(p, 0, a, b, d),
        s = avanzarCan(p, 1, b, a, d);
      if (l >= 0 && pasos[clave(l, b)] === -1) {
        pasos[clave(l, b)] = 1 + pasos[id];
        cola.push(clave(l, b));
      }
      if (s >= 0 && pasos[clave(a, s)] === -1) {
        pasos[clave(a, s)] = 1 + pasos[id];
        cola.push(clave(a, s));
      }
    }
  }
  memoria.set(p, pasos);
  return pasos;
}

export function pistaCanes(p: Plaza, patas: Pareja, turno: Can) {
  const dist = distanciasCanes(p);
  const ruta = (quien: Can) => {
    const pasos: number[] = [];
    const espera = patas[otro(quien)];
    const leer = (i: number) => dist[quien === 0 ? clave(i, espera) : clave(espera, i)];
    let actual = patas[quien];
    while (leer(actual) > 0) {
      const b = PASOS.map(d => avanzarCan(p, quien, actual, espera, d)).find(i => i >= 0 && leer(i) === leer(actual) - 1);
      if (b === undefined) break;
      pasos.push(b);
      actual = b;
    }
    return { quien, pasos };
  };
  const a = ruta(turno),
    b = ruta(otro(turno));
  return a.pasos.length >= b.pasos.length ? a : b;
}

export function inicioCanes(plaza: number): HuellaCanes {
  const p = PLAZAS[plaza];
  return { plaza, patas: [...p.inicial], turno: p.turno };
}

export function recuperarCanes(d: unknown): HuellaCanes | undefined {
  if (!d || typeof d !== 'object') return;
  const { plaza, patas, turno } = d as HuellaCanes;
  if (
    !Number.isInteger(plaza) ||
    !PLAZAS[plaza] ||
    !Array.isArray(patas) ||
    patas.length !== 2 ||
    (turno !== 0 && turno !== 1)
  )
    return;
  const p = PLAZAS[plaza];
  for (const i of patas) if (!Number.isInteger(i) || !firme(p, i)) return;
  if (distanciasCanes(p)[clave(...patas)] <= 0) return;
  return { plaza, patas: [...patas], turno };
}
