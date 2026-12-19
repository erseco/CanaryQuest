import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { fichasMentidero } from './ficha';

const nogal = '#643830',
  miel = '#c07842',
  caoba = '#a14736',
  laton = '#e5a645',
  verde = '#1b675d',
  marfil = '#fff0c8';
const { sin, cos, PI } = Math;

/** Interior de ficción. La franja de óxido y los medios puntos de los
 * postigos continúan en la barra y las ventanas. La mesa se toca aparte. */
export function barMentidero(sala: T.Group, mesa: T.Group, premio: T.Group) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 18);
  const tacita = new T.CylinderGeometry(0.54, 0.42, 1, 18);
  const aro = new T.TorusGeometry(0.5, 0.089, 6, 16);
  const cafe = '#462b29',
    cielo = '#9bd3d9';
  // Suelo de mosaico y arrimadero de listones.
  p(nogal, 0, -0.17, 0, 8.35, 0.244, 6.426);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 9; j++) {
      const x = (i - 5.5) * 0.673,
        z = (j - 4) * 0.673;
      p((i + j) % 2 ? '#f1bc86' : '#ffdcac', x, -0.042, z, 0.665, 0.084, 0.665);
      if (i < 11 && j < 8) p(i % 3 === 0 ? caoba : verde, x + 0.336, 0.001, z + 0.336, 0.146, 0.006, 0.146, cubo, 0, PI / 4);
    }
  p(marfil, 0, 1.58, -3.104, 8.182, 3.226, 0.215);
  p(nogal, 0, 0.511, -2.957, 8.1, 1.06, 0.107);
  for (let i = -16; i <= 16; i++) p(i % 2 ? caoba : '#9e4c34', i * 0.244, 0.505, -2.896, 0.225, 0.935, 0.098);
  for (const l of [-1, 1]) {
    p(caoba, l * 4.039, 0.426, 0, 0.127, 0.953, 6.34);
    p(nogal, l * 4.039, 0.947, 0, 0.207, 0.089, 6.36);
    p('#df9b5b', l * 4.039, 0.863, 0, 0.166, 0.027, 6.346);
  }
  for (const v of [0.085, 1.042, 3.16]) p(nogal, 0, v, -2.941, 8.294, 0.129, 0.232);
  for (const x of [-3.938, -1.422, 1.414, 3.938]) p(miel, x, 2.073, -2.919, 0.108, 2.125, 0.205);
  // Vistas del caserío tras los montantes de abanico.
  for (const x of [-2.662, 2.637]) {
    p(nogal, x, 1.91, -2.925, 1.966, 1.668, 0.117);
    p(cielo, x, 1.872, -2.837, 1.771, 1.384, 0.048);
    p('#428075', x, 1.621, -2.795, 1.781, 0.758, 0.051);
    for (let k = 0; k < 6; k++) {
      const a = x - 0.739 + k * 0.287,
        b = 1.697 + 0.061 * sin(k * 2);
      p('#f3d9a1', a, b, -2.756, 0.261, 0.443, 0.071);
      p(caoba, a, b + 0.245, -2.748, 0.284, 0.068, 0.084);
      p(verde, a, b + 0.066, -2.714, 0.053, 0.092, 0.03);
    }
    for (const s of [-1, 1]) {
      p('#b7643b', x + s * 0.948, 1.879, -2.78, 0.254, 1.584, 0.101);
      for (let n = 0; n < 6; n++) p(nogal, x + s * 0.948, 1.318 + n * 0.221, -2.711, 0.176, 0.136, 0.04);
      p(nogal, x + s * 0.347, 1.75, -2.677, 0.063, 1.137, 0.061);
      p(marfil, x + s * 0.533, 2.62, -2.831, 0.853, 0.475, 0.057, cubo, 0, 0, -s * 0.55);
    }
    for (let i = -2; i <= 2; i++)
      p(nogal, x + 0.263 * i, 2.41 - 0.037 * i * i, -2.685, 0.068, 0.556, 0.071, cubo, 0, 0, -i * 0.571);
    p(nogal, x, 2.199, -2.685, 1.81, 0.092, 0.076);
    p(nogal, x, 1.112, -2.685, 2.25, 0.126, 0.426);
  }
  // Estante de tazas y café en grano.
  p('#422d2b', 0, 2.079, -2.848, 2.319, 1.791, 0.133);
  for (const s of [-1, 1]) p(miel, 1.176 * s, 2.092, -2.736, 0.122, 1.881, 0.447);
  for (let i = 0; i < 3; i++) {
    const y = 1.245 + i * 0.548;
    p(miel, 0, y, -2.736, 2.383, 0.094, 0.418);
    for (let k = 0; k < 6; k++) {
      const x = (k - 2.5) * 0.352;
      if (i === 2) {
        p(k % 2 ? '#5e3931' : '#843f30', x, y + 0.224, -2.686, 0.302, 0.366, 0.302, disco);
        p('#fbcc70', x, y + 0.436, -2.686, 0.31, 0.076, 0.31, disco);
        p('#ffeabe', x, y + 0.224, -2.535, 0.158, 0.146, 0.025);
        p(verde, x, y + 0.224, -2.511, 0.057, 0.092, 0.019, bola, 0, 0, -0.57);
      } else {
        p((k + i) % 2 ? verde : marfil, x, y + 0.179, -2.671, 0.253, 0.227, 0.259, tacita);
        p(laton, x, y + 0.274, -2.668, 0.284, 0.026, 0.284, disco);
        p(marfil, x + 0.117, y + 0.18, -2.674, 0.159, 0.178, 0.161, aro);
      }
    }
  }

  // Barra, máquina de palanca y una taza en el pase.
  function taza(x: number, y: number, z: number) {
    p(marfil, x, y + 0.021, z, 0.364, 0.044, 0.364, disco);
    p('#fdf4d5', x, y + 0.131, z, 0.222, 0.171, 0.222, tacita);
    p(cafe, x, y + 0.218, z, 0.199, 0.014, 0.199, disco);
    p('#be7444', x, y + 0.226, z, 0.151, 0.006, 0.151, disco);
    p(marfil, x + 0.126, y + 0.137, z, 0.111, 0.112, 0.104, aro);
    p(verde, x, y + 0.176, z, 0.237, 0.026, 0.237, disco);
    p(laton, x, y + 0.062, z + 0.133, 0.245, 0.023, 0.022, undefined, 0, 0.2);
  }
  p(nogal, -2.945, 0.431, -1.785, 2.284, 0.859, 1.072);
  p(miel, -2.945, 0.921, -1.785, 2.319, 0.15, 1.143);
  p(verde, -2.917, 0.42, 0.711, 2.055, 0.851, 0.582);
  for (let i = 0; i < 9; i++) {
    const x = -3.814 + i * 0.224;
    p('#338473', x, 0.417, 1.004, 0.204, 0.782, 0.088);
    p('#24685f', x, 0.477, 1.057, 0.145, 0.461, 0.021);
  }
  p(nogal, -2.917, 0.799, 0.71, 2.153, 0.146, 0.724);
  p(miel, -2.917, 0.899, 0.719, 2.144, 0.101, 0.733);
  p(laton, -2.917, 0.229, 1.151, 0.055, 2.023, 0.055, disco, 0, 0, PI / 2);
  for (const l of [-1, 1]) p(nogal, -2.917 + l * 0.92, 0.174, 1.137, 0.079, 0.261, 0.071);
  taza(-2.141, 0.963, 0.819);
  p('#bd6037', -3.432, 1.134, 0.706, 0.508, 0.388, 0.497, tacita);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    p(i % 2 ? '#508958' : '#81ac3f', -3.432 + 0.191 * sin(a), 1.497, 0.706 + 0.194 * cos(a), 0.171, 0.489, 0.144, bola, 0.764, a);
    if (i % 2) p('#f84756', -3.432 + 0.286 * sin(a), 1.688, 0.706 + 0.302 * cos(a), 0.158, 0.187, 0.134, bola);
  }
  p(cafe, -3.015, 1.02, -1.799, 1.512, 0.095, 0.796);
  p('#923933', -3.016, 1.406, -1.948, 1.425, 0.765, 0.489);
  p('#dd7444', -3.016, 1.767, -1.773, 1.472, 0.146, 0.865);
  p(laton, -3.016, 1.672, -1.375, 1.429, 0.075, 0.123);
  for (const s of [-1, 1]) {
    const x = -3.016 + s * 0.338;
    p('#9c8873', x, 1.568, -1.487, 0.228, 0.273, 0.227, disco);
    p(nogal, x, 1.48, -1.28, 0.074, 0.369, 0.073, disco, PI / 2);
    p(laton, x, 1.392, -1.487, 0.049, 0.156, 0.048, disco);
    p('#7dcecd', x, 2.046, -1.756, 0.338, 0.441, 0.338, tacita);
    p('#583a2e', x, 2.011, -1.731, 0.321, 0.294, 0.311, tacita);
    p(nogal, x, 2.291, -1.754, 0.393, 0.071, 0.392, disco);
    p(laton, x, 2.359, -1.754, 0.097, 0.097, 0.097, bola);
  }
  p('#f9efce', -3.016, 1.74, -1.303, 0.196, 0.064, 0.196, disco, PI / 2);
  p(nogal, -3.016, 1.748, -1.266, 0.019, 0.123, 0.018, cubo, 0, 0, 0.447);
  taza(-3.354, 1.068, -1.487);
  // Un reloj de pared y un plafón color miel.
  p(nogal, 0, 2.95, -2.527, 0.683, 0.11, 0.683, disco, PI / 2);
  p(marfil, 0, 2.95, -2.46, 0.545, 0.075, 0.545, disco, PI / 2);
  p(cafe, 0.038, 2.899, -2.407, 0.041, 0.197, 0.038, cubo, 0, 0, 0.642);
  p(cafe, -0.093, 2.99, -2.395, 0.031, 0.226, 0.041, cubo, 0, 0, 1.156);
  p('#624135', 2.52, 2.766, -1.421, 0.047, 1.026, 0.047, disco);
  p(verde, 2.52, 2.372, -1.421, 0.689, 0.357, 0.689, tacita, PI);
  p('#ffd975', 2.52, 2.228, -1.421, 0.682, 0.064, 0.682, disco);
  p('#fff4bd', 2.52, 2.18, -1.421, 0.285, 0.246, 0.278, bola);
  // Banco corrido bajo el ventanal. Las sillas se recogen al dejar la mesa.
  p(nogal, 2.532, 0.254, -2.662, 2.536, 0.448, 0.461);
  p('#b75835', 2.532, 0.49, -2.603, 2.602, 0.141, 0.533);
  p(miel, 2.532, 0.779, -2.776, 2.565, 0.414, 0.103, cubo, -0.119);
  for (const x of [1.759, 3.288]) {
    p('#406f67', x, 0.709, -2.57, 0.616, 0.446, 0.226, cubo, -0.353, 0, (x - 2.5) * 0.238);
    p('#e6ad58', x, 0.722, -2.447, 0.183, 0.181, 0.054, cubo, 0, 0, 0.766);
  }
  // Umbral con flecha hacia la plaza.
  p(verde, 0, 0.013, 2.681, 1.569, 0.044, 0.603);
  for (const s of [-1, 1]) p(marfil, 0.122 * s, 0.04, 2.681, 0.334, 0.021, 0.074, cubo, 0, s * 0.619);
  reunir(sala);
  const vahos: Array<T.Group> = [];
  for (let i = 0; i < 3; i++) {
    const brizna = new T.Group();
    p('#ffe4bd', 0, 0, 0, 0.026, 0.133, 0.026, bola, 0, 0, 0.264);
    reunir(brizna, false);
    sala.add(brizna);
    vahos.push(brizna);
  }
  // Tablero sobre el pie de hierro y dos taburetes.
  const x = 2.276,
    z = 0.317;
  for (const lado of [-1, 1]) {
    const b = z + lado * 0.813;
    p(nogal, x, 0.167, b, 0.078, 0.331, 0.078, disco);
    p(cafe, x, 0.04, b, 0.456, 0.078, 0.456, disco);
    p(miel, x, 0.368, b, 0.58, 0.145, 0.58, disco);
    p('#af4037', x, 0.431, b, 0.563, 0.119, 0.563, disco);
  }
  p('#383c40', x, 0.069, z, 1.354, 0.134, 1.354, disco);
  p('#253938', x, 0.411, z, 0.208, 0.789, 0.208, disco);
  p(laton, x, 0.173, z, 0.379, 0.094, 0.379, disco);
  p(nogal, x, 0.821, z, 2.239, 0.168, 1.854);
  p(miel, x, 0.917, z, 2.271, 0.071, 1.892);
  p(verde, x, 0.954, z, 2.106, 0.037, 1.735);
  for (const s of [-1, 1]) {
    p('#deb271', x + s * 1.013, 0.974, z, 0.021, 0.009, 1.68);
    p('#deb271', x, 0.974, z + s * 0.819, 2.028, 0.009, 0.021);
  }
  taza(x + 0.759, 0.976, z - 0.523);
  p('#512d25', x + 0.748, 1.018, z + 0.317, 0.355, 0.111, 0.695);
  for (let i = 0; i < 4; i++) p(marfil, x + 0.749, 1.091, z + 0.081 + i * 0.161, 0.264, 0.098, 0.129);
  reunir(mesa);
  const fichas = fichasMentidero();
  for (const [id, a, b, g] of [
    [66, -0.491, 0.029, 1.572],
    [26, -0.175, 0.029, 0],
    [24, 0.197, 0.029, 0],
    [34, 0.381, 0.275, 1.571],
    [13, -0.617, 0.47, -0.396],
    [44, -0.124, -0.507, -0.174],
  ]) {
    const f = fichas.hacer(id);
    f.position.set(x + a, 1.006, z + b);
    f.scale.setScalar(0.178);
    f.rotation.y = g;
    mesa.add(f);
  }
  const recuerdo = fichas.hacer(66);
  recuerdo.position.set(0.007, 1.598, -2.403);
  recuerdo.rotation.x = 1.289;
  recuerdo.scale.setScalar(0.411);
  premio.add(recuerdo);
  fichas.terminar();
  for (const geom of [disco, aro, tacita]) geom.dispose();
  function vapor(t: number) {
    for (const [i, v] of vahos.entries()) {
      const k = (t * 0.733 + i / 3) % 1;
      v.position.set(-2.148 + 0.048 * sin(t * 3.419 + 6 * k), 1.243 + 0.338 * k, 0.818);
      v.scale.setScalar(0.133 + sin(PI * k));
      v.rotation.z = 0.294 * cos(t * 4.86 + 3 * k);
    }
  }
  vapor(0.271);
  return vapor;
}
