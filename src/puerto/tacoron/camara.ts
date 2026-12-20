import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep: s, clamp, lerp } = T.MathUtils;
const { sin, cos, hypot, abs, max, min } = Math;
function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
/** La vista de llegada enseña la curva, la bajada y el borde del agua.
 * En las veredas gana altura al pasar detrás de los sombrajos. */
export function seguirTacoron(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const llegada = s(-p.z, 27, 32) * s(p.x, 2.1, 8.52) * s(-frente, 0.235, 0.782);
  const lejos = s(alcance, 22.64, 51);
  const bajo = 1 - s(p.y, 0.731, 4.528);
  const borde = s(-frente, 0.377, 0.896) * s(p.z, 11.917, 16.477);
  const delante = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const centro = p.y + 1.116 + 0.389 * llegada + 0.827 * borde - 0.747 * delante - 0.62 * max(0, p.y - pos.y);
  const postal = llegada * (1 - s(alcance, 19.18, 27.01)) * s(c.aspect, 0.45, 1.16);
  const brazo = alcance * (0.692 + 0.17 * postal - 0.134 * bajo);
  const x = p.x + brazo * lado,
    z = p.z + brazo * frente;
  const techo = (a: number, b: number, w: number, d: number) => 1 - s(max(abs(x - a) - w, abs(z - b) - d), 0, 3.911);
  const sombra = techo(0, 2.449, 5.888, 2.66);
  const quiosco = techo(-4.451, -16.266, 4.511, 3.28);
  const farallon = s(-x, 22.92, 55.85) * s(-z, -8.112, 26.236);
  const ladera = s(x, 24.186, 46.13) * s(-z, -18.761, 15.629);
  // Mantener también por debajo de la línea de mirada el rótulo del
  // mirador al bajar por la última curva, y ambos aleros al cruzar el ramal.
  const tramo = (a: number, b: number, w: number, h: number) => {
    const f = clamp((a - p.x) * lado + (b - p.z) * frente, 0, brazo);
    const cerca = max(abs(p.x + f * lado - a) - w, abs(p.z + f * frente - b) - h);
    return (1 - s(cerca, 0.614, 3.519)) * s(f, 0, 4.234);
  };
  const escalera = tramo(6.009, -29.52, 1.37, 0.849) * s(-p.z, 11.43, 17.33);
  const tejado = max(tramo(-3.283, -16.419, 3.631, 2.822), tramo(0, 2.46, 6.296, 2.73));
  const y = max(
    4.93 + 4.317 * s(-z, -11.845, 5.238) + 4.82 * s(-z, 8.41, 31.316) + 25.873 * s(-z, 38.421, 74.446),
    11.545 * sombra,
    15.384 * quiosco,
    34.215 * farallon,
    37.872 * s(-x, 13.221, 23.625) * s(-z, 15.184, 44.318),
    36.494 * ladera,
    centro +
      brazo *
        (0.687 + 0.16 * bajo + 0.264 * lejos - 0.248 * llegada - 0.17 * borde + max(0.394 * escalera, 0.293 * tejado)),
  );
  const pendiente = (y - centro) / brazo;
  lente(
    c,
    hypot(1, pendiente) *
      clamp(c.aspect * 1.35, 0.677 + 0.108 * lejos, 1) *
      (0.884 - 0.197 * postal - 0.09 * borde - 0.082 * bajo),
  );
  c.position.set(x, y, z);
  c.lookAt(p.x, centro, p.z);
  return pendiente;
}

type Vista = [number, number, number, number, number, number, number, number];
export function mirarTacoron(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const f = (1 - cos(giro)) / 2,
    u = sin(giro);
  const ver = (a: Vista, b: Vista, dx = 0, dz = 0, dy = 0) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.128));
    c.position.set(v(0) + dx * u, v(1) + dy * abs(u), v(2) + dz * u);
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'mirador':
      return ver(
        [13.351, 15.69, -36.154, 5.719, 12.554, -27.529, 0.649, 0.569],
        [9.764, 14.31, -28.744, -45.631, 12.548, -15.841, 1.096, 1.147],
        2.171,
        -1.175,
        1.732,
      );
    case 'quiosco':
      return ver(
        [-0.391, 8.741, -22.474, -4.556, 7.625, -16.558, 0.692, 0.652],
        [0.345, 11.627, -18.077, 1.93, 5.531, -10.567, 0.793, 0.674],
        0.536,
        -1.875,
        1.218,
      );
    case 'dos':
      return ver(
        [4.122, 21.852, -13.141, -0.78, 0.813, 12.517, 0.785, 0.642],
        [12.56, 22.799, -0.29, -3.753, 1.427, 10.264, 0.741, 0.582],
        4.337,
        4.218,
        2.546,
      );
    case 'sombra':
      return ver(
        [0.511, 4.824, 1.625, x, y, z, 0.891, 0.688],
        [-0.377, 5.005, 3.434, -0.498, 3.98, 7.448, 0.748, 0.764],
        0.391,
        -0.683,
        0.172,
      );
    case 'cuerda':
      return ver(
        [-10.487, 5.412, 4.622, -12.497, 2.986, 2.667, 0.863, 0.781],
        [-13.201, 4.635, 5.516, -9.984, 2.818, 2.16, 0.858, 0.69],
        -0.601,
        -1.015,
        0.491,
      );
    case 'calmas':
      return ver(
        [-11.58, 2.315, 19.01, x, y, z, 1.133, 1.038],
        [-9.332, 5.847, 19.49, -12.912, 0.427, 17.94, 0.941, 0.749],
        0.65,
        0.673,
        1.226,
      );
    case 'paso':
      return ver(
        [-4.897, 2.119, 17.558, x, -0.032, z, 0.741, 0.765],
        [-6.411, 4.71, 18.759, -11.464, 0.071, 23.676, 0.766, 0.832],
        1.466,
        -0.484,
        0.956,
      );
    case 'guincho': {
      const a = 2.267 + giro;
      const alto = s(y, 0.291, 5.721);
      const r = 2.883 + 0.851 * (1 - alto);
      const acercar = 1 - 0.371 * (1 - (p.vuelo?.amplitud ?? 1));
      lente(c, (min(0.878, c.aspect * 0.882) * clamp(ampliacion, 0.8, 1.116)) / acercar);
      const cx = x + r * sin(a),
        cz = z + r * cos(a);
      // Al girar junto al agua, pasar por encima de la baranda de levante.
      const borde = s(cx, 3.54, 5.305) * (1 - s(abs(cz - 18.059), 1.221, 3.714));
      const paso = s(x, 1.687, 4.274) * (1 - s(abs(z - 18.25), 1.118, 3.71)) * s(cx, 3.213, 5.692);
      c.position.set(cx, max(0.393, y + 2.063 - 2.329 * alto, 2.377 * borde, 3.194 * paso), cz);
      c.lookAt(x, y + 0.128, z);
      return;
    }
    case 'punta':
      return ver(
        [0.329, 6.019, 4.762, -0.024, 1.87, 14.577, 0.744, 0.663],
        [0.163, 7.631, 6.36, 8.957, 0.6, 15.335, 0.853, 0.652],
        1.383,
        0.244,
        0.658,
      );
    case 'banco':
      return ver(
        [7.226, 3.245, 15.558, 3.589, -1.051, 18.318, 0.929, 0.786],
        [-6.43, 4.573, 17.637, 5.723, 0.054, 17.952, 0.874, 0.736],
        0.635,
        2.216,
        1.595,
      );
    case 'lapillas':
      return ver(
        [10.887, 2.351, 18.238, 23.041, 1.518, 19.472, 0.784, 0.813],
        [13.348, 9.183, 20.626, 22.573, 1.186, 15.265, 0.848, 0.604],
        0.278,
        1.421,
        0.945,
      );
  }
}
