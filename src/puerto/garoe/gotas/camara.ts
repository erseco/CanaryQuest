import * as T from 'three';
import type { GotaDeNiebla } from '../../../sistemas/GotaDeNiebla';
import { ANCHO, FONDO } from '../../../sistemas/Gotas';
export type Marco = { x: number; y: number; w: number; h: number };
const { sin, cos, min, max } = Math;
/** El canto de roca y el salto más alto también caben entre los mandos.
 * Se apunta al plano inclinado debajo de la gota, aun cuando esté en el aire. */
export function lupa(mundo: T.Group) {
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
  const rayo = new T.Raycaster(),
    punto = new T.Vector3(),
    toque = new T.Vector2(),
    plano = new T.Plane();
  let ancho = 1,
    alto = 1;
  const x = (ANCHO - 1) * 0.5,
    z = (FONDO - 1) * 0.5;
  function mirar(etapa: number, w: number, h: number, m: Marco) {
    ancho = w;
    alto = h;
    const apaisado = T.MathUtils.smoothstep(m.w / max(1, m.h), 1.35, 2.978);
    const elevacion = 1.061 - 0.265 * apaisado;
    const giro = etapa === 1 ? 0.069 : 0.035;
    mundo.rotation.set(giro, 0, etapa === 1 ? -0.012 : -0.043);
    mundo.position.set(-x - (etapa === 2 ? 0.71 : 0), 0, -z).applyQuaternion(mundo.quaternion);
    mundo.updateMatrixWorld(true);
    plano.normal.set(0, 1, 0).applyQuaternion(mundo.quaternion);
    plano.constant = 0;
    const altura = 9.249 * sin(elevacion + giro) + 2.427 * cos(elevacion) + 0.471;
    const escala = max(1, min(m.w / (etapa === 2 ? 13.081 : 11.612), m.h / altura));
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(0, 32 * sin(elevacion) + 0.134, 32 * cos(elevacion));
    camara.lookAt(0, 0.134, 0);
    camara.updateMatrixWorld(true);
  }
  function leer(px: number, py: number, j?: GotaDeNiebla) {
    toque.set((2 * px) / ancho - 1, 1 - (2 * py) / alto);
    rayo.setFromCamera(toque, camara);
    // Un dedo suele caer sobre el destello, a media altura de la perla.
    if (j) {
      for (const [i, p] of j.mapa.perlas.entries()) {
        if (j.tomas[i]) continue;
        punto.set(p.x, 0.368, p.z).applyMatrix4(mundo.matrixWorld);
        if (rayo.ray.distanceToPoint(punto) < 0.428) return { ...p };
      }
      for (const p of [j.mapa.meta, ...j.mapa.poros]) {
        punto.set(p.x, 0.103, p.z).applyMatrix4(mundo.matrixWorld);
        if (rayo.ray.distanceToPoint(punto) < 0.481) return { ...p };
      }
    }
    rayo.ray.intersectPlane(plano, punto);
    mundo.worldToLocal(punto);
    return { x: punto.x, z: punto.z };
  }
  return { camara, leer, mirar };
}
