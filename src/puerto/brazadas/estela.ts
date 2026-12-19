import * as T from 'three';
import { ribera, type Remolque } from '../../sistemas/Remolque';
const { sin, cos, hypot, PI } = Math;

/** Quedan dos rastros en el agua. Las burbujas se separan de los
 * flancos y el salpique de la mano describe una parábola. */
export function estelas(grupo: T.Group) {
  const n = 104;
  const espuma = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshBasicMaterial({ color: '#e4ffff' }), n);
  espuma.frustumCulled = false;
  espuma.instanceMatrix.setUsage(T.DynamicDrawUsage);
  grupo.add(espuma);
  const o = new T.Object3D();
  const gotas = Array.from({ length: n }, () => ({ x: 0, z: 0, dx: 0, dz: 0, giro: 0, salto: 0, t: -2, v: 0, ancho: 0 }));
  let k = 0,
    antes = -1,
    ultimo = -1,
    mano = -1,
    tramo = -1;
  return (j: Remolque, y: number, t: number, quieto: boolean) => {
    if (tramo !== j.tramo || quieto) {
      tramo = j.tramo;
      for (const g of gotas) g.t = -2;
      ultimo = mano = antes = -1;
    }
    espuma.visible = !quieto;
    if (quieto) return;
    const { vaso, escala: e } = j.piscina;
    function nueva(x: number, z: number, giro: number, dx: number, dz: number, ancho: number, salto: number, tiempo: number) {
      if (ribera(vaso, x, z).d < 0.061) return;
      const g = gotas[k++ % n];
      Object.assign(g, { x, z, giro, dx, dz, ancho, salto, t, v: 1 / tiempo });
    }
    function rastro(p: Remolque['nadador'], bote: boolean) {
      const a = sin(p.giro),
        b = cos(p.giro);
      const rapidez = hypot(p.vx, p.vz) / e;
      if (rapidez < 0.216) return;
      for (const s of [-1, 1]) {
        const lado = s * e * (0.11 + 0.023 * sin(k * 2.351));
        const cola = -e * (bote ? 0.161 : 0.238);
        const x = p.x + lado * b + cola * a,
          z = p.z - lado * a + cola * b;
        nueva(x, z, p.giro - s * 0.375, s * b * 0.171, -s * a * 0.171, 0.073 + rapidez * 0.033, 0, 0.39 + 0.156 * rapidez);
      }
    }
    if (t - antes > 0.041) {
      antes = t;
      rastro(j.nadador, false);
      if (j.remolcando) rastro(j.barco, true);
    }
    const vuelta = Math.floor((j.brazada + 0.13) / PI);
    if (j.empuje > 0.28 && vuelta !== mano && t - ultimo > 0.142) {
      mano = vuelta;
      ultimo = t;
      const p = j.nadador,
        s = vuelta % 2 ? 1 : -1;
      const a = sin(p.giro),
        b = cos(p.giro);
      for (let m = 0; m < 8; m++) {
        const u = (m - 3.5) * 0.032,
          r = s * (0.223 + u * 0.36);
        nueva(
          p.x + e * (r * b + u * a),
          p.z + e * (-r * a + u * b),
          p.giro,
          s * b * 0.211 + u * a,
          -s * a * 0.211 + u * b,
          0.034 + 0.013 * cos(k),
          0.073 + 0.102 * Math.abs(sin(k * 1.651)),
          0.308 + 0.09 * cos(k * 1.753),
        );
      }
    }
    let i = 0;
    for (const g of gotas) {
      const dt = t - g.t,
        u = dt * g.v;
      if (g.t < 0 || u >= 1 || u < 0) continue;
      o.position.set(g.x + dt * g.dx, y + 0.022 + 4 * e * g.salto * u * (1 - u), g.z + dt * g.dz);
      o.rotation.set(0, g.giro, 0);
      if (g.salto) o.scale.setScalar(e * g.ancho * 1.19);
      else {
        const d = e * g.ancho * (1 - u);
        o.scale.set(d * 0.471, d * 0.207, d * 1.277);
      }
      o.updateMatrix();
      espuma.setMatrixAt(i++, o.matrix);
    }
    espuma.count = i;
    espuma.instanceMatrix.needsUpdate = true;
  };
}
