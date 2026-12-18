import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { BRAZOS, FLOTANTE } from './restinga-plano';

/** Chicote firme en tierra, otro en el casco. La posición de cubierta se
 * mide respecto a la quilla después de ajustar cada modelo a su eslora. */
export function cabosDeLaRestinga(t: Taller) {
  const cabos: { barco: T.Group; fijo: T.Vector3; ojo: T.Vector3 }[] = [];
  function cabo(i: number, lado: number, orden: number, x: number, y: number, z: number) {
    const brazo = BRAZOS[i];
    const fijo = new T.Vector3(brazo.x + lado * 0.649, FLOTANTE + 0.117, brazo.z + 1.23 + 2.32 * orden);
    const ojo = new T.Vector3(x, y, z);
    return (barco: T.Group) => cabos.push({ barco, fijo, ojo });
  }
  // El velero frente a la T y la lancha del dique están fuera de estos atraques.
  const amarres: Sitio['amarres'] = [
    [0, 3.76, 13.41, 0, cabo(0, 1, 1, -0.75, 0.79, -0.94)],
    [2, -2.59, 11.96, 0, cabo(0, -1, 0, 0.49, 0.42, -0.74)],
    [1, -10.87, 22.75, 1.56],
    [0, 3.84, 18.1, 0, cabo(0, 1, 3, -0.76, 0.79, -0.96)],
    [2, -4.26, 16.6, Math.PI / 2, cabo(1, 1, 2, 0.45, 0.45, -0.84)],
    [0, -10.63, 13.65, Math.PI / 2, cabo(2, 1, 0, 0.51, 0.82, -1.57)],
    [2, -10.64, 16.26, 0, cabo(2, 1, 1, -0.53, 0.42, -0.76)],
    [0, 8.5, 24.3, Math.PI / 2],
    [0, -2.21, 14.41, Math.PI / 2, cabo(0, -1, 2, -0.39, 0.76, 1.52)],
    [0, -10.65, 18.69, Math.PI / 2, cabo(1, -1, 3, 0.39, 0.8, 1.55)],
    [2, -2.06, 18.86, 0, cabo(0, -1, 3, 0.53, 0.43, -0.74)],
  ];
  const n = 5;
  const tramos = new T.InstancedMesh(new T.CylinderGeometry(0.023, 0.023, 1, 5),
    new T.MeshStandardMaterial({ color: '#f5dc9b', roughness: 1 }), amarres.filter(a => a[4]).length * n);
  tramos.count = 0;
  tramos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  t.escena.add(tramos);
  const a = new T.Vector3(), b = new T.Vector3(), fin = new T.Vector3();
  const eje = new T.Vector3(0, 1, 0), centro = new T.Vector3(), tangente = new T.Vector3();
  const giro = new T.Quaternion(), escala = new T.Vector3(1, 1, 1), matriz = new T.Matrix4();
  let quieto = false;
  function actualizar(reducir: boolean) {
    if (reducir && quieto) return;
    quieto = reducir;
    let k = 0;
    for (const { barco, fijo, ojo } of cabos) {
      fin.copy(ojo).applyQuaternion(barco.quaternion).add(barco.position);
      a.copy(fijo);
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        b.lerpVectors(fijo, fin, u);
        b.y -= 0.48 * u * (1 - u);
        centro.lerpVectors(a, b, 0.5);
        tangente.subVectors(b, a);
        escala.y = tangente.length() + 0.006;
        giro.setFromUnitVectors(eje, tangente.normalize());
        tramos.setMatrixAt(k++, matriz.compose(centro, giro, escala));
        a.copy(b);
      }
    }
    tramos.count = k;
    tramos.instanceMatrix.needsUpdate = true;
    tramos.computeBoundingSphere();
  }
  return { amarres, actualizar };
}
