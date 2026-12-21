import * as T from 'three';
import type { Rincon } from '../data/pueblos';

export type Observacion = NonNullable<Rincon['detalle']>['vuelo'];
export function parte(padre: T.Group, x: number, y: number, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
}
export function relojAnimal(muestras: number[]) {
  let t = 0;
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    if (reducir) return muestras[mirar?.pose ?? 0];
    if (!mirar?.pausa) t += dt * (mirar?.lento ? 0.226 : 1);
    return t;
  };
}
