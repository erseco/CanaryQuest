import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { sin, cos, PI } = Math;

/** Postal desplegable. La punta y el velero sobresalen del papel.
 * El fondo se queda quieto cuando pasa la bandada. */
export function postalPuntagrande() {
  const grupo = new T.Group(), punta = new T.Group(), barco = new T.Group(), aves = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 36);
  const anillo = new T.TorusGeometry(0.451, 0.049, 6, 24);
  const tinta = '#173955', teja = '#d6432b', cal = '#fff3ce', oro = '#ffb344', azul = '#136388';
  const mitad = PI / 2;
  pieza('#ac7048', 0, 0, -0.084, 3.298, 2.101, 0.063);
  pieza(cal, 0, 0, -0.028, 3.317, 2.112, 0.084);
  for (const l of [-1, 1]) {
    for (let i = 0; i < 22; i++)
      pieza(i % 2 ? azul : teja, (i - 10.5) * 0.144, l * 0.991, 0.018, 0.087, 0.071, 0.025, undefined, 0, 0, -0.35);
    for (let i = 0; i < 13; i++)
      pieza(i % 2 ? azul : teja, l * 1.592, (i - 6) * 0.145, 0.018, 0.072, 0.089, 0.025, undefined, 0, 0, 0.35);
  }
  // Atardecer recortado en cartulinas.
  pieza('#fab275', 0, 0.481, 0.021, 3.039, 0.842, 0.023);
  pieza('#f68b60', 0, 0.754, 0.036, 3.039, 0.284, 0.019);
  pieza('#ffce72', 0, 0.212, 0.036, 3.039, 0.325, 0.019);
  pieza('#ffe492', -0.912, 0.303, 0.061, 0.739, 0.056, 0.737, disco, mitad);
  pieza('#fff1b1', -0.912, 0.303, 0.093, 0.592, 0.019, 0.592, disco, mitad);
  for (let i = 0; i < 4; i++) {
    const x = [-1.241, -1.328, -0.482, 0.79][i];
    pieza(cal, x, [0.412, 0.346, 0.706, 0.643][i], 0.104, i % 2 ? 0.269 : 0.441, 0.034, 0.016);
  }
  for (let i = 0; i < 21; i++) {
    const x = 1.483 - i * 0.079;
    const h = 0.181 + (20 - i) * 0.02 + 0.042 * cos(0.739 * i);
    pieza('#946174', x, h / 2 + 0.027, 0.069, 0.082, h, 0.064);
    pieza(i % 4 === 1 ? '#53405c' : '#654767', x, h * 0.318 + 0.027, 0.107,
      0.082, h * 0.649 + 0.053 * sin(i), 0.056);
  }
  for (let j = 0; j < 5; j++) {
    const y = -0.024 - j * 0.192;
    pieza(['#2799b1', '#147e9e', '#125e88', '#0b6d84', '#124f75'][j], 0, y, 0.166, 3.04, 0.194, 0.109);
    for (let k = 0; k < 10; k++) {
      const x = -1.335 + 0.294 * k + cos(k * 3.021 + j) * 0.069;
      const reflejo = Math.abs(x + 0.91) < 0.331 - j * 0.038;
      pieza(reflejo ? '#ffda72' : '#5ccbc5', x, y + sin(j + k * 1.422) * 0.066,
        0.222, 0.121 + 0.085 * sin(k + 3.47 * j), reflejo ? 0.046 : 0.021, 0.021);
    }
  }
  // Tres lacres con dibujos del casco, el norte y el ancla.
  for (let i = 0; i < 3; i++) {
    const x = -1.32 + 0.318 * i, y = -0.712;
    pieza([teja, '#1b9284', tinta][i], x, y, 0.266, 0.303, 0.068, 0.303, disco, mitad);
    pieza(oro, x, y, 0.304, 0.255, 0.255, 0.162, anillo);
    if (!i) {
      pieza(cal, x, y, 0.312, 0.107, 0.107, 0.148, anillo);
      pieza(cal, x, y - 0.068, 0.312, 0.124, 0.025, 0.018);
      pieza(cal, x, y + 0.062, 0.312, 0.064, 0.025, 0.018);
    } else if (i === 1) {
      pieza(cal, x, y, 0.312, 0.069, 0.197, 0.028, bola, 0, 0, -0.548);
    } else {
      pieza(cal, x, y, 0.313, 0.02, 0.147, 0.019);
      pieza(cal, x, y + 0.036, 0.313, 0.09, 0.02, 0.019);
      for (const l of [-1, 1]) pieza(cal, x + l * 0.033, y - 0.052, 0.313, 0.081, 0.022, 0.018, undefined, 0, 0, l * 0.556);
    }
  }
  reunir(grupo, false);
  // Frente de piedra con la característica puerta azul entre dos luces.
  const roca = '#554854';
  for (let i = 0; i < 24; i++) {
    const a = i * PI / 12;
    pieza(i % 3 ? '#514451' : '#70606a', 0.721 * sin(a), -0.122 + 0.062 * cos(i * 2.721), 0.317 * cos(a),
      0.357 + 0.086 * cos(i), 0.431, 0.394, bola, 0.624, a, i);
  }
  pieza('#ab775d', 0, 0, 0, 1.231, 0.118, 0.732);
  pieza(roca, -0.034, 0.433, 0, 0.776, 0.774, 0.752);
  pieza('#372f40', -0.036, 0.827, 0, 0.785, 0.068, 0.793);
  for (const l of [-1, 1]) {
    pieza(roca, -0.035 + 0.328 * l, 0.54, 0.384, 0.124, 0.776, 0.104);
    pieza('#423c48', -0.035 + 0.328 * l, 0.947, 0.384, 0.135, 0.036, 0.12);
    pieza(cal, -0.035 + 0.216 * l, 0.59, 0.408, 0.111, 0.265, 0.051);
    pieza(oro, -0.035 + 0.216 * l, 0.59, 0.438, 0.079, 0.216, 0.019);
    for (const x of [-0.454, 0.386]) {
      for (let k = 0; k < 3; k++) {
        const z = (k - 1) * 0.209;
        pieza(cal, x, l * 0.163 + 0.468, z, 0.055, 0.207, 0.126);
        pieza(azul, x + Math.sign(x) * 0.023, l * 0.163 + 0.468, z, 0.033, 0.166, 0.089);
      }
    }
    pieza(tinta, -0.035 + 0.059 * l, 0.469, 0.396, 0.114, 0.377, 0.071);
    for (let k = 0; k < 3; k++)
      pieza('#4ac0be', -0.035 + 0.059 * l, 0.476 + k * 0.064, 0.441, 0.075, 0.053, 0.022);
    pieza(oro, -0.035 + 0.142 * l, 0.303, 0.508, 0.049, 0.072, 0.054);
  }
  pieza('#372c30', -0.035, 0.743, 0.412, 0.389, 0.116, 0.069);
  for (let i = -2; i <= 2; i++) pieza(cal, -0.035 + i * 0.063, 0.74, 0.456, 0.034, 0.056, 0.017);
  for (let i = 0; i < 8; i++) {
    const y = 0.283 - 0.032 * i;
    pieza('#ab8467', -0.035, y / 2, 0.431 + i * 0.035, 0.295, y, 0.044);
    pieza('#e4bf87', -0.035, y, 0.438 + i * 0.035, 0.298, 0.019, 0.044);
  }
  pieza('#896558', -0.036, -0.055, 0.53, 0.337, 0.11, 0.465);
  for (let i = 0; i < 5; i++)
    pieza(roca, -0.236 + i * 0.099, -0.161, 0.565 + 0.025 * sin(i), 0.238, 0.277, 0.34, bola, i, 0.265, i * 0.675);
  reunir(punta);
  punta.position.set(0.462, -0.184, 0.656);
  punta.scale.setScalar(0.919);
  punta.rotation.set(0.331, -0.516, 0);
  grupo.add(punta);

  pieza(tinta, 0, 0, 0, 0.572, 0.129, 0.216, bola);
  pieza(teja, 0, 0.034, 0.018, 0.513, 0.035, 0.155);
  pieza(tinta, 0.021, 0.246, 0, 0.018, 0.49, 0.018);
  const vela = new T.ConeGeometry(0.5, 1, 3);
  pieza(cal, -0.092, 0.242, 0, 0.334, 0.372, 0.069, vela, 0, 0, -0.256);
  pieza(oro, 0.12, 0.196, 0, 0.246, 0.274, 0.069, vela, 0, 0, 0.311);
  pieza(cal, -0.012, -0.029, 0.128, 0.745, 0.029, 0.037, bola);
  reunir(barco, false);
  for (const [x, y, e] of [[-0.536, 0.531, 1], [-0.331, 0.619, 0.751], [-0.453, 0.404, 0.889]]) {
    for (const l of [-1, 1]) pieza(tinta, x + l * 0.055 * e, y, 0.195, 0.142 * e, 0.035, 0.045, bola, 0, 0, l * 0.432);
  }
  reunir(aves, false);
  grupo.add(barco, aves);
  anillo.dispose();
  disco.dispose();
  vela.dispose();
  return {
    grupo,
    mover(t: number) {
      grupo.rotation.y = 0.111 * sin(t * 0.59);
      grupo.rotation.z = 0.033 * cos(t * 0.59);
      barco.position.set(-0.967 + 0.153 * sin(t * 0.487), -0.353 + 0.041 * sin(t * 2.77), 0.463);
      barco.rotation.z = 0.082 * sin(t * 3.58);
      aves.position.set(-0.069 * sin(t * 0.847), 0.041 * sin(t * 1.663), 0);
    },
  };
}
