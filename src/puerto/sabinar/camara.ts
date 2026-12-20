import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep, clamp, lerp } = T.MathUtils;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
export function seguirSabinar(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const brazo = alcance * 0.654;
  const x = p.x + brazo * lado,
    z = p.z + brazo * frente;
  const retardo = Math.max(0, lado * (pos.x - p.x) + frente * (pos.z - p.z));
  const lejos = smoothstep(alcance, 20.78, 37);
  const sabina =
    smoothstep(lado, 0.318, 0.727) *
    smoothstep(frente, 0.38, 0.629) *
    (1 - smoothstep(Math.hypot(p.x - 7.47, p.z - 7.39), 1.2, 6.12));
  const mira = p.y + 0.942 + 0.693 * lejos + 1.113 * sabina - 0.527 * retardo - 0.67 * Math.max(0, p.y - pos.y);
  const altoSur = 1.77 * smoothstep(z, 33.511, 38.436);
  const y = Math.max(8.13 + altoSur, mira + brazo * (0.684 + 0.191 * lejos - 0.116 * sabina));
  const pendiente = (y - mira) / brazo;
  lente(c, Math.hypot(1, pendiente) * clamp(c.aspect * 1.35, 0.67 + 0.178 * lejos, 1) * (0.906 - 0.146 * sabina));
  c.position.set(x, y, z);
  c.lookAt(p.x, mira, p.z);
  return pendiente;
}
type Vista = [number, number, number, number, number, number, number, number];
export function mirarSabinar(c: T.PerspectiveCamera, p: NonNullable<Rincon['detalle']>, giro: number, ampliacion: number) {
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
    case 'sabina':
      return ver(
        [8.073, 4.79, 6.717, x, 3.951, z, 0.935, 0.754],
        [5.28, 3.627, 4.181, 0.348, 3.784, -0.01, 1.038, 0.786],
        0.675,
        -0.68,
      );
    case 'cuerda':
      return ver(
        [8.837, 4.326, 1.89, 4.54, 2.831, -1.69, 0.975, 0.781],
        [6.459, 4.264, 0.178, 1.547, 2.644, -0.887, 1.115, 0.924],
        0.12,
        0.728,
      );
    case 'tocon':
      return ver(
        [-0.329, 4.67, -7.166, 0.429, 3.431, -0.873, 0.935, 0.837],
        [0.648, 3.773, -4.824, -0.133, 2.821, -1.431, 1.1, 0.927],
        0.872,
      );
    case 'pastos':
      return ver(
        [-4.72, 3.59, -11.943, x, 2.824, z, 0.943, 0.812],
        [-4.8, 4.445, -9.873, -10.4, 2.751, -13.983, 0.837, 0.594],
        0.516,
      );
    case 'mar': {
      // Girar sobre el mismo balcón, sin cortar por el centro de la loma.
      const a = 2.97 * f - 0.213;
      lente(c, Math.min(0.671, 0.618 * c.aspect) * clamp(ampliacion, 0.8, 1.128));
      c.position.set(-21.412 + 2.047 * Math.cos(a), 3.431 + 1.83 * f, -10.41 + 1.69 * Math.sin(a));
      c.lookAt(-21.412 - 14 * Math.cos(a), 2.693 - 0.813 * f, -10.41 - 14 * Math.sin(a));
      return;
    }
    case 'ave':
      return ver(
        [x + 0.655, 3.153, z + 2.148, x, y, z, 1.034, 0.974],
        [x - 0.432, 2.811, z + 1.316, x, y - 0.048, z, 0.925, 0.804],
        0.181,
        0.23,
      );
    case 'abrigo':
      return ver(
        [21.68, 6.089, 5.485, x, 4.723, z, 0.934, 0.968],
        [14.838, 5.392, 0.381, x, 5.17, z, 0.948, 0.846],
        0.571,
        0.444,
      );
  }
}
