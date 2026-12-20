import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep, clamp, lerp } = T.MathUtils;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}

/** Mantener la cabeza en cuadro al correr escaleras abajo. Al girar hacia
 * el mar, el ojo sube con la ladera sin alejarse aún más del viajero. */
export function seguirAzul(c: T.PerspectiveCamera, p: T.Vector3, pos: T.Vector3, alcance: number, frente: number, lado: number) {
  const brazo = alcance * 0.787;
  const x = p.x + brazo * lado,
    z = p.z + brazo * frente;
  const alto = smoothstep(z, 2.4, 25.7);
  const valle = 1 - smoothstep(z, 25, 48);
  const risco = smoothstep(x, 9, 21) * (1 - smoothstep(z, 19, 25));
  const retardo = Math.max(0, lado * (pos.x - p.x) + frente * (pos.z - p.z));
  const lejos = smoothstep(alcance, 20.78, 37);
  const baja = 1 - smoothstep(p.y, 2, 5.48);
  const mira = p.y + 0.915 + 0.693 * lejos - 0.527 * retardo - 0.67 * Math.max(0, p.y - pos.y);
  const y = Math.max(
    8.82,
    6.77 + alto * (14.46 + 6 * (1 - valle)) + 9.81 * risco * smoothstep(z, -4.46, 3.92),
    mira + brazo * (0.617 + 0.205 * lejos + 0.12 * baja + 0.176 * smoothstep(p.y, 3.8, 12.7)),
  );
  const pendiente = (y - mira) / brazo;
  const aspecto = clamp(c.aspect * 1.35, 0.636 + 0.186 * lejos, 1);
  // En vertical reservamos menos cielo para que se distinga al viajero en el mirador.
  const cielo = 0.175 * smoothstep(c.aspect, 0.46, 1.03);
  lente(c, Math.hypot(1, pendiente) * aspecto * (0.913 - cielo * smoothstep(p.y, 11, 15)));
  c.position.set(x, y, z);
  c.lookAt(p.x, mira, p.z);
  return pendiente;
}

type Vista = [number, number, number, number, number, number, number, number];

/** El texto de la segunda página y la posición del ojo avanzan juntos.
 * La oscilación lateral permite asomarse con las teclas de giro. */
export function mirarAzul(c: T.PerspectiveCamera, p: NonNullable<Rincon['detalle']>, giro: number, ampliacion: number) {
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
    case 'polar':
      return ver(
        [24.22, 17.264, 25.278, 23.763, 16.316, 20.723, 0.839, 0.589],
        [22.37, 16.935, 24.771, 22.37, 29.46, -12, 0.744, 0.889],
        0.382,
      );
    case 'vuelta':
      return ver(
        [4.017, 20.587, 27.437, 4.782, 6.372, 14.198, 0.533, 0.48],
        [3.647, 12.31, 20.732, 1.245, 11.967, 23.862, 0.778, 0.79],
        0.226,
      );
    case 'roque':
      return ver(
        [11.316, 7.994, 7.79, x, y, z, 0.888, 0.713],
        [8.571, 2.046, 0.969, 13.118, 2.635, -5.993, 0.801, 0.733],
        -0.916,
      );
    case 'tablas':
      return ver([8.279, 2.677, 2.235, x, y, z, 0.923, 0.928], [8.52, 5.664, 0.834, -3.491, 0.432, -4.983, 0.642, 0.657], 0.319);
    case 'mimbres':
      return ver([-7.8, 4.817, 5.456, x, y, z, 0.712, 0.586], [-7.3, 1.627, 0.264, -12.289, 1, -3.48, 1.05, 1.02], 0.522);
    case 'varas':
      return ver(
        [-10.839, 1.572, -1.029, -12.264, 1.203, -4.118, 0.815, 0.739],
        [-11.279, 1.529, -2.14, -11.999, 0.947, -3.487, 1.012, 0.992],
        0.344,
      );
    case 'arco':
      return ver(
        [-17.614, 2.277, 5.469, x, y - 0.12, z, 0.625, 0.514],
        [-20.536, 0.872, 1.785, -20.71, 1.219, -5.342, 0.452, 0.539],
        -0.538,
      );
  }
}
