import type { Suelo } from '../../data/pueblos';

/** Puestos en los bordes de la Alameda. La calle central une la
 * escalinata con la cuesta tras la basílica y sigue abierta en domingo. */
export const PUESTOS = {
  huerta: { x: 7.79, z: -16.594, este: true, muestra: -1.083 },
  horno: { x: 8.778, z: -28.721, este: false, muestra: 1.078 },
  miel: { x: 13.104, z: -28.721, este: false, muestra: -1.049 },
};
export type Puesto = keyof typeof PUESTOS;
export const MESAS: Puesto[] = ['huerta', 'horno', 'miel'];

export function delante(id: Puesto, u: number, v: number) {
  const { x, z, este } = PUESTOS[id];
  return este ? { x: x + v, z: z - u } : { x: x + u, z: z + v };
}

export const MOSTRADORES = MESAS.map((id): Suelo['r'] => {
  const { x, z } = delante(id, -2.16, -1.082);
  const b = delante(id, 2.16, 1.399);
  return [Math.min(x, b.x), Math.min(z, b.z), Math.max(x, b.x), Math.max(z, b.z)];
});
