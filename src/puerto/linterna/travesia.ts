import * as T from 'three';
import type { Linterna } from '../../sistemas/Linterna';
import { armarFalua } from '../remar';
import { alturaOla, oleaje } from './oleaje';
import { costaDePrueba } from './orilla';
import { baliza } from './boya';

const { sin, cos, PI } = Math;

export function travesia(mar: T.Group) {
  const { bote, remar } = armarFalua('viajero');
  bote.scale.setScalar(0.362);
  const destino = new T.Mesh(new T.RingGeometry(0.19, 0.263, 24),
    new T.MeshBasicMaterial({ color: '#bffdf1', transparent: true, opacity: 0.81 }));
  destino.rotation.x = -PI / 2;
  mar.add(bote, destino);
  const farol = new T.Mesh(new T.SphereGeometry(0.146, 12, 8), new T.MeshBasicMaterial({ color: '#ffed91' }));
  farol.position.set(1.935, 0.617, 0);
  bote.add(farol);
  const boyas = Array.from({ length: 3 }, () => baliza(mar));
  const pintarCosta = costaDePrueba(mar), agua = oleaje(mar);

  return {
    pintar(j: Linterna, t: number) {
      agua(j, t);
      pintarCosta(j);
      boyas.forEach((b, i) => b.pintar(j, j.cala.boyas[i], t));
      const { x, z, rumbo } = j;
      const ola = (u: number, v: number) =>
        alturaOla(x + u * sin(rumbo) + v * cos(rumbo), z - u * cos(rumbo) + v * sin(rumbo), t);
      const cabeceo = Math.atan2(ola(0.53, 0) - ola(-0.53, 0), 1.06);
      const balanceo = Math.atan2(ola(0, -0.219) - ola(0, 0.219), 0.438);
      bote.position.set(x, 0.146 + ola(0, 0), z);
      bote.rotation.set(balanceo, PI / 2 - rumbo, cabeceo, 'YXZ');
      remar(j.remada * 2 * PI - 0.831);
      destino.visible = !!j.destino;
      if (j.destino) destino.position.set(j.destino.x, 0.084, j.destino.z);
    },
    destruir: () => boyas.forEach(b => b.destruir()),
  };
}
