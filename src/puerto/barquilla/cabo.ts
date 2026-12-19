import * as T from 'three';
import { NIVEL_MAR } from '../oleaje';

const { sin, PI, min, max } = Math;
export const suave = (v: number) => v * v * (3 - 2 * v);
export const tramo = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

// Cabo tendido desde la cornamusa. La lazada vuela en arco hasta el asta,
// se tensa y el cesto resbala por el agua antes de subir por la borda.
export function lanzarCabo(grupo: T.Group, bote: T.Group) {
  const n = 19;
  const madeja = new T.Group();
  grupo.add(madeja);
  const fibra = new T.MeshStandardMaterial({ color: '#fff1af' });
  const lazada = new T.Mesh(new T.TorusGeometry(0.343, 0.047, 6, 24), fibra);
  lazada.rotation.x = 1.57;
  const tirada = new T.InstancedMesh(new T.CylinderGeometry(0.032, 0.032, 1, 6), fibra, n);
  tirada.frustumCulled = false;
  madeja.add(tirada, lazada);
  madeja.visible = false;
  const desde = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    proa = new T.Vector3();
  const eje = new T.Vector3(0, 1, 0),
    palo = new T.Vector3(),
    avance = new T.Vector3(),
    p = new T.Object3D();
  function lanzar(cesto: T.Group, t: number) {
    madeja.visible = t > 0 && t < 0.97;
    if (!madeja.visible) return;
    const vuelo = tramo(t, 0, 0.409);
    const cobro = suave(tramo(t, 0.495, 1));
    bote.localToWorld(desde.set(1.954, 0.422, 0));
    bote.localToWorld(proa.set(1.337, 0.241, 0));
    cesto.position.lerp(proa, cobro);
    const salto = tramo(t, 0.701, 1);
    cesto.position.y += 0.648 * sin(PI * salto);
    cesto.scale.setScalar(1 - 0.578 * salto);
    cesto.localToWorld(palo.set(-0.263, 0.791, -0.202));
    const alto = 4 * vuelo * (1 - vuelo);
    const extra = sin(PI * tramo(t, 0.285, 0.484)) * 0.214;
    const punta = lazada.position.lerpVectors(desde, palo, vuelo);
    punta.y += alto * 1.268 + extra;
    lazada.rotation.z = 3.91 * vuelo;
    lazada.scale.setScalar(0.208 + vuelo * 0.976 - 0.67 * tramo(t, 0.414, 0.48));
    a.copy(desde);
    for (let i = 0; i < n; i++) {
      const u = (i + 1) / n;
      b.lerpVectors(desde, punta, u);
      b.y = max(NIVEL_MAR + 0.022, b.y + sin(PI * u) * (0.273 * alto - 0.331 + 0.24 * min(1, 3 * cobro)));
      avance.subVectors(b, a);
      p.position.lerpVectors(a, b, 0.5);
      p.scale.y = avance.length() + 0.017;
      p.quaternion.setFromUnitVectors(eje, avance.normalize());
      p.updateMatrix();
      tirada.setMatrixAt(i, p.matrix);
      a.copy(b);
    }
    tirada.instanceMatrix.needsUpdate = true;
  }
  return {
    lanzar,
    ocultar() {
      madeja.visible = false;
    },
  };
}
