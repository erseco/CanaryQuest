import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep, clamp, lerp } = T.MathUtils;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
const { abs, hypot, max } = Math;
export function seguirTimijiraque(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const r = alcance * 0.692,
    x = p.x + r * lado,
    z = p.z + r * frente;
  const cerca = (a: number, b: number, w: number, d: number) => {
    const u = clamp((a - p.x) * lado + (b - p.z) * frente, 0, r);
    return (
      (1 - smoothstep(max(abs(p.x + u * lado - a) - w, abs(p.z + u * frente - b) - d), 0, 3.713)) *
      smoothstep(u, 0.481, 4.016)
    );
  };
  const alto = smoothstep(p.y, 0.62, 3.227),
    lejos = smoothstep(alcance, 18.271, 48.051);
  const sale = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const y = p.y + 0.981 + 0.426 * alto - 0.466 * sale + 0.412 * lejos - 0.637 * max(0, p.y - pos.y);
  const obstaculo = max(
    cerca(-17, 11.419, 4.521, 7.99) * 0.611,
    cerca(-4.871, -21.847, 6.481, 3.871) * 0.578,
    cerca(8.681, -0.441, 1.722, 9.481) * 0.329,
    cerca(9.936, 25.486, 3.81, 1.892) * 0.344,
  );
  const risco = smoothstep(-z - 0.245 * x, 13.314, 20.838);
  const h = max(
    y + r * (0.586 + 0.194 * lejos - 0.087 * alto + obstaculo),
    4.634 + 13.977 * risco + 18.717 * smoothstep(-z - 0.245 * x, 21.955, 33.639),
    6.034 + 8.217 * smoothstep(-x, 11.177, 19.831) + 27.661 * smoothstep(-x, 19.595, 44),
    6.313 + 3.474 * (1 - smoothstep(abs(x + 4.23), 1.348, 3.937)),
    5.816 + 4.194 * smoothstep(x, 8.331, 12.436) * smoothstep(-z, 5.617, 9.122),
    3.714 + 13.684 * smoothstep(z, 26.497, 36.825),
  );
  const pendiente = (h - y) / r;
  const entrada = (1 - smoothstep(hypot(p.x + 1.68, p.z + 10.641), 2.134, 8.514)) * smoothstep(lado, 0.31, 0.741);
  const minimo = 0.59 + 0.137 * smoothstep(alcance, 16, 26) + 0.163 * smoothstep(pendiente, 0.571, 1.638);
  lente(c, hypot(1, pendiente) * max(minimo, clamp(c.aspect * 1.058, 0, 1) * (0.92 - 0.273 * entrada)));
  c.position.set(x, h, z);
  c.lookAt(p.x, y, p.z);
  return pendiente;
}
type Vista = [number, number, number, number, number, number, number, number];
export function mirarTimijiraque(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const f = (1 - Math.cos(giro)) * 0.5,
    u = Math.sin(giro);
  const ver = (a: Vista, b: Vista, dx = 0, dz = 0) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, Math.min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.128));
    c.position.set(v(0) + dx * u, v(1), v(2) + dz * u);
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'tunel':
      return ver(
        [2.852, 6.853, -10.739, -1.691, 5.951, -20.589, 0.594, 0.501],
        [-9.373, 5.281, -11.425, 0.91, 5.81, -26.241, 0.743, 0.71],
      );
    case 'figura':
      return ver(
        [3.444, 5.297, -10.12, x, 4.718, z, 1.042, 0.931],
        [0.064, 5.72, -10.508, x, 4.854, z, 0.934, 0.871],
        0.682,
        0.953,
      );
    case 'colada':
      return ver(
        [19.781, 2.528, -6.727, x, 5.828, z, 0.651, 0.646],
        [12.491, 5.198, -16.813, 14.416, 4.412, -20.221, 0.912, 0.823],
      );
    case 'vencejo':
      return ver(
        [x - 2.186, y + 0.365, z - 2.109, x, y, z, 1.124, 0.962],
        [x - 1.274, y + 1.411, z - 1.871, x, y, z, 1.102, 0.967],
      );
    case 'lagarto':
      return ver(
        [x - 1.714, y + 0.678, z + 0.328, x, y, z, 1.217, 0.986],
        [x - 0.717, y + 0.873, z - 0.705, x, y, z, 1.116, 0.839],
      );
    case 'sombra':
      return ver(
        [14.143, 1.94, 1.616, x, 1.279, z, 0.882, 0.83],
        [10.577, 0.347, 0.71, 9.571, 0.224, -4.76, 0.927, 0.864],
      );
    case 'ola':
      return ver(
        [12.747, 1.147, 1.693, 16.597, -0.641, 6.337, 0.827, 0.728],
        [15.173, 2.994, 10.673, 16.26, -0.729, 7.186, 0.982, 0.866],
      );
    case 'parque':
      return ver(
        [14.431, 3.141, 18.392, 9.595, 1.321, 24.649, 0.913, 0.833],
        [4.592, 4.513, 20.649, 13.186, 2.931, 30.917, 0.718, 0.618],
      );
    case 'banco':
      return ver(
        [-2.071, 5.862, 30.823, -0.129, 3.591, 22.731, 0.781, 0.692],
        [5.476, 8.851, 23.418, -7.462, 6.096, 12.722, 0.718, 0.708],
      );
    case 'bahia':
      return ver(
        [-6.231, 5.762, 14.416, -14.87, 5.472, 18.12, 0.832, 0.689],
        [-11.521, 5.448, 20.947, -14.274, 5.466, 16.819, 0.859, 0.71],
      );
    case 'pozo':
      return ver(
        [-9.847, 6.997, 14.162, -16.813, 4.996, 9.839, 0.736, 0.699],
        [-14.935, 5.493, 10.971, -16.436, 4.651, 8.05, 1.083, 0.889],
      );
    case 'salina':
      return ver(
        [-14.669, 6.273, 11.592, x - 0.226, y, z, 0.823, 0.654],
        [-12.717, 7.311, 8.537, x + 0.112, y, z, 0.778, 0.743],
        0.317,
        0.241,
      );
  }
}
