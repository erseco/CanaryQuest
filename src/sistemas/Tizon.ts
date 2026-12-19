import type { EstadoMision } from './SaveManager';

export const ID_JULAN = 'petroglifos-julan',
  LAGARTO_JULAN = 'lagarto-gigante',
  DIBUJO = 'fragmento-petroglifo';
export type Clavo = [x: number, z: number];
export type Salto = [desde: number, hasta: number];
export type Grabado = {
  puntos: Clavo[];
  surcos: Salto[];
  luz: number;
};
export type Trazado = { pagina: number; viaje: number[]; luz: number };
export type RumboTizon = 'arriba' | 'abajo' | 'derecha' | 'izquierda';

/** Ejercicios del lagarto de cuerda. Los surcos se cruzan en los pernos.
 * Las coordenadas crecen hacia el visitante y hacia su derecha. */
export const DIBUJOS: Grabado[] = [
  {
    puntos: [
      [-2.044, 1.065],
      [-2.044, -1.065],
      [0.081, -1.065],
      [0.081, 1.065],
      [2.132, 1.065],
    ],
    surcos: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    luz: 1,
  },
  {
    puntos: [
      [-2.341, 0],
      [-0.81, 0],
      [-0.81, -1.431],
      [0.81, -1.431],
      [0.81, 0],
      [0.81, 1.431],
      [-0.81, 1.431],
      [2.341, 0],
    ],
    surcos: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [1, 6],
      [1, 4],
      [4, 7],
    ],
    luz: 0,
  },
  {
    puntos: [
      [-2.313, 0],
      [-2.313, -1.527],
      [-0.771, -1.527],
      [-0.771, 0],
      [-0.771, 1.527],
      [0.771, 1.527],
      [0.771, 0],
      [0.771, -1.527],
      [2.313, -1.527],
      [2.313, 0],
    ],
    surcos: [
      [0, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 9],
      [9, 8],
      [8, 7],
      [7, 6],
      [6, 3],
      [3, 2],
      [2, 1],
      [1, 0],
    ],
    luz: 1,
  },
];

export function mismaLinea([a, b]: Salto, origen: number, fin: number) {
  return (a === origen && b === fin) || (b === origen && a === fin);
}
export function rumbo(m: Grabado, desde: number, hasta: number): RumboTizon {
  const [x, z] = m.puntos[desde],
    [u, v] = m.puntos[hasta];
  return x === u ? (z < v ? 'abajo' : 'arriba') : x < u ? 'derecha' : 'izquierda';
}
/** En la maqueta solo se ilumina por completo un surco si recibe la luz
 * de través. Muescas 0 y 2 al fondo y delante, 1 y 3 en los costados. */
export function iluminado(m: Grabado, [a, b]: Salto, luz: number) {
  return (m.puntos[a][0] === m.puntos[b][0]) === (luz % 2 === 1);
}
export function recorrido(viaje: readonly number[], [a, b]: Salto) {
  return viaje.some((i, j) => j > 0 && mismaLinea([a, b], viaje[j - 1], i));
}
export function opciones(m: Grabado, viaje: number[]) {
  const aqui = viaje[viaje.length - 1],
    lista: number[] = [];
  for (const s of m.surcos) {
    if (!s.includes(aqui) || recorrido(viaje, s)) continue;
    lista.push(s[0] === aqui ? s[1] : s[0]);
  }
  return lista;
}

export function empezarTizon(pagina: number): Trazado {
  return { pagina, viaje: [0], luz: DIBUJOS[pagina].luz };
}
export function completadoTizon(t: Trazado) {
  return t.viaje.length === DIBUJOS[t.pagina].surcos.length + 1;
}

export function metaTizon(t: Trazado, rumboDeseado: RumboTizon) {
  const m = DIBUJOS[t.pagina],
    desde = t.viaje.at(-1)!;
  const linea = m.surcos.find(s => s.includes(desde) && rumbo(m, desde, s[0] === desde ? s[1] : s[0]) === rumboDeseado);
  return linea ? (linea[0] === desde ? linea[1] : linea[0]) : -1;
}
export function intento(t: Trazado, hasta: number) {
  const m = DIBUJOS[t.pagina],
    a = t.viaje.at(-1)!;
  const salto = m.surcos.find(s => mismaLinea(s, a, hasta));
  if (!salto) return 'lejos';
  if (recorrido(t.viaje, salto)) return 'usado';
  return iluminado(m, salto, t.luz) ? 'salta' : 'sombra';
}
export function saltoTizon(t: Trazado, hasta: number): Trazado {
  if (intento(t, hasta) !== 'salta') return t;
  return { ...t, viaje: [...t.viaje, hasta] };
}
export function moverLuz(t: Trazado, sentido: 1 | -1 = 1): Trazado {
  return { ...t, luz: (t.luz + 4 + sentido) % 4 };
}
export function deshacerTizon(t: Trazado): Trazado {
  if (t.viaje.length === 1) return t;
  const viaje = t.viaje.slice(0, -1);
  const paso: Salto = [viaje.at(-1)!, t.viaje.at(-1)!];
  return { ...t, viaje, luz: iluminado(DIBUJOS[t.pagina], paso, t.luz) ? t.luz : moverLuz(t).luz };
}

/** Ninguna pista lleva a un callejón sin salida. Después de cada salto,
 * la paridad de los extremos se conserva. Basta comprobar que los surcos
 * sin usar aún se pueden alcanzar desde la nueva posición. */
function conectado(m: Grabado, viaje: number[]) {
  const pendientes = m.surcos.filter(s => !recorrido(viaje, s));
  const vistos = new Set([viaje.at(-1)!]);
  for (const vertice of vistos) {
    for (const [a, b] of pendientes) {
      if (a === vertice) vistos.add(b);
      if (b === vertice) vistos.add(a);
    }
  }
  return pendientes.every(([a, b]) => vistos.has(a) && vistos.has(b));
}

export function sugerenciaTizon(t: Trazado) {
  const m = DIBUJOS[t.pagina],
    desde = t.viaje.at(-1)!;
  const seguros = opciones(m, t.viaje).filter(i => conectado(m, [...t.viaje, i]));
  const visible = seguros.find(i => iluminado(m, [desde, i], t.luz));
  return visible ?? seguros[0] ?? -1;
}

export function paginaPendiente(estado?: EstadoMision) {
  if (!estado || estado.estado === 'pendiente' || estado.paso < 1) return 0;
  if (estado.estado === 'completada' || estado.paso > 1) return DIBUJOS.length;
  return Number.isInteger(estado.progreso) ? Math.min(DIBUJOS.length - 1, Math.max(0, estado.progreso)) : 0;
}

/** Una visita incompleta nunca entrega una página desde el guardado.
 * Reconstruir el camino paso a paso, sin fiarse del número de marcas. */
export function recuperarTrazado(dato: unknown, estado?: EstadoMision): Trazado | undefined {
  if (!dato || typeof dato !== 'object' || estado?.estado !== 'activa' || estado.paso !== 1) return;
  const { pagina, viaje, luz } = dato as Trazado;
  if (pagina !== paginaPendiente(estado) || !Number.isInteger(luz) || luz < 0 || luz > 3) return;
  const m = DIBUJOS[pagina];
  if (!m || !Array.isArray(viaje) || viaje[0] !== 0 || viaje.length > m.surcos.length) return;
  const lista = [0];
  for (const p of viaje.slice(1)) {
    if (!opciones(m, lista).includes(p)) return;
    lista.push(p);
  }
  return { pagina, viaje: lista, luz };
}

export function origenDibujo(pagina: number) {
  return 'mesa-julan-' + pagina;
}
