import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin, abs } = Math;

/** El paño mantiene quietas las primeras varas. A los lados queda la roca
 * del banco y, detrás de la mesa, el agua entre los dos rompientes. */
export function mesa(g: T.Group) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.53, 1, 7);
  const aros = new T.TorusGeometry(0.469, 0.032, 5, 21);
  const orilla = new T.PlaneGeometry(90, 74, 24, 24);
  p('#1ea0b0', 0, -2.224, -3, 1, 1, 1, orilla, -PI / 2);
  for (let i = 0; i < 248; i++) {
    const x = 14 * sin(i * 0.671 + 0.214),
      z = 18 * cos(i * 3.671);
    p(
      i % 5 ? '#53bfbd' : '#ceffdd',
      x,
      -2.218 + 0.008 * cos(i),
      z,
      0.927 + 0.664 * cos(13 * i),
      0.012,
      0.051 + 0.021 * sin(i * 31),
      bola,
      0,
      0.097 * cos(17 * i),
    );
  }
  for (let i = 0; i < 67; i++) {
    const u = i * 2.39,
      x = (i % 2 ? 1 : -1) * (3.66 + 4.41 * abs(sin(u * 6.66))),
      z = 3.1 + 9.319 * cos(u * 0.882);
    const k = 1.29 + 0.918 * cos(u * 3.961);
    p(
      ['#463842', '#543e3b', '#473637', '#6f4640', '#443543'][i % 5],
      x + Math.sign(x) * k * 1.32,
      -1.75,
      z < -4.73 ? z - 1.11 * k : z,
      2.85 * k,
      1.53 * k,
      2.21 * k,
      bola,
      u,
      u * 0.471,
      0.26 * sin(u),
    );
  }
  reunir(g, false);
  // Listones sobre piedra, dos travesaños y clavos de latón.
  p('#44363b', 0, -1.821, 1.407, 13, 2.31, 7.193);
  for (const s of [-1, 1]) p('#5a3429', s * 3.348, -0.863, 0, 0.362, 0.377, 9.12);
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.873;
    p(['#965233', '#aa6238', '#be7145', '#ac6037'][i % 4], x, -0.537, 0, 0.864, 0.394, 9.286 + 0.053 * sin(i * 7.37));
    for (let n = 0; n < 9; n++) {
      const u = n * 13 + i * 5;
      p(
        n % 2 ? '#96502c' : '#d38852',
        x + 0.37 * cos(u),
        -0.339,
        3.8 * sin(u),
        0.026,
        0.009,
        0.52 + 0.412 * cos(u),
        bola,
        0,
        0.027 * cos(u),
      );
    }
    for (const s of [-1, 1]) p('#dba45e', x, -0.336, 4.417 * s, 0.108, 0.029, 0.108, poste);
  }
  // Cuadros pequeños tejidos en los cuatro bordes.
  p('#15636a', 0, -0.303, 0, 7.764, 0.096, 7.764);
  for (let i = 0; i < 4; i++) {
    const lado = i % 2 === 0 ? 1 : -1;
    const hilo = (c: string, d: number, u: number, l: number, w: number) => {
      p(c, i < 2 ? d * lado : u, -0.251, i >= 2 ? d * lado : u, i < 2 ? w : l, 0.009, i >= 2 ? w : l);
    };
    for (let h = 0; h < 5; h++)
      hilo(
        ['#afeee0', '#36b5ae', '#a4f3cd', '#42aaa2', '#195660'][h],
        3.185 + h * 0.117,
        0,
        6.38 + 0.236 * h,
        h === 1 ? 0.146 : 0.046,
      );
    for (let n = 0; n < 21; n++) {
      hilo(n % 3 === 0 ? '#ffcd68' : '#9ae6cf', 3.755, (n - 10) * 0.354, 0.183, 0.072);
      hilo('#227e7e', 3.01, (n - 10) * 0.29, 0.129, 0.054);
    }
    for (let n = 0; n < 31; n++) {
      const r = n * 2.37;
      hilo('#286f72', 1.646 + cos(r * 2.581) * 1.269, sin(r) * 2.918, 0.15 + 0.064 * sin(4 * r), 0.022);
    }
  }
  // Haz de mimbre y ovillo de hilo turquesa para sujetar el asa.
  for (let i = 0; i < 16; i++) {
    const u = 2.39 * i;
    p(
      i % 3 ? '#e0953f' : '#a45228',
      -4.713 + 0.238 * sin(u),
      -0.038 + 0.194 * cos(u),
      0.18 + 0.429 * sin(i * 0.473),
      0.123,
      6.627 + 0.17 * cos(u),
      0.123,
      poste,
      PI / 2,
      -0.079 + 0.028 * cos(u),
      0,
    );
  }
  for (const s of [-1, 1])
    for (let n = 0; n < 3; n++)
      p('#09aeac', -4.699 - 0.097 * s, -0.043, 0.18 + s * 1.182 + 0.071 * n, 0.776, 0.683, 0.99, aros, 0.013, -0.156);
  p('#063e4a', 4.368, -0.064, 1.733, 0.92, 0.432, 0.92, poste);
  for (let n = 0; n < 5; n++)
    p(n % 2 ? '#169895' : '#218782', 4.368, -0.232 + 0.106 * n, 1.733, 0.911 + 0.039 * sin(n), 0.943, 1.965, aros, -PI / 2);
  p('#fde0a4', 4.368, 0.278, 1.733, 0.455, 0.111, 0.455, poste);
  p('#4e3130', 4.368, 0.341, 1.733, 0.197, 0.038, 0.197, poste);
  // Corona de hojas y dos flores amarillas contra el azul del charco.
  for (let i = 0; i < 3; i++) {
    const x = 4.892 + i * 0.138,
      z = -2.277 - i * 0.714;
    for (let n = 0; n < 19; n++) {
      const a = n * 2.391;
      p(
        ['#9ccc71', '#3a8057', '#6a994d', '#629b69', '#afc75a'][n % 5],
        x + 0.344 * cos(a),
        0.035 + 0.062 * (n % 4),
        z + 0.344 * sin(a),
        0.835,
        0.252,
        0.38,
        bola,
        0.144,
        -a,
        0.317,
      );
    }
    if (i === 1) continue;
    p('#8ba24a', x, 0.562, z, 0.055, 1.314, 0.055, poste);
    for (let n = 0; n < 7; n++)
      p('#ffbb18', x + 0.145 * cos(n * 0.898), 1.207, z + 0.145 * sin(n * 0.898), 0.285, 0.138, 0.219, bola, 0, -n * 0.898);
    p('#a04b26', x, 1.229, z, 0.25, 0.194, 0.25, bola);
  }
  reunir(g);
  aros.dispose();
  poste.dispose();
  orilla.dispose();
  const reflejos = new T.Group();
  for (let n = 0; n < 60; n++) {
    const a = 2.391 * n;
    p(
      n % 3 ? '#fff5b4' : '#cffffc',
      8.162 * sin(a),
      -2.205,
      -4.841 - 7.915 * abs(cos(a * 3.431)),
      0.461 + 0.367 * sin(a * 7),
      0.018,
      0.068,
      bola,
      0,
      0.216 * cos(a),
    );
  }
  reunir(reflejos, false);
  g.add(reflejos);
  return (t: number) => {
    reflejos.position.set(0.447 * sin(t * 1.292), 0.037 * sin(t * 3.43), 0.384 * cos(t));
  };
}
