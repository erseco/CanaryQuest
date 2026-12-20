import * as T from 'three';
import type { Pueblo } from '../../data/pueblos';
import { GuiaDePapel } from '../../sistemas/GuiaDePapel';
import { alturaPaseo, transitable, type PuntoPuerto } from '../paseo';
import { cuenta } from '../teide/disco/chispas';
import { pardelaDePapel } from './papel';

/** Pasa del broche en el cuero al aire sobre la ruta. Sigue siendo hija
 * de la mochila para ocultarse y liberarse con la figura del caminante. */
export function orientarPardela(viajero: T.Group & { mochila: T.Group }, pueblo: Pueblo, camara: T.PerspectiveCamera) {
  const { raiz, batir } = pardelaDePapel();
  const guia = new GuiaDePapel((x, z) => transitable(x, z, pueblo));
  const { mochila } = viajero;
  const posada = new T.Vector3(0, 0.039, -0.253);
  const prendida = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
  const objetivo = new T.Vector3(),
    giro = new T.Quaternion(),
    mundo = new T.Quaternion(),
    ejes = new T.Euler();
  raiz.name = 'pardela-de-papel';
  raiz.visible = false;
  mochila.add(raiz);
  const reflejos = cuenta(6, '#ffe887');
  raiz.add(reflejos.g);
  function plegar() {
    guia.plegar();
    raiz.position.copy(posada);
    raiz.quaternion.copy(prendida);
    raiz.scale.setScalar(0.441);
    batir(0.374);
    reflejos.g.visible = false;
  }
  plegar();
  function actualizar(dt: number, paso: number, ruta: readonly PuntoPuerto[], mostrar: boolean, quieta: boolean) {
    const cambio = raiz.visible !== mostrar;
    raiz.visible = mostrar;
    if (!mostrar || quieta) {
      const antes = guia.salida;
      if (antes) plegar();
      return cambio || !!antes;
    }
    const pos = viajero.position,
      frente = viajero.rotation.y;
    const vuelo = guia.salida;
    const campo = camara.position.distanceTo(pos) / camara.projectionMatrix.elements[0];
    guia.actualizar(dt, pos, frente, paso, ruta, campo);
    if (!guia.salida) {
      if (vuelo) plegar();
      return cambio || !!vuelo;
    }
    const { avance: u, elevacion: h, fase: t, x, z, rumbo, alabeo } = guia;
    const px = pos.x + x * u,
      pz = pos.z + z * u;
    const y = alturaPaseo(px, pz, pueblo);
    const v = T.MathUtils.smoothstep(Math.hypot(x, z) * u, 0.62, 1.84);
    // Primero gana altura detrás de la gorra. Solo después adelanta al viajero.
    const cielo = pos.y + 2.357 + Math.sin(5.347 * t) * 0.119;
    const cota = Math.max(y + 1.482, pos.y + 1.328) + Math.sin(4.29 * t) * 0.173;
    const atras = (0.813 + 0.727 * (1 - h)) * (1 - u);
    objetivo.set(px - atras * Math.sin(frente), cielo + v * (cota - cielo), pz - atras * Math.cos(frente));
    mochila.worldToLocal(objetivo);
    raiz.position.lerpVectors(posada, objetivo, h);
    mochila.getWorldQuaternion(mundo).invert();
    const cabeceo = -0.114 * Math.cos(4.29 * t) - 0.363 * (1 - u);
    giro.setFromEuler(ejes.set(cabeceo, rumbo, alabeo, 'YXZ')).premultiply(mundo);
    raiz.quaternion.slerpQuaternions(prendida, giro, h);
    raiz.scale.setScalar(0.441 + 1.122 * h * h);
    batir(0.374 + (guia.ala - 0.374) * h);
    // Dos estelas cortas de luz en el pliegue dorado de las alas.
    reflejos.g.visible = u > 0.11;
    if (reflejos.g.visible) {
      for (let i = 0; i < 6; i++) {
        const f = (t * 1.847 + i / 6) % 1;
        const lado = i % 2 ? 1 : -1;
        const arco = Math.sin(f * Math.PI);
        reflejos.poner(
          lado * (0.351 - 0.236 * f + 0.052 * Math.sin(3 * t + i)),
          0.073 + arco * 0.084 - f * 0.19,
          -0.029 - f * 0.872,
          (0.018 + 0.028 * arco) * arco * u,
        );
      }
      reflejos.presentar();
    }
    return cambio;
  }
  return { raiz, actualizar };
}
