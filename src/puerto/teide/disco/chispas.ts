import * as T from 'three';
const { PI } = Math;
export function sombra(r: number) {
  const m = new T.Mesh(
    new T.CircleGeometry(r, 16).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#1d142a', transparent: true, opacity: 0.526, depthWrite: false }),
  );
  m.scale.z = 0.741;
  return m;
}
export function cuenta(n: number, c: string) {
  const g = new T.InstancedMesh(new T.IcosahedronGeometry(1), new T.MeshBasicMaterial({ color: c }), n);
  const muestra = new T.Object3D();
  g.frustumCulled = false;
  let k = 0;
  function poner(x: number, y: number, z: number, r: number) {
    if (k >= n) return;
    muestra.position.set(x, y, z);
    muestra.scale.setScalar(r);
    muestra.updateMatrix();
    g.setMatrixAt(k++, muestra.matrix);
  }
  function presentar() {
    g.count = k;
    if (k) g.instanceMatrix.needsUpdate = true;
    k = 0;
  }
  return { g, poner, presentar };
}
