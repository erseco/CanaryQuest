import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { PI, cos, sin } = Math;

export function cajaDeGuinea(escena: T.Scene) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const fondo = new T.Group();
  escena.add(fondo);
  // Mantel de rayas, tapa de madera y dos filetes de latón.
  pieza('#146070', 0, -0.643, 0, 38, 0.24, 38);
  for (let i = -10; i <= 10; i++) {
    for (const l of [-1, 1]) {
      pieza('#227782', l * 0.24 + i * 1.062, -0.518, 0, 0.052, 0.021, 28);
      pieza('#0f495e', 0, -0.514, l * 0.132 + i * 1.062, 28, 0.023, 0.111);
    }
    pieza('#35817b', i * 1.062, -0.508, 0, 0.192, 0.016, 28);
  }
  pieza('#512631', 0, -0.306, 0, 6.05, 0.378, 6.05);
  pieza('#b9713c', 0, -0.325, 0, 6.089, 0.07, 6.089);
  pieza('#8c3d2c', 0, -0.081, 0, 6.023, 0.176, 6.023);
  pieza('#173b48', 0, -0.041, 0, 5.521, 0.105, 5.521);
  pieza('#256558', 0, 0.004, 0, 5.358, 0.023, 5.358);
  for (const l of [-1, 1]) {
    for (const [d, a, h, color] of [
      [2.695, 0.081, 0.101, '#e8a84c'], [2.812, 0.181, 0.132, '#b15129'],
      [2.945, 0.081, 0.096, '#f4b65b'], [3.009, 0.067, 0.061, '#79332a'],
    ] as const) {
      pieza(color, l * d, h * 0.5, 0, a, h, d * 2 + a);
      pieza(color, 0, h * 0.5, l * d, d * 2 - a, h, a);
    }
    for (let i = -12; i <= 12; i++) {
      const k = i * 0.202;
      const r = i % 4 ? 0.057 : 0.132;
      pieza('#ffd576', k, 0.13, 2.814 * l, r, 0.044, r, undefined, 0, PI / 4);
      pieza('#ffd576', 2.814 * l, 0.13, k, r, 0.044, r, undefined, 0, PI / 4);
    }
    for (const m of [-1, 1]) {
      const x = l * 2.799, z = m * 2.799;
      pieza('#974828', x, 0.129, z, 0.522, 0.138, 0.522, cilindro);
      pieza('#f2af44', x, 0.203, z, 0.424, 0.037, 0.424, cilindro);
      pieza('#1e4150', x, 0.237, z, 0.314, 0.062, 0.314, cilindro);
      pieza('#57dec9', x, 0.269, z, 0.257, 0.137, 0.257, bola, 0, 0.168, 0.723);
    }
    pieza('#d48330', l * 1.782, -0.248, 3.03, 0.302, 0.327, 0.088);
    pieza('#f7b755', l * 1.782, -0.207, 3.081, 0.381, 0.103, 0.14, cilindro, 0, 0, PI / 2);
    pieza('#c48639', l * 1.782, -0.21, -3.05, 0.4, 0.23, 0.14);
  }
  // Motivo grabado y muescas de la retícula. Las manchas claras
  // pertenecen al tapete y quedan siempre por debajo de las patas.
  const aro = new T.RingGeometry(0.972, 1, 72);
  for (const r of [0.257, 1.42, 1.615]) {
    pieza('#347467', 0, 0.018, 0, r, r, r, aro, -PI / 2);
  }
  for (let i = 0; i < 32; i++) {
    const a = i * PI / 16;
    pieza('#4b7f66', 1.528 * sin(a), 0.017, 1.528 * cos(a), 0.039, 0.008, i % 4 ? 0.079 : 0.135,
      undefined, 0, a);
    if (i % 4 === 0) pieza('#317465', 0.582 * sin(a), 0.016, 0.582 * cos(a), 0.302, 0.016,
      i % 8 ? 0.828 : 1.497, bola, 0.053, a);
  }
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
    if (!x && !z) continue;
    pieza('#1c5149', x, 0.02, z, 0.142, 0.009, 0.142, cilindro);
    pieza('#b39e5d', x, 0.025, z, 0.067, 0.009, 0.067, cilindro);
  }
  reunir(fondo);

  // Fuera de la caja quedan las piedritas y los verodes del risco.
  for (let i = 0; i < 46; i++) {
    const lado = i % 2 ? 1 : -1;
    const a = (3.57 + 0.827 * cos(i * 3.405) ** 2) * lado;
    const b = 4.9 * sin(i * 1.774);
    const x = i % 4 < 2 ? a : b, z = i % 4 < 2 ? b : a;
    const s = 0.276 + 0.392 * sin(29 * i) ** 2;
    pieza(['#463541', '#72544f', '#9d6242'][i % 3], x, -0.461, z, s, s * 0.91, s * 1.098, bola, i, 0.256);
    if (i % 5 > 1) continue;
    for (let j = 0; j < 19; j++) {
      const r = j * 0.039 * s, giro = 2.4 * j;
      pieza(['#90bb4b', '#c4ce4a', '#2c8a47'][j % 3], x + r * cos(giro), (0.945 - j * 0.036) * s - 0.46,
        z - r * sin(giro), 0.29 * s, 0.826 * s, 0.207 * s, bola, 0.316, giro, -0.038 * j);
    }
    pieza('#d37626', x, s * 0.931 - 0.41, z, 0.039, 0.792 * s, 0.039);
    pieza('#ffc43a', x, s * 1.384 - 0.41, z, 0.164, 0.27, 0.17, bola, 0.246);
  }
  reunir(fondo);
}
