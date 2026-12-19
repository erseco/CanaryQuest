import * as T from 'three';
import { suelo } from './camino';

/** Una sola malla para los apoyos. El mapa de sombras del paisaje entero
 * no llega a distinguir los dos dedos en una cuesta a contraluz. */
export function sombrasDePaso(grupo: T.Group) {
  const geo = new T.CircleGeometry(0.5, 16);
  geo.rotateX(-Math.PI / 2);
  const color = new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 4), 4);
  for (let i = 0; i < color.count; i++) color.setXYZW(i, 0.021, 0.006, 0.018, i ? 0 : 0.517);
  geo.setAttribute('color', color);
  const material = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  // Ocho pies, dos cuerpos y el viajero.
  const penumbra = new T.InstancedMesh(geo, material, 11);
  penumbra.instanceMatrix.setUsage(T.DynamicDrawUsage);
  penumbra.frustumCulled = false;
  grupo.add(penumbra);
  const arriba = new T.Vector3(0, 1, 0), normal = new T.Vector3(), disco = new T.Object3D();
  const giro = new T.Quaternion();
  let i = 0;
  return (x: number, z: number, angulo: number, largo: number, ancho: number) => {
    const delta = Math.min(0.344, 0.255 * largo);
    normal.set(suelo(x - delta, z) - suelo(x + delta, z), delta * 2,
      suelo(x, z - delta) - suelo(x, z + delta)).normalize();
    disco.position.set(x, suelo(x, z) + 0.016, z);
    disco.scale.set(largo, 1, ancho);
    disco.quaternion.setFromUnitVectors(arriba, normal).multiply(giro.setFromAxisAngle(arriba, angulo));
    disco.updateMatrix();
    penumbra.setMatrixAt(i++, disco.matrix);
    if (i === penumbra.count) {
      penumbra.instanceMatrix.needsUpdate = true;
      i = 0;
    }
  };
}
