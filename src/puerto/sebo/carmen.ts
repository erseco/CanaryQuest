import type * as T from 'three';
import { nave } from './carmen-obra';
import { tallerIglesia } from '../taller-iglesia';
import { velas } from './carmen-luz';
import { retablo } from './carmen-retablo';
import { mirarCarmen } from './carmen-camara';

export function montarCarmen(sala: T.Group) {
  const o = tallerIglesia();
  nave(o, sala);
  const { blancos, mechas } = retablo(o, sala);
  const { cambiar, luz, encender } = velas(sala, mechas);
  o.cerrar();
  function elegir(rayo: T.Raycaster) {
    const toque = rayo.intersectObjects(blancos, true)[0];
    return toque ? blancos.findIndex(b => b === toque.object.parent) : -1;
  }
  return { mirar: mirarCarmen, elegir, cambiar, luz, encender };
}
