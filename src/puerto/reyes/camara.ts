import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
const { smoothstep: suave, lerp, clamp } = T.MathUtils;
const { min, max, cos, sin, abs, hypot } = Math;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
export function seguirReyes(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const brazo = alcance * 0.721;
  const x = p.x + brazo * lado,
    z = p.z + brazo * frente;
  const delante = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const lejos = suave(alcance, 21, 39);
  const nave = suave(frente, 0.631, 0.958) * (1 - suave(hypot(p.x, p.z - 6.519), 1.81, 10.177));
  // Al entrar por el arco, abrir el campo antes de levantar la mirada.
  // El campanario y los pies comparten el encuadre durante la carrera.
  const cerca = 1 - suave(alcance, 15, 30);
  const mirar = p.y + 1.16 + 0.68 * lejos + (2.396 - 1.042 * cerca) * nave - 0.546 * delante - 0.62 * max(0, p.y - pos.y);
  // Subir de forma gradual por fuera de las tapias, sin cortar el
  // campanario al girar por el callejón del costado.
  const techo = 1 - suave(max(abs(x) - 4.21, abs(z + 8.41) - 9.16), 0.24, 5.25);
  const torre = 1 - suave(hypot(x - 3.464, z + 1.18), 1.71, 6.667);
  const ladera = suave(-x, 15, 28) * suave(-z, 1, 16);
  const muros = 10.76 * suave(-z, 39, 54);
  const alto = max(8.151 + 1.76 * suave(-z, 13, 28) + 2.831 * ladera + muros, 9.239 * techo + 3.517 * torre);
  const y = max(alto, mirar + brazo * (0.685 + 0.218 * lejos - 0.257 * nave));
  const inclinacion = (y - mirar) / brazo;
  const vertical = clamp(c.aspect * 1.38, 0.656 + 0.246 * suave(alcance, 15.55, 33), 1);
  lente(c, hypot(1, inclinacion) * vertical * (0.849 - (0.242 + 0.144 * cerca) * nave));
  c.position.set(x, y, z);
  c.lookAt(p.x, mirar, p.z);
  return inclinacion;
}

type Vista = [number, number, number, number, number, number, number, number];
export function mirarReyes(c: T.PerspectiveCamera, p: NonNullable<Rincon['detalle']>, giro: number, ampliacion: number) {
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
    case 'tabobo': {
      const vuelo = p.vuelo?.amplitud ?? 0;
      const r = 1.854 + 1.036 * vuelo;
      const giroLateral = 0.395 * sin(giro) + 0.067;
      lente(c, min(1.476 - 0.433 * vuelo, c.aspect * (1.164 - 0.119 * vuelo)) * clamp(ampliacion, 0.8, 1.116));
      const centro = y - 0.066 * vuelo;
      c.position.set(x + r * sin(giroLateral), centro + 0.496 + vuelo * 0.413, z - r * cos(giroLateral));
      c.lookAt(x, centro, z);
      return;
    }
    case 'fachada':
      return ver(
        [-0.578, 4.563, 8.911, 0.271, 6.236, -0.516, 0.489, 0.51],
        [-2.881, 3.966, 5.655, 0, 4.045, 0.067, 0.807, 0.711],
        0.951,
      );
    case 'bronces':
      return ver(
        [9.127, 7.138, 4.043, x, 8.398, z, 0.509, 0.576],
        [7.363, 8.362, -0.969, 3.471, 8.321, -1.194, 0.89, 0.728],
        0.49,
        0.491,
      );
    case 'alero':
      return ver(
        [7.152, 8.578, -7.849, x, 6.811, z, 0.963, 0.775],
        [6.774, 12.784, -3.775, -1.427, 6.318, -11.597, 0.716, 0.602],
        0.614,
        0,
        0.437,
      );
    case 'bejeques':
      return ver(
        [-0.271, 4.173, 5.38, x, y, z, 0.926, 0.724],
        [-1.956, 3.771, 6.671, -2.678, 3.348, 7.536, 1.078, 0.971],
        0.159,
        0.18,
      );
    case 'arco':
      return ver(
        [0.133, 4.076, 17.741, x, 4.349, z, 0.721, 0.51],
        [-4.747, 6.487, 9.986, 0.214, 2.088, 19.584, 0.682, 0.654],
        -1.128,
        2.81,
        1.57,
      );
    case 'caracol':
      return ver(
        [-23.781, 5.663, 4.914, x, y, z, 0.746, 0.554],
        [-27.674, 4.721, 1.683, -26.321, 4.812, -2.767, 1.076, 0.717],
        0.11,
        0.681,
      );
    case 'piedra':
      return ver(
        [-0.283, 6.296, -26.373, x, 5.673, z, 0.877, 0.748],
        [-2.556, 7.758, -29.981, -2.613, 5.629, -13.75, 0.842, 0.733],
        1.641,
        0.482,
        0.724,
      );
    case 'cancela':
      return ver(
        [0.471, 7.584, -37.918, x, y, z, 0.778, 0.604],
        [-0.31, 8.842, -37.556, 0.191, 6.792, -46.917, 0.841, 0.71],
        1.113,
        -0.137,
        0.529,
      );
  }
}
