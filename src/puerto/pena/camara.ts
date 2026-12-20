import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep: suave, lerp, clamp } = T.MathUtils;
const { min, max, cos, sin, abs, hypot } = Math;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}

export function seguirPena(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const entrada =
    suave(p.x, 28.648, 38.137) * suave(p.z, 6.39, 12.12) * suave(lado, 0.293, 0.693) * suave(frente, 0.06, 0.473);
  const brazo = alcance * (0.713 + 0.244 * entrada);
  const x = p.x + brazo * lado,
    z = p.z + brazo * frente;
  const alMar = suave(frente, 0.347, 0.916) * (1 - suave(p.z, -6.881, 5.495));
  const borde = suave(-p.z, 6.758, 15.46);
  const delante = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const alta = suave(alcance, 21, 39);
  const mirar =
    p.y +
    1.231 +
    0.642 * alta -
    0.692 * delante -
    0.62 * max(0, p.y - pos.y) +
    0.79 * alMar +
    0.417 * borde +
    1.673 * entrada;
  const techo = 1 - suave(max(abs(x) - 9.978, abs(z) - 3.771), 0, 5.423);
  const ladera = suave(z, 14.4, 38.52) * suave(32 - x, -6.41, 12.12);
  const palmas = 1 - suave(max(abs(x + 2.56) - 29.583, abs(z - 2.614) - 15.455), 0, 6.248);
  const cumbre = suave(z, 9.366, 23.243) * suave(33 - x, -5.31, 13.16);
  const y = max(
    7.126 + max(4.622 * techo, 5.914 * palmas, 5.372 * ladera + 4.479 * suave(z, 38, 53.629), 10.57 * cumbre),
    mirar + brazo * (0.636 + 0.209 * alta - 0.133 * alMar),
  );
  const inclinacion = (y - mirar) / brazo;
  const vertical = clamp(c.aspect * 1.398, 0.656 + 0.243 * suave(alcance, 15.55, 33), 1);
  lente(
    c,
    hypot(1, inclinacion) *
      vertical *
      (0.867 - 0.087 * alMar - (0.184 + 0.083 * suave(c.aspect, 0.628, 1.072)) * entrada),
  );
  c.position.set(x, y, z);
  c.lookAt(p.x, mirar, p.z);
  return inclinacion;
}

type Vista = [number, number, number, number, number, number, number, number];
export function mirarPena(c: T.PerspectiveCamera, p: NonNullable<Rincon['detalle']>, giro: number, ampliacion: number) {
  const f = (1 - cos(giro)) * 0.5,
    u = sin(giro);
  const ver = (a: Vista, b: Vista, dx = 0, dz = 0, dy = 0) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.128));
    c.position.set(v(0) + dx * u, v(1) + dy * abs(u), v(2) + dz * u);
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'palmas':
      return ver(
        [38.057, 5.577, 8.52, x, 4.518, z, 0.805, 0.628],
        [42.141, 14.76, 16.125, 26.137, 3.713, 9.23, 0.592, 0.58],
        1.412,
        1.477,
      );
    case 'risco':
      return ver(
        [23.816, 5.104, -13.303, -32.382, -11.976, -60.358, 0.676, 0.671],
        [24.148, 7.045, -16.325, 4.345, 3.653, -7.229, 0.739, 0.599],
        4.359,
        -5.472,
        4.757,
      );
    case 'roques':
      return ver(
        [16.381, 6.963, -15.577, 63.681, -20.145, -38.543, 1.137, 1.067],
        [16.381, 6.963, -15.577, 64.482, -23.872, -36.531, 1.784, 1.423],
      );
    case 'cubierta':
      return ver(
        [15.132, 6.464, -6.899, x, y, z, 0.738, 0.626],
        [16.519, 12.813, -13.93, 5.193, 4.614, -8.7, 0.76, 0.597],
        1,
        -1.7,
      );
    case 'entrada':
      return ver(
        [17.963, 6.24, 1.302, 9.942, 6.525, -0.142, 0.652, 0.421],
        [14.373, 5.878, -1.937, 9.752, 5.936, 0.107, 0.82, 0.59],
        0.856,
        0.4,
      );
    case 'drago':
      return ver(
        [-15.41, 6.814, 8.862, x, y, z, 0.655, 0.566],
        [-12.628, 10.433, 6.858, x, 7.176, z, 0.672, 0.533],
        0.385,
        0.78,
      );
    case 'revuelta':
      return ver(
        [-23.284, 2.612, -9.454, x, 1.978, z, 0.877, 0.754],
        [-25.856, 7.416, -17.978, -8.157, 4.067, -6.591, 0.612, 0.485],
        -2.614,
        -1.224,
        2.052,
      );
    case 'cristalera':
      return ver(
        [-14.196, 2.135, -15.381, x, y, z, 0.659, 0.554],
        [-15.483, 2.616, -17.513, -42.213, -18.284, -49.233, 0.741, 0.686],
      );
    case 'puntas':
      return ver(
        [-6.82, 2.791, -18.685, -23.48, -23.164, -61.537, 1.649, 1.222],
        [-9.37, -3.839, -25.926, -23.141, -23.642, -63.153, 3.913, 3.022],
        -0.94,
        -2.631,
      );
    case 'maceta':
      return ver(
        [-14.742, -11.334, -64.727, -28.288, -23.816, -69.826, 0.693, 0.463],
        [-25.623, -15.254, -77.513, -34.542, -23.726, -82.058, 0.964, 0.919],
        1.714,
        -2.327,
        1.883,
      );
    case 'tejas':
      return ver(
        [2.532, 10.856, 12.638, x, 7.984, 0.929, 0.612, 0.513],
        [1.428, 9.586, 9.278, 22.341, 4.945, 10.777, 0.78, 0.621],
        0.612,
        1.62,
        2.631,
      );
  }
}
