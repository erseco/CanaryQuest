import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import type { Motivo } from '../sitios/estaca-plano';
const { smoothstep: s, clamp, lerp } = T.MathUtils;
const { sin, cos, hypot, max, min, abs } = Math;
function ajustar(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
export function seguirEstaca(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const lejos = s(alcance, 22.72, 53.01);
  const dique = s(p.x, 9.21, 15.87) * s(p.z, 2.482, 10.971);
  const altura = s(p.y, 0.62, 3.319);
  const costa = s(-p.x, 14.328, 22.151) * s(p.z, 6.618, 16.98);
  const llegada = s(-p.z, 11.76, 16.72) * s(p.x, 3.182, 9.762) * s(-lado, 0.173, 0.641);
  const radio = alcance * (0.679 + 0.072 * dique + 0.099 * altura - 0.076 * costa + 0.047 * lejos);
  const x = p.x + lado * radio,
    z = p.z + frente * radio;
  const delante = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const y = p.y + 1.072 - 0.74 * delante + 0.376 * llegada + 0.392 * altura + 0.36 * dique;
  // Elevar la cámara antes de cruzar el ferry, la marquesina o los
  // edificios escalonados. Se compensa la distancia con la lente.
  const sobre = (a: number, b: number, w: number, d: number) => {
    const u = clamp((a - p.x) * lado + (b - p.z) * frente, 0, radio);
    return (1 - s(max(abs(p.x + u * lado - a) - w, abs(p.z + u * frente - b) - d), 0, 3.33)) * s(u, 0.17, 4.341);
  };
  const cerca = max(
    0.555 * sobre(20.1, -19.64, 3.758, 7.912),
    0.475 * sobre(19.241, -8.97, 2.656, 3.973),
    0.587 * sobre(13.477, 18.442, 2.671, 8.314),
    0.289 * sobre(21.442, 14.946, 0.892, 28.77),
  );
  const ladera = s(-x, 25.652, 36.88) * s(50 - z, 0, 20);
  const casas = s(-x, 8.967, 20.33) * s(-z, 1.56, 14.527) + s(-z, 21.217, 32.752);
  const inclinacion = 0.627 + 0.243 * lejos - 0.221 * altura - 0.149 * llegada - 0.097 * dique + 0.083 * costa;
  const alto = max(
    y + radio * (inclinacion + cerca),
    6.731 + 24.961 * ladera,
    6.831 + 23.318 * s(-z, 23.28, 39.14),
    5.822 + 20.392 * s(-x, 16.125, 32.335) * s(-z, -8.713, 6.176),
    6.741 + 12.322 * casas + 2.746 * s(-x, 19, 24.5) * s(-z, 16, 20),
    8.931 * s(x, 12.832, 18.84) * s(-z, 4.2, 12.51),
  );
  const pendiente = (alto - y) / radio;
  ajustar(
    c,
    hypot(1, pendiente) *
      max(
        0.645 + 0.057 * min(pendiente, 2),
        clamp(c.aspect * 1.448, 0.73 + 0.124 * lejos, 1) * (0.898 - 0.117 * llegada - 0.084 * altura - 0.037 * dique),
      ),
  );
  c.position.set(x, alto, z);
  c.lookAt(p.x, y, p.z);
  return pendiente;
}

// Dos caras de cada parada. El movimiento lateral evita que el ojo
// atraviese el motivo durante el cambio de página del relato.
type Vista = [number, number, number, number, number, number, number, number];
type Par = [Vista, Vista, number, number, number];
const VISTAS: Record<Motivo, Par> = {
  dique: [
    [18.571, 3.907, 26.579, 13.191, 1.746, 19.616, 0.731, 0.67],
    [18.493, 1.526, 16.327, 16.153, 0.812, 17.093, 0.722, 0.545],
    0.712,
    0.639,
    1.164,
  ],
  muro: [
    [16.812, 1.84, 12.386, 21.072, 1.527, 10.516, 0.915, 0.873],
    [27.337, 4.28, 5.475, 22.312, 0.71, 12.013, 0.763, 0.698],
    -0.41,
    3.56,
    6.113,
  ],
  luces: [
    [10.043, 4.813, 11.685, 11.575, 1.18, 5.735, 0.669, 0.368],
    [6.931, 9.179, 57.612, 5.528, 1.406, 39.374, 0.687, 0.318],
    -9.61,
    -0.819,
    3.522,
  ],
  terminal: [
    [4.787, 5.467, -9.62, 18.383, 2.863, -18.233, 0.806, 0.571],
    [10.234, 7.67, -4.487, 19.375, 3.142, -10.65, 0.78, 0.599],
    -0.921,
    -0.883,
    1.017,
  ],
  mundi: [
    [15.753, 1.696, -18.559, 17.842, 1.44, -18.916, 0.914, 0.913],
    [12.122, 3.442, -17.692, 17.364, 2.258, -20.873, 0.738, 0.642],
    -0.679,
    -0.474,
    1.143,
  ],
  subida: [
    [-19.387, 9.583, -21.646, -0.915, 1.356, 0.274, 0.682, 0.477],
    [-12.372, 5.719, -14.654, -16.546, 4.529, -22.413, 0.667, 0.536],
    2.273,
    4.097,
    1.616,
  ],
  seco: [
    [-14.519, 2.645, 2.878, -11.646, 0.714, -0.036, 0.947, 0.663],
    [-5.954, 1.627, 2.37, -9.823, -0.212, 1.553, 0.782, 0.693],
    0.473,
    2.671,
    0.819,
  ],
  marina: [
    [6.738, 2.492, 4.237, 2.661, 0.694, -2.324, 0.736, 0.584],
    [7.71, 1.412, -4.227, 5.71, 0.737, -2.839, 1.22, 1.214],
    3.618,
    0.264,
    1.771,
  ],
  abrigo: [
    [4.37, 3.762, 9.714, 7.681, 1.442, 5.195, 0.86, 0.687],
    [5.312, 4.483, 8.446, -19.967, 1.03, 17.962, 0.913, 0.717],
    0.631,
    0.414,
    1.575,
  ],
  varadero: [
    [-15.186, 2.047, 17.83, -18.341, -0.535, 15.942, 0.802, 0.726],
    [-19.618, 1.634, 14.036, -13.615, -0.673, 13.01, 0.961, 0.852],
    0.294,
    1.397,
    1.258,
  ],
  balsas: [
    [-20.721, 1.926, 24.442, -13.304, -0.615, 23.701, 1.047, 0.87],
    [-22.121, 2.827, 21.8, 14.481, 1.081, 17.641, 1.014, 0.684],
    -0.166,
    1.814,
    0.482,
  ],
};
export function mirarEstaca(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const [a, b, x, z, h] = VISTAS[p.motivo as Motivo];
  const u = sin(giro),
    f = (1 - cos(giro)) / 2,
    v = (i: number) => lerp(a[i], b[i], f);
  if (p.motivo === 'marina' && p.vuelo?.amplitud !== undefined) {
    // Acompañamos al mismo ejemplar desde el este. Abrir la lente
    // al batir para que quepan las dos puntas en formato vertical.
    // La primera página mira las tablas. La segunda gira en torno al
    // ave incluso al interrumpir la transición con P o con un arrastre.
    const vuelo = p.vuelo.amplitud;
    const angulo = .507 * sin(giro - p.segunda);
    const lado = 1.955 - 1.082 * s(p.x, 6.46, 9.812) * s(p.z, 7.116, 10.77);
    const alto = 0.624 + 0.574 * vuelo,
      fondo = -1.571 - 1.035 * vuelo;
    ajustar(c, min(b[6], b[7] * c.aspect) * (1 - 0.332 * vuelo) * clamp(ampliacion, 0.8, 1.128));
    c.position.set(
      p.x + lado * cos(angulo) + fondo * sin(angulo),
      p.y + alto,
      p.z + fondo * cos(angulo) - lado * sin(angulo),
    );
    c.lookAt(p.x, p.y, p.z);
    return;
  }
  ajustar(c, min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.128));
  c.position.set(v(0) + x * u, v(1) + h * abs(u), v(2) + z * u);
  c.lookAt(v(3), v(4), v(5));
}
