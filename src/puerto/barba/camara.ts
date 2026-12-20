import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import { INICIO } from '../sitios/barba-plano';
const { clamp, smoothstep, lerp } = T.MathUtils;
const { sin, cos, hypot, max, abs } = Math;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}

/** Al salir del pueblo se baja la mirada para ver el siguiente recodo.
 * En las calles se alza según la fila de azoteas que quede por delante. */
export function seguirBarba(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const largo = alcance * 0.824;
  const lejos = smoothstep(alcance, 22, 44);
  const centro = smoothstep(p.x, -29, -10) * (1 - smoothstep(p.x, 30, 39)) * smoothstep(-p.z, 1, 7.44);
  const alto = smoothstep(-p.x, 20, 33) * (1 - smoothstep(-p.x, 66, 79));
  const abrir =
    (1 - smoothstep(hypot(p.x - INICIO.x, p.z - INICIO.z), 0.182, 6.1)) *
    smoothstep(lado * 0.4 + frente * 0.916, 0.762, 0.993) *
    (1 - lejos);
  const x = p.x + lado * largo,
    z = p.z + frente * largo;
  const atraso = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const mira = p.y + lerp(1.047 + 0.018 * (alcance - 18), 1.782, abrir) - 0.47 * atraso - 0.69 * max(p.y - pos.y, 0);
  const riscos = smoothstep(-z, 16, 43) * (1 - smoothstep(x, -15, 4));
  const norte = smoothstep(-z, 31, 53) * smoothstep(x, -28, 3);
  const despeje = smoothstep(-z, 1, 6.69) * smoothstep(x, -26, -17) * (1 - smoothstep(x, 31.72, 39));
  const inclinacion = 0.472 + 0.36 * centro + 0.231 * alto + 0.229 * lejos - 0.166 * abrir;
  const y = max(mira + largo * inclinacion, 5.97 + 1.06 * despeje + 10.66 * riscos + 10.26 * norte);
  const pendiente = (y - mira) / largo;
  lente(c, hypot(1, pendiente) * clamp(c.aspect * 1.418, 0.579 + 0.251 * lejos, 1) * lerp(0.982, 0.741, abrir));
  c.position.set(x, y, z);
  c.lookAt(p.x, mira, p.z);
  return pendiente;
}

type Vista = [number, number, number, number, number, number, number, number];

/** De la vista de conjunto al detalle que menciona la segunda página. */
export function mirarBarba(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const f = (1 - cos(giro)) * 0.5,
    u = sin(giro);
  const ver = (a: Vista, b: Vista, dx = 0.831, dz = 0.34, alzar = 0) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, Math.min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.128));
    c.position.set(v(0) + dx * u, v(1) + alzar * abs(u), v(2) + dz * u);
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'ladrillos':
      return ver(
        [-104.46, 3.892, 2.52, x, y, z, 0.811, 0.688],
        [-104.54, 5.78, 1.931, -94.6, 1.43, -3.14, 0.77, 0.71],
        0.98,
        0.49,
      );
    case 'pozo':
      return ver(
        [-81.5, 2.946, -3.01, x, -1.03, z, 0.721, 0.66],
        [-78.63, 0.885, -0.668, x, -1.16, z, 1.08, 1.251],
        0.645,
        -0.244,
      );
    case 'conejos':
      return ver(
        [-59.03, 4.027, 6.714, -51.67, 0.02, 0.87, 0.725, 0.646],
        [-52.17, 6.884, 10.185, -45.772, 1.921, -3.665, 0.703, 0.721],
        1.61,
        0.37,
      );
    case 'calera':
      return ver(
        [-25.13, 4.437, -5.75, x, y, z, 0.726, 0.697],
        [-29.9, 6.581, 0.32, -34.541, 2.41, -5.25, 0.592, 0.603],
        0.642,
        0.439,
        0.735,
      );
    case 'aljibe':
      return ver(
        [-16.5, 4.991, -2.62, -21.13, 1.286, -9.991, 0.694, 0.682],
        [-22.89, 2.646, -5.646, x, y, z, 1.056, 0.937],
        0.789,
        0.52,
      );
    case 'jardin':
      return ver(
        [-2.744, 2.718, 2.042, x, y, z, 0.815, 0.76],
        [3.57, 2.112, -2.121, 1.083, 1.337, -6.67, 0.831, 0.769],
        0.722,
        0.717,
      );
    case 'escuela':
      return ver(
        [1.029, 3.947, -12.751, 1.687, 1.829, -16.552, 0.543, 0.427],
        [1.68, 1.988, -13.141, x, y, z, 0.926, 0.611],
        0.512,
        0.039,
        0.384,
      );
    case 'playa':
      return ver(
        [-6.39, 4.78, 8.94, 4.16, 0.464, -1.36, 0.651, 0.571],
        [1.998, 1.923, 7.856, x, y, z, 1.093, 0.94],
        1.37,
        0.497,
      );
    case 'gradas':
      return ver(
        [5.19, 3.834, 7.13, 11.38, -0.498, 6.483, 0.804, 0.617],
        [8.056, 1.764, 1.426, x, y, z, 0.912, 0.866],
        0.271,
        1.064,
      );
    case 'dique':
      return ver(
        [14.847, 7.761, 16.912, x, y, z, 0.764, 0.698],
        [18.512, 2.076, 4.516, 22.641, 0.557, 14.864, 0.751, 0.751],
        1.31,
        0.895,
        2.272,
      );
  }
}
