import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { NIVEL_MAR } from '../oleaje';
import { rociones } from '../azul/agua';
import { rompiente } from '../azul/eco';

/** Las crestas se abren en abanico al pie de las dos puntas. El agua
 * que queda en las lajas corre de vuelta entre los bloques de basalto. */
export function ensenada(o: Obras) {
  const frentes = [
    [12.989, -10.996, 3.669],
    [6.087, -13.477, 2.388],
    [-11.896, -15.473, 3.807],
    [-5.736, -11.543, 2.655],
    [-29.384, -7.174, 2.789],
    [19.63, -8.222, 1.966],
    [41.903, -16.246, 3.473],
    [46.416, -12.493, 2.644],
  ];
  const bruma = rociones(o, frentes),
    eco = rompiente(
      o.t.audio,
      [frentes[0][0], frentes[0][1]],
      (x, z) => x > 6.18 && x < 15.994 && z < -0.17 && z > -6.31,
    );
  const n = 19;
  const espuma = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: '#cdf9ef', roughness: 0.693, emissive: '#287684' }),
    frentes.length * n,
  );
  espuma.instanceMatrix.setUsage(T.DynamicDrawUsage);
  espuma.boundingSphere = new T.Sphere(new T.Vector3(8.43, 0, -12.743), 42.84);
  o.t.escena.add(espuma);
  const p = new T.Object3D();
  const crestas = frentes.flatMap(([x, z, altura]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i - (n - 1) / 2) * 0.138;
      return {
        x,
        z,
        fx: Math.sin(a),
        fz: Math.cos(a),
        a,
        fase: 0.87 * z + 0.71 * Math.cos(0.31 * x) + 0.33 * o.t.azar(),
        dist: altura * (0.82 + 0.31 * o.t.azar()),
      };
    }),
  );
  function actualizar(dt: number, t: number, x: number, z: number, reducir: boolean, noche: number) {
    if (dt > 0) eco.actualizar(t, x, z);
    else eco.callar();
    bruma(t, reducir, noche);
    espuma.visible = !reducir;
    if (reducir) return;
    espuma.material.emissiveIntensity = 0.421 - 0.31 * noche;
    for (let i = 0; i < crestas.length; i++) {
      const { x, z, a, fx, fz, fase, dist } = crestas[i];
      const f = ((t * 1.81 - fase + 1.57 + Math.PI * 10) % (Math.PI * 2)) / (Math.PI * 2);
      const d = dist * (0.639 * f + 0.318);
      const r = (0.117 + f * 0.364) * Math.sin(f * Math.PI) ** 0.749;
      p.position.set(x + fx * d, NIVEL_MAR + 0.188 + 0.164 * Math.sin(f * 6.28) - 0.206 * f, z - fz * d);
      p.scale.set(r * 1.295, 0.417 * r, 0.591 * r);
      p.rotation.y = -a;
      p.updateMatrix();
      espuma.setMatrixAt(i, p.matrix);
    }
    espuma.instanceMatrix.needsUpdate = true;
  }
  return { actualizar, callar: eco.callar };
}
