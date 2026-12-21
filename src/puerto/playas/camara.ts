import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import { BONANZA, via } from '../sitios/playas-plano';
const { cos, sin, abs, min, max, hypot } = Math;
const { lerp, clamp, smoothstep } = T.MathUtils;
function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
export function seguirPlayas(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const r = alcance * 0.633;
  const x = p.x + r * lado,
    z = p.z + r * frente;
  const volar = smoothstep(alcance, 20, 47);
  const y = p.y + 1.031 - 0.581 * max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente) - 0.473 * max(0, p.y - pos.y);
  const muro =
    smoothstep(-frente, 0.138, 0.755) * (1 - smoothstep(p.z, -3.984, 4.089)) * (1 - smoothstep(p.y, 2.788, 5.121));
  const monte = via(x) - z;
  const pendiente = max(
    0.622 + 0.183 * volar + 0.446 * muro,
    (6.927 - y + 26.388 * smoothstep(monte, 1.58, 21.533)) / r,
  );
  const escala = max(
    0.587 + 0.067 * volar + 0.262 * smoothstep(pendiente, 0.971, 1.813),
    clamp(c.aspect, 0, 1) * 0.846,
  );
  // En vertical deben caber el viajero y el objeto de la mesa contigua.
  lente(c, hypot(1, pendiente) * escala * (0.837 + 0.163 * smoothstep(c.aspect, 0.462, 0.59)));
  c.position.set(x, y + pendiente * r, z);
  c.lookAt(p.x, y, p.z);
  return pendiente;
}
type Vista = [number, number, number, number, number, number, number, number];
export function mirarPlayas(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const f = 0.5 - 0.5 * cos(giro),
    u = sin(giro);
  const ver = (a: Vista, b: Vista, arco = 0, altura = 0) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.197));
    c.position.set(v(0) + u * arco, v(1) + abs(u) * altura, v(2));
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'panel':
      return ver(
        [-1.417, 7.035, -6.69, x, y, z, 0.886, 0.738],
        [-7.91, 12.213, -16.295, 7.67, 3.718, -8.512, 0.545, 0.573],
        4.78,
        4.36,
      );
    case 'curva':
      return ver(
        [30.134, 8.243, 8.726, BONANZA.x, 1.287, BONANZA.z, 1.83, 1.528],
        [28.93, 9.938, 2.674, 15.284, 2.46, -6.057, 0.784, 0.641],
        6.34,
        6.21,
      );
    case 'libro':
      return ver(
        [1.173, 2.267, -5.17, 1.847, 1.594, -7.433, 0.998, 0.832],
        [0.14, 2.834, -6.953, -0.361, 1.28, -7.66, 0.787, 0.707],
      );
    case 'cesta':
      return ver(
        [-6.122, 2.288, -5.689, -6.926, 1.432, -7.71, 0.766, 0.563],
        [-7.999, 2.414, -6.841, -7.21, 1.802, -7.65, 1.112, 1.092],
      );
    case 'vaiven':
      return ver([-13.163, 2.316, 4.776, x, y, z, 0.765, 0.821], [-17.836, 1.753, 3.883, x, y, z, 0.793, 0.736]);
    case 'tobogan':
      return ver(
        [-19.32, 2.661, 3.196, x, y, z, 0.76, 0.82],
        [-28.868, 4.263, 2.951, x, y, z, 0.741, 0.686],
        0,
        1.825,
      );
    case 'palma':
      return ver(
        [-30.273, 2.822, -4.931, -32.8, 0.586, -5.781, 1.225, 1.12],
        [-28.286, 3.284, 2.133, -32.812, 1.899, -6.216, 0.813, 0.822],
      );
    case 'huellas':
      return ver(
        [-11.553, 3.901, 8.824, -11.474, 0.277, 7.635, 0.584, 0.413],
        [-8.964, 1.711, 8.987, -4.913, 0.213, 9.932, 0.816, 0.79],
      );
    case 'vuelvepiedras':
      return ver(
        [x + 0.867, y + 0.533, z + 1.862, x + 0.056, y + 0.283, z, 0.954, 0.858],
        [x + 0.663, y + 0.224, z + 1.471, x + 0.14, y + 0.229, z, 0.834, 0.712],
      );
    case 'resaca':
      return ver(
        [3.136, 2.052, 12.251, 4.611, -0.439, 15.482, 0.789, 0.761],
        [6.882, 0.62, 14.731, 3.968, -0.538, 15.284, 0.871, 0.854],
      );
    case 'punta':
      return ver(
        [-13.2, 2.386, 17.716, 9.363, 0.144, 20.221, 0.742, 0.785],
        [2.677, 4.768, 20.546, -8.36, 2.752, -5.819, 0.57, 0.427],
        0,
        7.629,
      );
    case 'escalera':
      return ver(
        [-18.62, 6.659, -1.571, -26.883, 2.483, -7.292, 0.79, 0.686],
        [-31.183, 8.234, -2.131, -25.669, 3.647, -10.536, 0.657, 0.581],
        0,
        3.42,
      );
    case 'circo':
      return ver(
        [-8.768, 6.927, 3.655, -13.232, 22.801, -38.749, 0.546, 0.436],
        [-24.895, 8.317, 4.722, -71.676, 4.382, -2.344, 1.146, 0.904],
        1.441,
        3.657,
      );
  }
}
