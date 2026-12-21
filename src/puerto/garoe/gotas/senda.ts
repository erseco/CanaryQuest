import * as T from 'three';
import type { GotaDeNiebla } from '../../../sistemas/GotaDeNiebla';
const { sin, PI } = Math;
/** Una fila de luces hasta el próximo giro. Un doble aro señala la
 * salida del poro y el puntero deja una sola marca hueca al jugar libre. */
export function guiar(g: T.Group) {
  const material = new T.MeshBasicMaterial({ color: '#fffce0' });
  const luces = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), material, 48);
  luces.frustumCulled = false;
  g.add(luces);
  const aro = new T.Mesh(
    new T.RingGeometry(0.241, 0.309, 18),
    new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }),
  );
  aro.rotation.x = -PI / 2;
  g.add(aro);
  const punto = new T.Object3D();
  return (j: GotaDeNiebla, t: number) => {
    luces.count = 0;
    aro.visible = false;
    if (!j.enMarcha) return;
    const poro = j.accionGuia === 'poro';
    const meta = j.guia ? j.pasos[j.pasoSugerido] : j.destino;
    if (!meta || !j.mapa.piso(meta.x, meta.z)) return;
    aro.visible = true;
    aro.position.set(meta.x, 0.152, meta.z);
    const escala = j.guia ? (poro ? 1.932 : 1.168) : 0.721;
    aro.scale.setScalar(escala + 0.061 * sin(t * 4.631));
    if (!j.guia || poro) return;
    const salto = j.accionGuia === 'salto';
    material.color.set(salto ? '#fef4bd' : '#cefff6');
    const n = j.pasoSugerido * 4;
    for (let i = 1; i < n; i++) {
      const u = i / n;
      punto.position.set(
        j.x + u * (meta.x - j.x),
        0.193 + (salto ? 0.556 * sin(u * PI) : 0),
        j.z + u * (meta.z - j.z),
      );
      punto.scale.setScalar(0.129 + 0.037 * sin(i - 5.264 * t));
      punto.updateMatrix();
      luces.setMatrixAt(luces.count++, punto.matrix);
    }
    luces.instanceMatrix.needsUpdate = true;
  };
}
