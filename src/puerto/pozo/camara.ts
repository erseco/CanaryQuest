import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep: suave, lerp, clamp } = T.MathUtils;
const { min, max, cos, sin, abs, hypot } = Math;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}

/** Al entrar, enseñar el balneario con la calle que baja al mar. En los
 * callejones se eleva la cámara para que se pueda ver la próxima esquina. */
export function seguirPozo(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const llegada =
    suave(p.z, 11.44, 17.563) * suave(-p.x, 4.466, 10.579) * suave(lado, 0.195, 0.607) * suave(frente, 0.336, 0.771);
  const alta = suave(alcance, 22.31, 46);
  const mar = suave(frente, 0.23, 0.844) * (1 - suave(p.z, -4.41, 4.134));
  const callejon = suave(p.z, 8.558, 13.276) * suave(p.x, 9.414, 16.829);
  const bajo = 1 - suave(p.y, 2.38, 4.156);
  const delante = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const centro =
    p.y + 1.182 + 1.254 * llegada + 0.639 * mar + 0.237 * alta - 0.675 * delante - 0.623 * max(0, p.y - pos.y);
  const brazo = alcance * (0.694 + 0.226 * llegada - 0.13 * bajo);
  const x = p.x + brazo * lado,
    z = p.z + brazo * frente;
  const hotel = 1 - suave(max(abs(x + 26.106) - 9.832, abs(z - 8.55) - 5.988), 0, 6.263);
  const casas = suave(x, -2.631, 2.543) * suave(z, 5.379, 10.544) * (1 - suave(x, 39.997, 45.965));
  const ladera = suave(z, 24.34, 32.44);
  const y = max(
    6.27 + 15.845 * suave(z, 24.431, 42.37) + 40.991 * suave(z, 41.473, 61.68),
    7.24 +
      max(
        2.842 * suave(z, 2.526, 4.987),
        8.621 * hotel,
        5.839 * casas,
        7.648 * ladera + 5.33 * suave(z, 33.311, 46.733),
      ),
    centro + brazo * (0.649 + 0.317 * alta + 0.341 * callejon + 0.147 * bajo - 0.173 * mar - 0.089 * llegada),
  );
  const pendiente = (y - centro) / brazo;
  const vertical = clamp(c.aspect * 1.358, 0.673 + 0.138 * alta, 1);
  lente(c, hypot(1, pendiente) * vertical * (0.873 - 0.191 * llegada - 0.083 * mar - 0.093 * bajo));
  c.position.set(x, y, z);
  c.lookAt(p.x, centro, p.z);
  return pendiente;
}

type Vista = [number, number, number, number, number, number, number, number];
export function mirarPozo(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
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
    case 'hotel':
      return ver(
        [-6.008, 10.177, 15.284, -20.414, 9.834, 8.744, 0.771, 0.684],
        [-12.337, 20.355, 29.3, -25.234, 9.784, 14.148, 0.831, 0.649],
        5.14,
        2.188,
        1.442,
      );
    case 'callaos':
      return ver(
        [1.397, 7.863, -1.676, x, y, z, 1.046, 0.907],
        [-11.408, 10.317, -11.019, 1.853, 4.154, -1.798, 0.777, 0.512],
        -3.757,
        3.519,
        2.343,
      );
    case 'gorames':
      return ver(
        [-7.149, 6.939, -7.422, -12.842, 3.537, -13.492, 0.817, 0.694],
        [-9.735, 6.84, -9.873, 7.575, 3.372, -3.872, 1.131, 0.867],
        -0.856,
        -1.46,
        1.613,
      );
    case 'brocal':
      return ver(
        [7.453, 5.8, 2.308, x, 3.584, z, 0.693, 0.786],
        [11.113, 4.449, 0.373, 10.74, 4.099, -2.081, 1.13, 1.351],
        -0.303,
        0.198,
        0.566,
      );
    case 'abrigo':
      return ver(
        [11.803, 4.033, -5.881, 14.308, 3.324, -0.528, 0.911, 0.731],
        [14.13, 5.756, -5.472, 40.758, 4.251, -8.512, 1.313, 0.852],
        -1.281,
        -0.143,
        1.958,
      );
    case 'rosa':
      return ver(
        [-1.923, 9.863, 9.731, 6.523, 8.38, 14.281, 0.719, 0.625],
        [4.156, 8.229, 6.466, 8.212, 7.471, 12.803, 0.662, 0.589],
        -1.618,
        -1.456,
        1.277,
      );
    case 'horno':
      return ver(
        [15.553, 8.149, 5.963, x, 6.933, z, 0.914, 0.982],
        [18.777, 9.142, 3.995, x, 7.063, z, 1.033, 1.065],
        -0.188,
        1.681,
        0.967,
      );
    case 'pocetas':
      return ver(
        [24.913, 9.223, 7.559, x, y, z, 0.852, 0.617],
        [21.094, 7.664, 5.234, 22.223, 6.543, 3.135, 1.116, 1.017],
        0.342,
        -0.656,
        0.239,
      );
    case 'arco':
      return ver(
        [24.146, 7.539, 6.378, 25.145, 7.617, 11.052, 0.851, 0.816],
        [26.904, 7.89, 6.886, 33.131, 7.231, 10.821, 0.73, 0.573],
        1.111,
        -0.451,
        0.666,
      );
    case 'palos':
      return ver(
        [37.123, 6.856, -2.649, 43.56, 4.458, -9.046, 0.745, 0.579],
        [43.318, 10.536, -6.385, 18.818, 6.663, 7.656, 0.768, 0.539],
        -0.452,
        2.052,
        0.637,
      );
  }
}
