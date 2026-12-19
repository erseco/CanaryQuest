import * as T from 'three';
import { falua } from './falua';
import { persona } from './persona';
import { tallerDePiezas } from './piezas';

/** El punto de apoyo del remo es fijo. Cada empuñadura sigue a su mano
 * al doblar los codos, también cuando el bote cabecea o vira. */
export function armarFalua(quien: 'viajero' | 'pescador') {
  const bote = falua(), remero = persona(0.196, 0, false, quien === 'pescador' ? quien : undefined);
  remero.scale.setScalar(0.791);
  remero.rotation.y = -Math.PI / 2;
  remero.position.y = -0.066;
  bote.add(remero);
  const { pieza, reunir, bola } = tallerDePiezas();
  pieza('#c78245', 0.2, 0.236, 0, 0.39, 0.109, 1.703);
  for (const l of [-1, 1])
    pieza('#884129', -0.037, 0.353, l * 0.869, 0.087, 0.216, 0.091);
  reunir(bote);
  const manos = [new T.Vector3(), new T.Vector3()];
  const remos = manos.map(() => {
    const remo = new T.Group();
    pieza('#b47439', 0, 0, 0.929, 0.065, 0.066, 2.149);
    pieza('#e49043', 0, 0, 1.893, 0.276, 0.086, 0.987, bola);
    pieza('#fddfa4', 0, 0, 1.985, 0.174, 0.072, 0.109);
    reunir(remo, false);
    bote.add(remo);
    return remo;
  });
  const eje = new T.Vector3(0, 0, 1), direccion = new T.Vector3();
  return {
    bote, remos,
    remar(fase: number) {
      remero.remar(fase, manos);
      for (const [i, remo] of remos.entries()) {
        remo.position.copy(bote.worldToLocal(manos[i]));
        direccion.set(-0.037, 0.389, i ? 0.869 : -0.869).sub(remo.position);
        remo.quaternion.setFromUnitVectors(eje, direccion.normalize());
      }
    },
  };
}
