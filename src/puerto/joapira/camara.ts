import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import { TORRE } from '../sitios/joapira-plano';
const { smoothstep, clamp, lerp } = T.MathUtils;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}

/** Mantener los dos callejones visibles al pasar por detrás de la iglesia
 * y levantar el brazo antes de alcanzar la cubierta o la cumbre. */
export function seguirJoapira(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const largo = alcance * 0.823;
  // Ante el paredón oriental y la cumbre, el zoom lejano abre el campo
  // de visión en vez de seguir alejándose a través del risco.
  const limite = Math.min((29 - p.x - 0.21 * p.z) / Math.max(0.1, lado + 0.21 * frente), (42 - p.z) / Math.max(0.1, frente));
  const paso = largo - limite + 5;
  const brazo = paso > 0 ? limite - 5 + 5 * Math.tanh(paso / 5) : largo;
  const x = p.x + lado * brazo,
    z = p.z + frente * brazo;
  const lejos = smoothstep(alcance, 21, 39);
  const llegada =
    (1 - smoothstep(Math.hypot(p.x - 5.42, p.z - 8.53), 1, 8.7)) *
    smoothstep(lado * 0.72 + frente * 0.694, 0.78, 0.994) *
    (1 - lejos);
  const escalera = smoothstep(-p.x, 14, 20) * (1 - smoothstep(-p.z, 25, 30));
  // Compensar el retraso del seguimiento durante una carrera cuesta abajo.
  const atraso = Math.max(0, lado * (pos.x - p.x) + frente * (pos.z - p.z));
  const mira = p.y + lerp(1.003 + 0.025 * (alcance - 18), 1.977, llegada) - 0.512 * atraso - 0.69 * Math.max(0, p.y - pos.y);
  const iglesia = 1 - smoothstep(Math.max(Math.abs(x + 6) - 6.2, Math.abs(z - 0.72) - 10.85), 0, 4.7);
  const cono = 1 - smoothstep(Math.hypot((x + 25.4) * 0.926, z + 31.42), 6.9, 24.5);
  const torre = 1 - smoothstep(Math.hypot(x - TORRE.x, z - TORRE.z), 4.3, 9.12);
  const sur = smoothstep(z, 18.77, 22.64) * (1 - smoothstep(Math.abs(x + 3), 24, 32));
  const y = Math.max(
    7.78 + 1.93 * sur,
    10.72 * iglesia,
    12.6 * cono,
    20.53 * torre,
    mira + (lerp(0.524, 0.291, llegada) + 0.221 * escalera + 0.226 * lejos) * largo,
  );
  const pendiente = (y - mira) / brazo;
  const realce = 1 + 0.68 * smoothstep(pendiente, 1.18, 2.44) * lejos;
  lente(
    c,
    realce *
      Math.hypot(1, pendiente) *
      (brazo / largo) *
      clamp(c.aspect * 1.35, 0.565 + 0.332 * lejos, 1) *
      lerp(0.981, 0.778, llegada),
  );
  c.position.set(x, y, z);
  c.lookAt(p.x, mira, p.z);
  return pendiente;
}

type Vista = [number, number, number, number, number, number, number, number];

/** El texto de la segunda página y la posición del ojo avanzan juntos.
 * La oscilación lateral permite asomarse con las teclas de giro. */
export function mirarJoapira(c: T.PerspectiveCamera, p: NonNullable<Rincon['detalle']>, giro: number, ampliacion: number) {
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
    case 'portada':
      return ver(
        [-5.01, 2.745, 22.603, -6, 4.214, 11, 0.647, 0.543],
        [-6.72, 4.245, 15.542, x, 4.003, z, 1.273, 1.185],
        1.22,
      );
    case 'manantial':
      return ver(
        [15.617, 3.677, 5.776, -1.85, 3.511, -5.063, 0.715, 0.731],
        [10.523, 2.304, 3.682, x, 1.396, z, 0.814, 0.751],
        1.17,
      );
    case 'costado':
      return ver(
        [5.82, 1.76, 2.02, 0.022, 1.742, 3.895, 1.005, 1.067],
        [6.171, 3.206, 13.821, 0.04, 3.123, 10.769, 0.859, 0.932],
        0.9,
      );
    case 'arena':
      return ver(
        [15.047, 5.977, -13.183, x, 1.038, z, 0.59, 0.483],
        [4.017, 10.16, -21.985, 7.3, 0.12, -17.817, 0.794, 0.866],
        0.965,
      );
    case 'falda':
      return ver(
        [-9.7, 2.073, -12.18, -22.87, 4.13, -13.993, 0.795, 0.788],
        [-30.61, 14.427, -15.27, -7.886, 4.149, 0.672, 0.926, 0.867],
        0,
        -0.897,
      );
    case 'esquinas':
      return ver(
        [-20.126, 11.02, -18.96, x, y + 0.224, z, 0.862, 0.936],
        [-25.496, 16.213, -28.358, x, 15.897, z, 1.111, 1.248],
        1.133,
      );
    case 'golfo': {
      // Barrido por el este, desde las cubiertas hasta las fincas del valle.
      const a = 0.608 + 2.422 * f;
      const ox = -21.292 + 0.37 * u,
        oz = -35.235;
      const tx = ox + 24 * Math.sin(a),
        tz = oz + 24 * Math.cos(a);
      return ver([ox, 14.645, oz, tx, 6.359, tz, 0.712, 0.996], [ox, 11.647, oz, tx, 4.49, tz, 0.752, 1.194]);
    }
  }
}
