import * as T from 'three';
import { tallerIglesia } from '../taller-iglesia';
import { armadura } from './armadura';
import { retablo } from './retablo';
import { altar, tarde } from './ventana';
import { camaraNave } from './nave-camara';
import { PIEZAS_REYES } from './nave-plano';

export function montarReyes(sala: T.Group) {
  const o = tallerIglesia();
  const blancos = PIEZAS_REYES.map(() => new T.Group());
  const [bancos, pilares, ventana, alas, atico, centro] = blancos;
  sala.add(...blancos);
  const { arco, cubierta } = armadura(o, sala, bancos, pilares, ventana);
  retablo(o, alas, atico, centro);
  const mechas = altar(o, ventana);
  const luz = tarde(sala, ventana, mechas);
  o.cerrar();
  const { mirar: ver, marco } = camaraNave();
  // Quitar la cubierta en la vista de paseo. Al pasar por debajo del arco
  // desvanecer solo el paño alto, conservando ambas columnas de piedra.
  const m = arco.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const paño = (m.material = m.material.clone());
  function mirar(...args: Parameters<typeof ver>) {
    const [, pos, , , i] = args;
    cubierta.visible = i >= 0;
    const opacidad = i < 0 ? T.MathUtils.smoothstep(pos.z, -10.28, -8.417) : i < 2 ? 1 : 0;
    arco.visible = opacidad > 0.001;
    paño.opacity = opacidad;
    paño.transparent = opacidad < 1;
    paño.depthWrite = opacidad === 1;
    ver(...args);
  }
  function elegir(rayo: T.Raycaster) {
    const objetos = arco.visible && paño.opacity > 0.3 ? [...blancos, arco] : blancos;
    const tocado = rayo.intersectObjects(objetos, true)[0]?.object.parent;
    return tocado === arco ? 1 : blancos.findIndex(g => g === tocado);
  }
  return { mirar, elegir, marco, ...luz };
}
