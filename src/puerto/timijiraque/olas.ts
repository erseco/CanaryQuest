import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { arena, rompiente } from '../sitios/timijiraque-plano';
import { TIMIJIRAQUE } from '../../data/dialogos';
const { cos, sin, PI, min, max } = Math;
export const CICLO = (2 * PI) / 1.43;
export function resaca(t: number, z: number) {
  const a = 1.43 * t + 0.222 * sin(0.56 * z + 0.31 * t) + 0.252 * sin(z * 1.164) + 0.095 * cos(2.943 * z + 0.917 * t);
  const f = 0.5 + 0.5 * cos(a - PI / 2 - 0.514);
  const u = 1 - (1 - f) ** 2;
  // Cada rectángulo de arena mide 1,062 m. En un entrante la línea
  // de espuma se acerca más a sus extremos que al centro de la franja.
  const pendiente = 0.051 * (z - 5.751) + 0.327 * 0.551 * cos(z * 0.551 - 0.83);
  const margen = 0.56 * Math.abs(pendiente);
  const orilla = rompiente(z);
  return {
    borde: orilla - 1.213 + margen,
    x: orilla + 0.187 - u * (1.185 - margen + 0.196 * sin(z * 0.94 + t * 0.283)),
    mojada: u,
    arrastre: 0.5 - 0.5 * sin(a - PI / 2 - 0.514),
  };
}
// Velo translúcido que sube por la pendiente y se deshace en islas
// de espuma. La última hilera se pierde en la superficie reflectante.
export function olas(o: Obras) {
  const n = 176,
    m = 11;
  const g = new T.BufferGeometry();
  const p = new T.BufferAttribute(new Float32Array((n + 1) * m * 3), 3).setUsage(T.DynamicDrawUsage);
  const k = new T.BufferAttribute(new Float32Array((n + 1) * m * 4), 4).setUsage(T.DynamicDrawUsage);
  const indices: number[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j;
      indices.push(a, a + m, a + m + 1, a, a + m + 1, a + 1);
    }
  g.setAttribute('position', p);
  g.setAttribute('color', k);
  g.setIndex(indices);
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const velo = o.marcar(TIMIJIRAQUE.ola.nombre, new T.Mesh(g, mat));
  velo.renderOrder = 2;
  velo.frustumCulled = false;
  velo.receiveShadow = false;
  o.t.escena.add(velo);
  const distancia = [0, 0, 0.036, 0.105, 0.17, 0.253, 0.34, 0.45, 0.562, 0.737, 1];
  const tiza = [0, 0.64, 1, 0.948, 0.687, 0.41, 0.327, 0.282, 0.187, 0.134, 0];
  let anterior = -1,
    luz = -1;
  function actualizar(t: number, noche: number) {
    if (noche !== luz) mat.color.setRGB(1 - 0.779 * noche, 1 - 0.673 * noche, 1 - 0.576 * noche);
    luz = noche;
    if (anterior === t) return;
    anterior = t;
    for (let i = 0; i <= n; i++) {
      const z = -11.71 + (i * 35.04) / n;
      const r = resaca(t, z);
      const corte = min(1, i * 0.072, (n - i) * 0.067);
      for (let j = 0; j < m; j++) {
        const a = i * m + j,
          u = distancia[j];
        const x = j === 0 ? r.borde : r.x + u * (1.038 + 0.998 * r.mojada);
        const remolino = sin(z * 8.679 + t * 1.77 + 4.124 * u) * cos(z * 2.091 - t * 0.883 - 16.37 * u);
        const f = min(1, max(0, tiza[j] + remolino * 0.497 - (1 - r.mojada) * 0.134));
        const y = max(-0.836, arena(x, z)) + 0.028 + 0.048 * f * r.mojada * (1 - 0.527 * u) + 0.013 * remolino;
        p.setXYZ(a, x, y, z);
        const visible =
          j === 0 || j === m - 1 ? 0 : ((0.624 - 0.467 * u) * (0.4 + r.mojada * 0.469) + 0.56 * f) * corte;
        k.setXYZW(a, 0.024 + 0.921 * f, 0.317 + 0.641 * f, 0.363 + 0.628 * f, min(0.98, visible));
      }
    }
    p.needsUpdate = k.needsUpdate = true;
  }
  actualizar(0, 0);
  // Incluye los dos extremos del vaivén para las intersecciones táctiles.
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 2.217;
  return actualizar;
}
