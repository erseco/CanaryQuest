import * as T from 'three';
import type { sombrasDePaso } from './sombras';
import { pisada, type PistaDePaso, type porte } from './paso';

/** Apoyo en coordenadas del suelo y dos tramos de longitud constante.
 * El carpo se pliega hacia delante y el corvejón hacia atrás. La parte
 * alta se desplaza con la escápula para alcanzar la huella al girar. */
export function patas(grupo: T.Group, capa: string, claro: string, pista?: PistaDePaso) {
  const pelo = new T.MeshStandardMaterial({ roughness: 0.94 });
  const miembros = new T.InstancedMesh(new T.SphereGeometry(0.5, 10, 7), pelo, 44);
  const canas = new T.InstancedMesh(new T.CylinderGeometry(0.52, 0.387, 1, 10), pelo, 8);
  for (const m of [miembros, canas]) {
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    grupo.add(m);
  }
  const bloque = new T.Object3D(), color = new T.Color(), eje = new T.Vector3(0, 1, 0);
  const orientacion = new T.Vector3(), curva = new T.Vector3();
  const cadera = new T.Vector3(), base = new T.Vector3(), junta = new T.Vector3(), tobillo = new T.Vector3();
  const planta = new T.Vector3(), talon = new T.Object3D();
  let i = 0, k = 0, pintar = true;
  function poner(m: T.InstancedMesh, n: number, tono: string) {
    bloque.updateMatrix();
    m.setMatrixAt(n, bloque.matrix);
    if (pintar) m.setColorAt(n, color.set(tono));
  }
  function tramo(a: T.Vector3, b: T.Vector3, ancho: number, fondo: number, tono: string, fino = false) {
    bloque.position.lerpVectors(a, b, 0.5);
    orientacion.subVectors(a, b);
    bloque.scale.set(ancho, orientacion.length() * (fino ? 1 : 1.529), fondo);
    bloque.quaternion.setFromUnitVectors(eje, orientacion.normalize());
    if (fino) poner(canas, k++, tono);
    else poner(miembros, i++, tono);
  }
  function bola(p: T.Vector3, tam: number, c: string) {
    bloque.position.copy(p);
    bloque.scale.setScalar(tam);
    bloque.quaternion.identity();
    poner(miembros, i++, c);
  }
  function dedo(x: number, y: number, z: number, u: number, v: number, w: number, c: string) {
    bloque.position.set(x, y, z).applyMatrix4(talon.matrix);
    bloque.quaternion.copy(talon.quaternion);
    bloque.scale.set(u, v, w);
    poner(miembros, i++, c);
  }

  return (pose: ReturnType<typeof porte>, torso: T.Group, d: number, fase: number, sombra?: ReturnType<typeof sombrasDePaso>) => {
    i = k = 0;
    torso.updateMatrix();
    for (const lado of [-1, 1]) for (const delante of [true, false]) {
      const paso = pisada(d, fase, lado, delante, pista);
      const tam = 1 - 4.5 * paso.vuelo;
      sombra?.(paso.x, paso.z, -Math.atan2(paso.dz, paso.dx), 0.531 * tam, 0.411 * tam);
      const dx = paso.x - pose.x, dz = paso.z - pose.z;
      planta.set(dx * pose.dx + dz * pose.dz, paso.y - pose.y, dz * pose.dx - dx * pose.dz);
      talon.position.copy(planta);
      talon.rotation.set(0, Math.atan2(pose.dz * paso.dx - pose.dx * paso.dz,
        pose.dx * paso.dx + pose.dz * paso.dz), paso.inclina, 'YXZ');
      talon.updateMatrix();
      tobillo.set(-0.032, 0.151, 0).applyMatrix4(talon.matrix);
      const signo = delante ? 1 : -1;
      cadera.set(signo * 0.539, 0.028, lado * 0.178).applyMatrix4(torso.matrix);
      base.set(signo * 0.486, -0.246, lado * 0.203).applyMatrix4(torso.matrix);
      base.x += (tobillo.x - base.x) * 0.343;
      base.z += (tobillo.z - base.z) * 0.28;
      // El hombro acompaña el apoyo sin bloquear la articulación.
      const lado2 = (tobillo.x - base.x) ** 2 + (tobillo.z - base.z) ** 2;
      const aplomo = (largo: number) => tobillo.y + Math.sqrt(Math.max(0, largo * largo - lado2));
      const apoyo = aplomo(delante ? 0.998 : 0.974) - paso.vuelo;
      base.y = Math.min(aplomo(1.007), T.MathUtils.lerp(base.y, apoyo, 0.856));
      orientacion.subVectors(tobillo, base);
      const l = orientacion.length();
      orientacion.normalize();
      // En la fase de vuelo las dos articulaciones se pliegan más.
      curva.set(-orientacion.y * signo, orientacion.x * signo, 0).normalize();
      const f = (0.491 ** 2 + l * l - 0.523 ** 2) / (2 * l);
      junta.copy(base).addScaledVector(orientacion, f)
        .addScaledVector(curva, Math.sqrt(Math.max(0, 0.491 ** 2 - f * f)));
      tramo(cadera, base, 0.404, 0.273, capa);
      bola(base, 0.235, capa);
      tramo(base, junta, 0.184, 0.155, capa);
      tramo(base, junta, 0.15, 0.133, capa, true);
      bola(junta, 0.151, '#9d6243');
      tramo(junta, tobillo, 0.136, 0.12, claro, true);
      bola(tobillo, 0.118, claro);
      // Almohadilla ancha bajo los dos dedos, cada uno con su uña.
      dedo(-0.012, 0.052, 0, 0.274, 0.103, 0.193, '#774330');
      dedo(-0.025, 0.121, 0, 0.153, 0.144, 0.127, claro);
      for (const s of [-1, 1]) {
        dedo(0.055, 0.082, s * 0.042, 0.18, 0.091, 0.098, claro);
        dedo(0.128, 0.061, s * 0.045, 0.077, 0.071, 0.076, '#482c2a');
      }
    }
    pintar = false;
    miembros.instanceMatrix.needsUpdate = canas.instanceMatrix.needsUpdate = true;
  };
}
