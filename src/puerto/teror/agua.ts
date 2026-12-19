import * as T from 'three';

/** Dos caños en el pilar y uno en la pared. En las tres parábolas la
 * onda nace al tocar el agua. Las instancias comparten una cota fija. */
export function surtidores(escena: T.Group, x: number, z: number) {
  const pasos = 17;
  const mate = new T.MeshBasicMaterial({ color: '#c1eff1' });
  const gotas = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), mate, pasos * 3);
  const aros = new T.InstancedMesh(new T.TorusGeometry(0.117, 0.007, 4, 16).rotateX(-Math.PI / 2), mate, 9);
  for (const grupo of [gotas, aros]) {
    grupo.visible = false;
    grupo.instanceMatrix.setUsage(T.DynamicDrawUsage);
    grupo.position.set(x, 0, z);
    grupo.boundingSphere = new T.Sphere(new T.Vector3(0, 1.15, -3.61), 4.45);
    escena.add(grupo);
  }
  const m = new T.Matrix4();
  return (t: number, cerca: boolean, reducir: boolean, noche: number) => {
    if (!cerca) {
      gotas.visible = aros.visible = false;
      return;
    }
    mate.color.setRGB(0.62 - 0.39 * noche, 0.89 - 0.44 * noche, 0.91 - 0.35 * noche);
    if (reducir && gotas.visible && !aros.visible) return;
    const fase = reducir ? 0 : t * 2.293;
    gotas.visible = true;
    aros.visible = !reducir;
    for (let i = 0; i < 3; i++) {
      const s = i - 1,
        base = s ? 0 : -11.515 - z;
      for (let j = 0; j < pasos; j++) {
        const d = (j + ((fase * pasos) % 1)) / pasos;
        const u = s * (0.399 + 0.39 * d),
          v = s ? 0 : base + 0.329 * d;
        const y = (s ? 0.751 : 0.744) + (s ? 0.887 : 0.571) * (1 - d * d);
        const r = 0.021 - 0.004 * d;
        m.makeScale(r, r + 0.049 * d, r).setPosition(u, y, v);
        gotas.setMatrixAt(i * pasos + j, m);
      }
      if (!reducir)
        for (let k = 0; k < 3; k++) {
          const u = ((k + fase) % 3) / 3;
          const r = 0.068 + 1.714 * u;
          m.makeScale(r, 1 - u, r).setPosition(s * 0.79, (s ? 0.753 : 0.749) + 0.006 * (1 - u), s ? 0 : base + 0.329);
          aros.setMatrixAt(i * 3 + k, m);
        }
    }
    gotas.instanceMatrix.needsUpdate = true;
    if (!reducir) aros.instanceMatrix.needsUpdate = true;
  };
}
