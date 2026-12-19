import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const agua = '#368b87',
  azulejo = '#246879',
  menta = '#7bcab1',
  blanco = '#fff0c8',
  mango = '#f3ae36',
  pino = '#d2904e',
  teja = '#c85b3f',
  rojo = '#b5352c',
  barro = '#9e4b33',
  nogal = '#67332c',
  hierro = '#313f49';
const { PI, sin, cos } = Math;

/** El pase de la cocina mira a la plaza. Cada grupo reúne las piezas
 * que se mueven y las que se tocan de forma independiente. */
export function cocinaChachi(sala: T.Group, mesa: T.Group, receta: T.Group) {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 20),
    cuenco = new T.CylinderGeometry(0.56, 0.365, 1, 16),
    aro = new T.TorusGeometry(0.466, 0.044, 6, 16),
    huevo = new T.IcosahedronGeometry(0.5, 1);
  function plato(x: number, y: number, z: number, n: number) {
    p(blanco, x, y + 0.057 * n, z, n, 0.105 * n, n, cuenco);
    p(azulejo, x, y + 0.108 * n, z, n * 0.967, n * 0.967, 0.32 * n, aro, PI / 2);
  }
  function torta(x: number, y: number, z: number, r: number) {
    p('#f3bc61', x, y + 0.088 * r, z, r, 0.197 * r, r, disco);
    p('#f7cf79', x, y + 0.184 * r, z, 0.938 * r, 0.046 * r, 0.938 * r, disco);
    for (let i = 0; i < 8; i++) {
      const a = 2.399 * i,
        d = 0.111 * Math.sqrt(i);
      p(
        i % 3 ? '#ae5726' : '#df8333',
        x + r * d * sin(a),
        y + 0.207 * r,
        z + r * d * cos(a),
        0.143 * r,
        0.035 * r,
        0.109 * r,
        bola,
      );
    }
  }
  function tarro(x: number, y: number, z: number, c: string, h: number) {
    p(c, x, y + h * 0.475, z, 0.263, h * 0.943, 0.263, disco);
    p(blanco, x, y + 0.49 * h, z + 0.133, 0.142, h * 0.367, 0.021);
    p(nogal, x, y + h, z, 0.285, 0.059, 0.285, disco);
  }
  // Baldosas de barro cocido, con un sendero de rombos verdes hacia el pase.
  p(barro, 0, -0.139, 0, 8.35, 0.225, 6.42);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 10; j++) {
      const x = (i - 6) * 0.623,
        z = (j - 4.5) * 0.623;
      const raya = i >= 5 && i <= 7;
      p(raya ? blanco : ['#cf714e', '#dd8255', '#d5754a'][(j * 11 + i * 7) % 3], x, -0.035, z, 0.609, 0.073, 0.609);
      if (raya) {
        p(i === 6 ? menta : agua, x, 0.004, z, i === 6 ? 0.289 : 0.116, 0.008, i === 6 ? 0.289 : 0.116, cubo, 0, PI / 4);
        if (i === 6) p('#f4ba52', x, 0.01, z, 0.135, 0.01, 0.135, cubo, 0, PI / 4);
      }
    }
  p('#e6a18a', 0, 1.58, -3.104, 8.22, 3.291, 0.195);
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 6; j++) {
      const x = (i - 10.5) * 0.37,
        y = 1.013 + j * 0.358;
      p(j === 0 || j === 5 ? agua : '#fbeaca', x, y, -2.974, 0.354, 0.342, 0.071);
      if (j === 0 || j === 5) p(blanco, x, y, -2.921, 0.136, 0.136, 0.031, cubo, 0, 0, PI / 4);
    }
  for (const s of [-1, 1]) {
    p('#e29079', 4.071 * s, 0.452, 0, 0.132, 0.942, 6.28);
    for (let i = 0; i < 14; i++) p(i % 2 ? menta : blanco, s * 4.039, 0.743, (i - 6.5) * 0.436, 0.112, 0.271, 0.418);
    p(agua, 4.059 * s, 0.924, 0, 0.198, 0.117, 6.36);
  }
  // Mostrador posterior en L, fregadero y grifo de latón.
  p(agua, 0, 0.411, -2.743, 8.072, 0.852, 0.647);
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.717;
    p(menta, a, 0.48, -2.402, 0.689, 0.673, 0.05);
    p('#64ae98', a, 0.442, -2.372, 0.538, 0.416, 0.032);
    p(mango, a, 0.725, -2.34, 0.067, 0.067, 0.062, huevo);
  }
  p(blanco, 0, 0.904, -2.714, 8.051, 0.15, 0.667);
  p(pino, 0, 0.872, -2.349, 8.051, 0.105, 0.094);
  p(hierro, -2.339, 1.003, -2.645, 1.156, 0.063, 0.429);
  p('#68bfc2', -2.339, 1.041, -2.645, 1.001, 0.014, 0.353);
  p('#c28434', -2.339, 1.263, -2.831, 0.088, 0.631, 0.087, disco);
  p('#d9a64a', -2.339, 1.534, -2.691, 0.089, 0.353, 0.088, disco, PI / 2);
  p('#efb358', -2.339, 1.467, -2.552, 0.083, 0.162, 0.083, disco);
  for (const l of [-1, 1]) p(l === 1 ? azulejo : rojo, -2.339 + l * 0.195, 1.065, -2.799, 0.136, 0.142, 0.135, disco);
  // Pared de sartenes y cazos con el cucharón colgado entre ellos.
  p(hierro, 2.729, 2.566, -2.788, 2.319, 0.072, 0.076);
  for (let i = 0; i < 4; i++) {
    const x = 1.874 + i * 0.564,
      y = i % 2 ? 1.657 : 1.923;
    p('#be7b40', x, 2.564, -2.78, 0.168, 0.218, 0.193, aro, 0, PI / 2);
    p(i === 1 ? '#98a5a4' : nogal, x, (y + 2.52) / 2, -2.683, 0.079, 2.52 - y, 0.071, disco);
    p(
      i === 1 ? '#a9b5b4' : i === 2 ? hierro : '#bd673d',
      x,
      y,
      -2.702,
      i === 1 ? 0.259 : 0.563,
      0.183,
      i === 1 ? 0.345 : 0.561,
      cuenco,
      PI / 2,
    );
    if (i !== 1) p(i === 2 ? '#596069' : '#e89b55', x, y, -2.589, 0.486, 0.032, 0.486, disco, PI / 2);
  }
  // Vistas de uno de los sombrajos y la Publiteca bajo el toldo.
  p(azulejo, 0, 1.944, -2.873, 3.061, 1.965, 0.11);
  p('#8ccedd', 0, 1.943, -2.794, 2.874, 1.759, 0.054);
  p('#407d89', 0, 1.646, -2.747, 2.818, 0.683, 0.045);
  p('#eebc97', 0, 1.307, -2.697, 2.849, 0.298, 0.061);
  for (const s of [-1, 1]) {
    p(nogal, -0.219 + s * 0.55, 1.692, -2.618, 0.069, 0.623, 0.059);
    p(teja, -0.219 + s * 0.323, 2.079, -2.615, 0.793, 0.172, 0.158, cubo, 0, 0, -s * 0.309);
    p(pino, -0.219 + s * 0.418, 1.492, -2.541, 0.047, 0.165, 0.086);
  }
  p(nogal, -0.219, 1.878, -2.607, 1.502, 0.064, 0.145);
  p(pino, -0.219, 1.572, -2.538, 1.147, 0.067, 0.075);
  p('#2776a1', 0.894, 1.707, -2.572, 0.44, 0.588, 0.169);
  p(nogal, 0.894, 2.01, -2.557, 0.538, 0.076, 0.226);
  for (let i = 0; i < 4; i++) p(i % 2 ? blanco : teja, 0.758 + i * 0.083, 1.77, -2.473, 0.057, 0.154, 0.041);
  for (const s of [-1, 1]) p(agua, 1.454 * s, 1.874, -2.596, 0.119, 1.83, 0.226);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.283,
      c = i % 2 ? blanco : '#6fc3be';
    p(c, x, 2.795, -2.568, 0.284, 0.111, 0.798, cubo, 0.387);
    p(c, x, 2.531, -2.198, 0.287, 0.117, 0.291, disco, PI / 2);
  }
  p(pino, 0, 1.051, -2.616, 3.134, 0.129, 0.728);
  for (let k = 0; k < 6; k++) tarro(2.075 + 0.307 * k, 1, -2.631, [teja, agua, mango][k % 3], 0.281 + 0.047 * (k % 3));
  for (let k = 0; k < 5; k++) plato(-3.476, 0.998 + k * 0.059, -2.594, 0.519);
  // Ristra de piñas de millo con las hojas secas recogidas arriba.
  p(nogal, -2.825, 2.879, -2.806, 1.883, 0.073, 0.161);
  for (let i = 0; i < 4; i++) {
    const x = -3.531 + 0.416 * i,
      y = 2.352 - 0.292 * (i % 2);
    p(pino, x, (2.88 + y) / 2, -2.716, 0.04, 2.88 - y, 0.041);
    for (const s of [-1, 1]) p('#b0ac5c', x + s * 0.091, y + 0.118, -2.607, 0.13, 0.416, 0.113, bola, 0, 0, s * 0.532);
    p('#ec9a27', x, y, -2.556, 0.239, 0.595, 0.257, huevo);
    for (let j = 0; j < 5; j++) p('#ffcc45', x, y - 0.163 + 0.078 * j, -2.47, 0.182, 0.056, 0.076, huevo);
  }
  p(azulejo, 0, 0.017, 2.689, 1.588, 0.043, 0.594);
  for (const s of [-1, 1]) p(blanco, 0.125 * s, 0.046, 2.701, 0.348, 0.024, 0.079, cubo, 0, s * 0.581);
  // Pase con vitrina de pan y tabla de amasar.
  p(azulejo, -2.945, 0.371, 0.689, 2.369, 0.752, 1.103);
  for (let i = 0; i < 8; i++) {
    const x = -3.937 + i * 0.281;
    p(blanco, x, 0.386, 1.253, 0.262, 0.567, 0.04);
    p(i % 2 ? teja : agua, x, 0.384, 1.282, 0.162, 0.162, 0.022, cubo, 0, 0, PI / 4);
  }
  p(nogal, -2.945, 0.775, 0.682, 2.373, 0.101, 1.18);
  p(pino, -2.945, 0.832, 0.675, 2.374, 0.042, 1.188);
  p(blanco, -2.372, 0.876, 0.341, 0.964, 0.055, 0.464);
  p(agua, -3.641, 0.893, 0.617, 0.768, 0.093, 0.814);
  for (const l of [-1, 1]) for (const s of [-1, 1]) p(azulejo, -3.641 + l * 0.336, 1.312, 0.617 + s * 0.357, 0.05, 0.793, 0.048);
  for (let i = 0; i < 2; i++) {
    p(menta, -3.641, 1.31 + i * 0.385, 0.617, 0.779, 0.069, 0.827);
    for (const s of [-1, 1]) p('#dc8935', -3.641 + 0.159 * s, 0.993 + i * 0.391, 0.617, 0.274, 0.197, 0.656, huevo, 0, 0.137, 0);
  }
  plato(-2.223, 0.873, 0.899, 0.496);
  torta(-2.221, 0.937, 0.892, 0.396);
  p('#81c7bb', -3.59, 0.439, -1.47, 0.887, 0.826, 1.109);
  p(pino, -3.588, 0.908, -1.459, 0.906, 0.14, 1.126);
  p(blanco, -3.568, 1.18, -1.301, 0.744, 0.377, 0.762, cuenco);
  for (let i = 0; i < 6; i++)
    p(i % 2 ? mango : rojo, -3.576 + 0.183 * cos(i), 1.37 + 0.079 * (i % 2), -1.304 + 0.183 * sin(i), 0.282, 0.293, 0.276, huevo);
  reunir(sala);
  const masa = new T.Group();
  p('#ffe4a0', 0, 0, 0, 0.526, 0.18, 0.439, huevo);
  reunir(masa);
  sala.add(masa);
  // Receta apoyada de cara al viajero, con un dibujo del budare.
  p(nogal, -3.069, 1.199, 0.882, 0.671, 0.691, 0.082, cubo, -0.224);
  p(blanco, -3.069, 1.224, 0.936, 0.636, 0.636, 0.026, cubo, -0.224);
  p(rojo, -3.069, 1.515, 0.896, 0.142, 0.094, 0.069);
  p(hierro, -3.069, 1.301, 0.954, 0.247, 0.037, 0.247, disco, PI / 2 - 0.224);
  p(mango, -3.069, 1.301, 0.978, 0.172, 0.037, 0.172, disco, PI / 2 - 0.224);
  for (let j = 0; j < 3; j++) p(agua, -3.069, 1.161 - 0.071 * j, 1.002 + j * 0.017, 0.431 - 0.031 * j, 0.027, 0.014);
  reunir(receta);
  // Isla con dos cuencos, plancha circular de hierro y espátula.
  const a = 2.45,
    b = 0.21;
  p(teja, a, 0.449, b, 2.587, 0.921, 1.78);
  for (const s of [-1, 1]) {
    p(barro, a + 0.592 * s, 0.438, b + 0.904, 1.086, 0.647, 0.067);
    p(nogal, a + 0.592 * s, 0.441, b + 0.936, 0.911, 0.533, 0.044);
    p('#ffbb4e', a + 0.592 * s, 0.599, b + 0.973, 0.251, 0.061, 0.061);
    p(menta, a + s * 1.287, 0.503, b, 0.058, 0.548, 1.441);
  }
  p(blanco, a, 0.972, b, 2.716, 0.169, 1.872);
  p(agua, a, 1.029, b, 2.737, 0.046, 1.891);
  const x = a - 0.33;
  p(hierro, x, 1.124, b, 1.573, 0.133, 1.569, disco);
  p('#f4842f', x, 1.207, b, 1.438, 0.087, 1.441, disco);
  p('#28333b', x, 1.258, b, 1.639, 0.133, 1.636, disco);
  for (const s of [-1, 1]) p(hierro, x + 0.838 * s, 1.252, b, 0.29, 0.327, 0.253, aro, PI / 2);
  torta(x - 0.279, 1.328, b + 0.214, 0.574);
  torta(x + 0.257, 1.328, b - 0.203, 0.618);
  for (let j = 0; j < 2; j++) {
    const z = b - 0.524 + 0.632 * j;
    p(j ? teja : agua, 3.396, 1.203, z, 0.518, 0.263, 0.516, cuenco);
    for (let i = -1; i <= 1; i++)
      p(
        j ? '#bbd75e' : '#ffdd96',
        3.391 + i * 0.107,
        1.377 + 0.041 * cos(i * 2),
        z,
        0.113,
        0.156,
        0.332,
        j ? huevo : cubo,
        0.193,
        0.171,
        -i * 0.271,
      );
  }
  p(nogal, 3.497, 1.09, 0.864, 0.054, 0.542, 0.066, disco, 0, 0, PI / 2);
  p('#8298a7', 3.118, 1.093, 0.864, 0.321, 0.043, 0.245);
  reunir(mesa);
  const vaho = new T.Group();
  p('#fff4d5', 0, 0, 0, 0.055, 0.236, 0.05, bola, 0, 0, 0.333);
  reunir(vaho, false);
  const vapor = [vaho, vaho.clone(), vaho.clone()];
  mesa.add(...vapor);
  for (const g of [disco, cuenco, aro, huevo]) g.dispose();
  function cocinar(t: number) {
    const k = 0.5 + 0.5 * cos(t * 4.86);
    masa.position.set(-2.344, 0.936 + 0.046 * k, 0.246);
    masa.scale.set(1.158 - 0.194 * k, 0.437 + 0.471 * k, 1.019 - 0.133 * k);
    for (const [i, v] of vapor.entries()) {
      const s = (t * 0.692 + i * 0.337) % 1;
      v.position.set(x + (i % 2 ? 0.279 : -0.251) + 0.058 * cos(7 * s), 1.482 + 0.449 * s, b + (i % 2 ? -0.232 : 0.203));
      v.scale.setScalar(0.112 + 0.967 * sin(PI * s));
      v.rotation.z = 0.377 * cos(t * 3.747 + 3 * i);
    }
  }
  cocinar(0);
  return cocinar;
}
