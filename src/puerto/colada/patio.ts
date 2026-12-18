import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { PI, sin, cos } = Math;

/** Patio de juguete junto a las pilas. El espacio central bajo las
 * manos queda libre, incluso cuando se baja del todo una esquina. */
export function patio(escena: T.Scene) {
  const suelo = new T.Group(), { pieza, bola, reunir } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const cesto = new T.CylinderGeometry(0.537, 0.39, 1, 16);
  const piedra = new T.IcosahedronGeometry(0.5, 1);
  const paleta = ['#666076', '#8f7877', '#716376', '#635969', '#746470', '#887574'];
  pieza('#494658', 0, -0.37, 0.578, 8.903, 0.665, 7.64);
  for (let j = 0; j < 20; j++) {
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.697 + 0.226 * cos(4 * j);
      const n = Math.abs((i * j + j * 7 - i * 5 + 2) % 6);
      pieza(paleta[n], x, -0.06, -3.015 + j * 0.38, 0.683, 0.118, 0.369, undefined, 0, 0.015 * sin(i * 6.27 + j));
    }
  }

  for (let k = 0; k < 150; k++) {
    const x = -6.31 + (k % 39) * 0.342, z = -3.29 - Math.floor(k / 39) * 0.22 + 0.097 * sin(k);
    const s = 0.637 + 0.24 * sin(k * 1.129);
    pieza(k % 3 ? '#51495c' : '#655666', x, -0.068 - (k / 221) ** 2, z, s, s, s * 1.08, bola, k, k);
  }
  pieza('#197882', 0, -0.726, 0, 85, 0.265, 85);
  for (let i = 0; i < 63; i++) {
    const x = -6.1 + (i % 20) * 0.648;
    pieza(i % 2 ? '#36a9a7' : '#308f9b', x, -0.591 + 0.004 * sin(i), -4.13 - 1.25 * sin(i * 8.37),
      0.743 + 0.42 * cos(i), 0.059, 0.824, bola, 0, i);
  }

  function crasa(x: number, z: number, s: number) {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, r = (0.25 - 0.017 * i) * s;
      pieza(i % 3 ? '#408062' : '#73a553', x + sin(a) * r, 0.142 + s * 0.022 * i, z + cos(a) * r,
        0.194 * s, 0.657 * s, 0.138 * s, bola, 1.14 - i * 0.091, a);
    }
    for (let i = 0; i < 5; i++)
      pieza('#e85432', x + s * cos(i * 2.51) * 0.051, s * 0.536, z + s * sin(i * 2.51) * 0.051,
        s * 0.118, s * 0.191, s * 0.133, bola);
  }
  for (const [x, z, s] of [[-1.189, -2.812, 0.74], [0.964, -2.926, 0.838], [-1.829, -2.5, 1.031],
    [-2.735, -2.635, 1.62], [-3.88, 0.51, 1.79], [3.71, 0.35, 1.386], [2.361, 1.277, 1.343],
    [1.73, 1.858, 0.714], [-2.452, 0.715, 1.102], [-2.147, 2.64, 1.379]]) crasa(x, z, s);

  // Pozo con brocal, torno y cuerda.
  const x = 2.302, z = -1.68;
  pieza('#514455', x, 0.316, z, 1.258, 0.652, 1.258, poste);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {
    const a = (i + j % 2 * 0.5) * PI / 6;
    pieza(j === 3 ? '#b29380' : paleta[(i + 2 * j) % 6], x + sin(a) * 0.605, j * 0.179 + 0.086,
      z + cos(a) * 0.605, 0.312, 0.174, j === 3 ? 0.271 : 0.199, undefined, 0, a);
  }
  pieza('#2a3244', x, 0.624, z, 0.987, 0.081, 0.987, poste);
  for (const l of [-1, 1]) {
    pieza('#80492f', x + l * 0.562, 1.047, z, 0.104, 0.923, 0.142);
    pieza('#f5b860', x + l * 0.562, 1.451, z, 0.121, 0.067, 0.163);
  }
  pieza('#a46342', x, 1.313, z, 0.114, 1.451, 0.114, poste, 0, 0, PI / 2);
  pieza('#deb377', x - 0.057, 0.982, z, 0.028, 0.652, 0.028, poste);
  for (let i = 0; i < 7; i++)
    pieza('#ecc483', x - 0.125 + i * 0.046, 1.313, z, 0.167, 0.042, 0.167, poste, 0, 0, PI / 2);

  // Las dos piletas y la tabla acanalada.
  pieza('#888087', -2.626, 0.234, -0.848, 1.63, 0.494, 1.671);
  pieza('#6ba9ad', -2.626, 0.491, -0.848, 1.568, 0.054, 1.654);
  for (const x of [-3.392, -2.626, -1.86]) pieza('#b29a8d', x, 0.505, -0.848, 0.119, 0.24, 1.664);
  for (const z of [-1.636, -0.061]) pieza('#c8a78d', -2.626, 0.504, z, 1.655, 0.224, 0.11);
  for (let i = 0; i < 7; i++)
    pieza('#9b573c', -2.215, 0.539 + 0.021 * i, -0.513 + 0.102 * i, 0.454, 0.043, 0.09, undefined, -0.202);
  for (const l of [-1, 1])
    pieza('#e29343', -2.214 + 0.24 * l, 0.603, -0.208, 0.046, 0.083, 0.846, undefined, -0.202);
  for (let i = 0; i < 51; i++)
    pieza(i % 2 ? '#eaffff' : '#cbe5de', -2.219 - 0.733 * (i % 2) + 0.182 * sin(i), 0.513, -1.147 + 0.3 * cos(i * 6.938),
      0.146, 0.158 + 0.16 * sin(i * 4.77), 0.129, piedra);

  for (const [cx, cz, ropa] of [[-1.236, 2.38, '#e95c45'], [1.42, 2.848, '#f4c33b']] as const) {
    pieza('#8c4f27', cx, 0.24, cz, 0.838, 0.461, 0.838, cesto);
    for (let i = 0; i < 6; i++)
      pieza('#cf8950', cx, 0.075 + i * 0.075, cz, 0.731 + i * 0.042, 0.046, 0.731 + i * 0.042, poste);
    for (let i = 0; i < 7; i++) {
      const a = i * PI * 0.841;
      pieza(i % 2 ? '#fcf2d3' : ropa, cx + 0.174 * sin(a), 0.468 + i * 0.02, cz + 0.17 * cos(a),
        0.371, 0.199, 0.339, piedra, i * 0.672, a);
    }
  }
  reunir(suelo);
  escena.add(suelo);
  poste.dispose();
  cesto.dispose();
  piedra.dispose();

  const motas = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 0),
    new T.MeshStandardMaterial({ color: '#e4ffff', transparent: true, opacity: 0.77, depthWrite: false }), 126);
  motas.frustumCulled = false;
  escena.add(motas);
  const m = new T.Object3D();
  return (t: number) => {
    for (let i = 0; i < motas.count; i++) {
      const f = (i * 0.2167 + t * 0.27) % 1;
      if (i < 9) {
        m.position.set(-2.223 - 0.74 * (i % 2) + sin(i * 737 + t) * 0.18, 0.56 + f * 0.624, -1.216 + 0.141 * cos(i));
        m.scale.setScalar(0.108 * sin(PI * f));
      } else {
        const x = -5.329 + (i - 9) * 0.093, ola = sin(x * 1.71 + t * 2.49);
        m.position.set(x, -0.546, -4.409 + ola * 0.386 + 0.129 * sin(i * 7.55));
        m.scale.set(0.12 + 0.267 * f, 0.083, 0.197 + 0.104 * ola);
      }
      m.updateMatrix();
      motas.setMatrixAt(i, m.matrix);
    }
    motas.instanceMatrix.needsUpdate = true;
  };
}
