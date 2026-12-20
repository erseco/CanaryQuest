export const JARRILLO = 'jarrillo-del-jable';

export interface Surco {
  ronda: number;
  matos: number[];
  celda: number;
}
interface Aguada {
  macetas: number[];
  vientos: number[];
  plantas: number;
  inicio: number;
}

/** Maqueta de cuatro por cuatro. Las bocas del canal se numeran
 * hacia la derecha por filas (0–3) y hacia abajo por columnas (4–7). */
export const AGUADAS: Aguada[] = [
  { macetas: [2, 4, 5, 6, 7, 10, 14], vientos: [1, 6], plantas: 1, inicio: 4 },
  { macetas: [0, 1, 2, 4, 7, 9, 13, 14, 15], vientos: [0, 1, 3, 5, 7], plantas: 3, inicio: 13 },
  { macetas: [1, 2, 4, 5, 6, 8, 9, 12, 13, 14, 15], vientos: [0, 1, 2, 3, 4, 5, 6, 7], plantas: 4, inicio: 12 },
];
export const fila = (i: number) => Math.floor(i / 4);
export const columna = (i: number) => i % 4;
export const frena = (i: number, viento: number) => (viento < 4 ? fila(i) === viento : columna(i) === viento - 4);
export const aCubierto = (vientos: number[], matos: number[]) => vientos.every(v => matos.some(i => frena(i, v)));

export function recuperarSurco(dato: unknown): Surco | undefined {
  if (!dato || typeof dato !== 'object') return;
  const { ronda, matos, celda } = dato as Surco;
  if (!Number.isInteger(ronda) || ronda < 0 || ronda >= AGUADAS.length) return;
  const a = AGUADAS[ronda];
  if (
    !Array.isArray(matos) ||
    matos.length > a.plantas ||
    new Set(matos).size !== matos.length ||
    !matos.every(i => a.macetas.includes(i)) ||
    aCubierto(a.vientos, matos)
  )
    return;
  return { ronda, matos: [...matos], celda: Number.isInteger(celda) && celda >= 0 && celda < 16 ? celda : a.inicio };
}
