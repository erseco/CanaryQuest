import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { NIVEL_MAR } from '../oleaje';

const { cos, sin, PI } = Math;

/** El tren de olas es el mismo que en el sombreador. Se rompe primero
 * sobre la roca adelantada. El agua fina vuelve al mar más tarde. */
export function rociones(
  o: Obras,
  frentes = [
    [9.473, -5.45, 3.8],
    [13.31, -10.246, 3.31],
    [1.26, -12.357, 2.77],
    [-7.39, -8.248, 1.67],
    [-23.08, -8.16, 2.05],
  ],
) {
  const cantidad = 54,
    n = frentes.length * cantidad;
  const g = new T.IcosahedronGeometry(1, 0);
  const m = new T.MeshStandardMaterial({ color: '#ebffff', roughness: 0.48, emissive: '#193545' });
  const gotas = new T.InstancedMesh(g, m, n);
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const zona = new T.Box3();
  for (const [x, z, alto] of frentes) {
    zona.expandByPoint(new T.Vector3(x - 2.82, NIVEL_MAR - 0.4, z - 1.64));
    zona.expandByPoint(new T.Vector3(x + 2.82, NIVEL_MAR + alto + 0.4, z + 1.64));
  }
  gotas.boundingSphere = zona.getBoundingSphere(new T.Sphere());
  o.t.escena.add(gotas);
  const p = new T.Object3D();
  const bandas = frentes.map(([x, z, alto]) => ({
    x,
    z,
    arco: 0.87 * z + 0.71 * cos(0.31 * x),
    partes: Array.from({ length: cantidad }, (_, j) => {
      const r = o.t.azar;
      return {
        dx: (r() - 0.5) * 3.79,
        dz: r() * 0.7,
        ang: PI * 2 * r(),
        retraso: r() * 0.205,
        altura: alto * (0.17 + 0.83 * r()),
        radio: j % 4 ? 0.019 + r() * 0.035 : 0.056 + r() * 0.062,
      };
    }),
  }));
  let quieto = false;
  return (t: number, reducir: boolean, noche: number) => {
    gotas.visible = !reducir;
    m.emissiveIntensity = 0.857 - 0.686 * noche;
    if (reducir) {
      quieto = true;
      return;
    }
    let i = 0;
    for (const { x, z, arco, partes } of bandas) {
      const ciclo = (t * 1.81 - arco + 1.57 + PI * 10) % (PI * 2);
      if (ciclo > 3.46) continue;
      for (const { dx, dz, ang, retraso, altura, radio } of partes) {
        // Con la misma gravedad, la gota más alta tarda más en volver.
        const f = (ciclo - retraso) / (1.81 * Math.sqrt((8 * altura) / 9.81));
        if (f < 0 || f > 1) continue;
        const sube = f * (1 - f) * 4;
        const tam = radio * sin(f * PI) ** 0.54;
        p.position.set(
          x + dx + 0.647 * f * cos(ang),
          NIVEL_MAR + sube * altura,
          z + dz + 0.98 * f * sin(ang) - f * 0.37,
        );
        p.scale.set(tam, tam * (1 + 3.24 * Math.abs(f - 0.5)), tam);
        p.rotation.x = 0.45 * f;
        p.updateMatrix();
        gotas.setMatrixAt(i++, p.matrix);
      }
    }
    gotas.count = i;
    if (i || quieto) gotas.instanceMatrix.needsUpdate = true;
    quieto = false;
  };
}
