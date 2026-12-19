import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { amasadora, cesta } from './mesa';
import { horno } from './horno';
import { mirarObrador } from './camara-obrador';

const { sin, cos, PI } = Math;
const lados = [-1, 1];
const nogal = '#744030',
  pino = '#ad6837',
  cal = '#ffdfab',
  muro = '#efca8e',
  borde = '#f9c675',
  azul = '#276059';

function cuarto(sala: T.Group) {
  const { pieza: p, cubo, bola, reunir } = tallerDePiezas();
  // Casa abierta por el lado de la puerta, techumbre en sección.
  p('#51302b', 0, -0.249, -0.466, 8.774, 0.433, 7.618);
  p('#8b4937', 0, -0.097, -0.466, 8.87, 0.124, 7.721);
  for (let i = 0; i < 15; i++)
    for (let k = 0; k < 13; k++) {
      const x = (i - 7) * 0.579,
        z = -0.467 + (k - 6) * 0.577;
      const c = ['#ba6b42', '#b5663d', '#c7794e', '#bf7448'][(k * 7 + i * 2 + (k % 3) * i) % 4];
      const calle = Math.abs(i - 7) === 1 || ((k === 9 || k === 3) && Math.abs(i - 7) < 2);
      p(calle ? '#e4b780' : c, x, -0.036, z, 0.573, 0.072, 0.571);
      if (calle) {
        p(azul, x, 0.002, z, 0.216, 0.007, 0.216, cubo, 0, PI / 4);
        p(borde, x, 0.007, z, 0.101, 0.006, 0.101, cubo, 0, PI / 4);
        for (const s of lados) p('#e6c997', x + s * 0.203, 0.004, z, 0.047, 0.006, 0.047, cubo, 0, PI / 4);
      }
    }
  p(cal, 0, 1.77, -4.24, 8.706, 3.54, 0.195);
  p(nogal, 0, 3.459, -4.183, 8.847, 0.181, 0.338);
  p(nogal, 0, 3.036, -4.034, 8.836, 0.185, 0.224);
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const remate = new T.TorusGeometry(0.396, 0.097, 6, 16);
  for (const s of lados) {
    // La pared se hace más baja hacia el viajero para dejar ver los pasillos.
    for (const [z, d, h] of [
      [-2.897, 2.56, 3.477],
      [-0.401, 2.467, 1.825],
      [2.102, 2.558, 0.481],
    ]) {
      p(muro, s * 4.226, h / 2, z, 0.217, h, d);
      p(nogal, s * 4.213, h, z, 0.282, 0.127, d);
      p(nogal, s * 4.092, 0.133, z, 0.109, 0.266, d);
    }
    for (const z of [-3.973, -1.709]) {
      p(nogal, s * 4.099, 1.72, z, 0.185, 3.556, 0.208);
      p(pino, s * 4.099, 3.182, z, 0.274, 0.14, 0.302);
    }
    for (let i = 0; i < 4; i++) {
      p(nogal, s * (0.694 + i * 1.101), 3.327, -3.645, 0.17, 0.156, 1.217);
      p(pino, s * (0.694 + i * 1.101), 3.268, -3.059, 0.194, 0.062, 0.141);
    }
  }
  // Contraventanas abiertas y lomas vistas desde la mesa de amasar.
  const x = -2.706;
  p(azul, x, 1.939, -4.11, 2.061, 1.963, 0.114);
  p('#83bcbe', x, 1.933, -4.044, 1.847, 1.738, 0.079);
  p('#f3d16f', x - 0.436, 2.417, -3.99, 0.458, 0.046, 0.458, poste, PI / 2);
  for (let i = 0; i < 9; i++) {
    const h = 0.515 + 0.186 * cos(i * 0.641);
    p(i % 2 ? '#487b68' : '#3e715c', x + (i - 4) * 0.21, 1.103 + h / 2, -3.975, 0.217, h, 0.054);
  }
  p(azul, x, 1.934, -3.913, 0.091, 1.837, 0.087);
  for (const s of lados) {
    p(azul, x, 1.934 + s * 0.354, -3.921, 1.886, 0.059, 0.11);
    p(pino, x + 0.995 * s, 1.939, -3.838, 0.118, 1.791, 0.507, cubo, 0, s * 0.276);
  }
  p(pino, x, 1.053, -3.794, 2.163, 0.098, 0.662);
  for (let i = 0; i < 3; i++) {
    const u = x - 0.542 + i * 0.527;
    p('#a04b35', u, 1.195, -3.669, 0.259, 0.196, 0.241, poste);
    p('#43734b', u, 1.347, -3.671, 0.468, 0.249, 0.391, bola);
    for (const s of lados) p(s === 1 ? '#f4b334' : '#ba3840', u + s * 0.093, 1.421, -3.598, 0.171, 0.172, 0.181, bola);
  }
  // Harina y balanza de dos platos sobre el arcón.
  p(nogal, -2.809, 0.369, -3.244, 2.071, 0.743, 1.077);
  p(pino, -2.809, 0.718, -3.248, 2.126, 0.115, 1.134);
  for (const s of lados) {
    p('#a96438', -2.81 + s * 0.478, 0.391, -2.689, 0.884, 0.442, 0.057);
    p('#f5be60', -2.81 + s * 0.478, 0.436, -2.627, 0.119, 0.076, 0.073, bola);
    p('#dec796', -2.808 + s * 0.421, 0.29, -2.254, 0.716, 0.675, 0.652, bola);
    p('#eddaa7', -2.808 + s * 0.421, 0.502, -2.254, 0.535, 0.387, 0.564, bola);
    p('#684732', -2.808 + s * 0.421, 0.602, -2.254, 0.449, 0.061, 0.469, poste);
  }
  p(borde, -2.76, 1.138, -3.118, 0.054, 0.724, 0.054, poste);
  p(nogal, -2.76, 1.461, -3.118, 1.345, 0.068, 0.071, cubo, 0, 0, 0.064);
  for (const s of lados) {
    const u = -2.76 + s * 0.542;
    p('#dc9c40', u, 0.993 + s * 0.035, -3.118, 0.523, 0.065, 0.515, poste);
    for (const a of lados) p('#88502d', u + 0.103 * a, 1.22 + s * 0.035, -3.118, 0.019, 0.517, 0.02, cubo, 0, 0, 0.419 * a);
  }
  // Estante de madera con palas y paños junto al horno.
  for (const s of lados) p(nogal, 2.791 + 0.956 * s, 1.415, -3.681, 0.131, 2.843, 0.526);
  for (let fila = 0; fila < 5; fila++) {
    const y = 0.32 + 0.587 * fila;
    p(pino, 2.795, y, -3.644, 2.247, 0.104, 0.774);
    p(nogal, 2.795, y - 0.062, -3.279, 2.28, 0.071, 0.061);
    if (fila === 4) break;
    for (let i = 0; i < 3; i++) {
      const u = 2.215 + i * 0.578;
      p(fila % 2 ? '#eea043' : '#d2842e', u, y + 0.155, -3.618, 0.628, 0.273, 0.568, bola);
      for (const a of [-1, 0, 1])
        p('#ffde94', u + a * 0.123, y + 0.211, -3.438, 0.06, 0.062, 0.151, bola, -0.386, 0, -0.378);
    }
  }
  for (const s of lados) {
    p(nogal, 1.749 + (s + 1) * 1.046, 1.279, -2.751, 0.07, 2.314, 0.091, poste, 0, 0, s * 0.118);
    p(pino, 1.749 + (s + 1) * 1.046 - s * 0.104, 2.237, -2.753, 0.541, 0.102, 0.727, poste, PI / 2);
  }
  p(azul, 0, 0.014, 2.893, 1.824, 0.036, 0.683);
  for (let n = -4; n <= 4; n++) p(n % 2 ? pino : '#edc478', n * 0.19, 0.036, 2.891, 0.093, 0.017, 0.577);
  for (const s of lados) p(azul, s * 1.141, 0.104, 3.265, 0.528, 0.192, 0.191);
  // El mandil queda colgado junto al calendario familiar y al reloj.
  for (const s of lados) {
    const u = s * 4.091;
    p(nogal, u, 1.311, -0.342, 0.078, 0.073, 1.682);
    for (let i = 0; i < 3; i++) p(borde, u - s * 0.077, 1.301, -1.057 + i * 0.677, 0.155, 0.047, 0.044);
    p(nogal, u, 1.101, -2.548, 0.057, 1.826, 1.451);
    p('#96502a', u - s * 0.047, 1.137, -2.548, 0.052, 1.642, 1.286);
    p('#ffedbf', u - s * 0.094, 1.141, -2.548, 0.057, 1.432, 1.147);
    p(azul, u - s * 0.132, 1.395, -2.548, 0.051, 0.747, 1.029);
    p(borde, u - s * 0.149, 1.599, -2.759, 0.339, 0.056, 0.339, poste, 0, 0, PI / 2);
    for (let i = 0; i < 5; i++) {
      p('#94b461', u - s * 0.148, 1.071 + 0.05 * cos(i), -2.959 + 0.201 * i, 0.055, 0.368 + 0.147 * cos(i), 0.224);
      for (let k = 0; k < 3; k++)
        p(k === 1 ? '#bf5430' : nogal, u - s * 0.148, 0.891 - 0.148 * k, -2.957 + 0.202 * i, 0.026, 0.094, 0.1);
    }
    const tela = s < 0 ? '#356b65' : '#992f2f';
    for (let i = -1; i <= 1; i++) p(tela, u - s * 0.089, 1.026, -0.382 + 0.153 * i, 0.073, 0.532 + 0.051 * cos(i), 0.163);
    p('#ffe4a3', u - s * 0.14, 0.83, -0.382, 0.028, 0.064, 0.475);
    for (let i = 0; i < 4; i++) p(azul, u - s * 0.03, 0.387, -1.259 + 0.568 * i, 0.054, 0.364, 0.396, cubo, 0.785);
  }
  // Exterior recortado como una casa de juguete. Baldosas y macetas
  // a ambos lados de los peldaños marcan la salida a la calle.
  p('#38222b', 0, -0.644, -0.496, 10.884, 0.706, 9.338);
  p(nogal, 0, -0.504, -0.497, 11.115, 0.11, 9.598);
  p('#bc8749', 0, -0.446, -0.497, 11.164, 0.036, 9.623);
  for (let i = 0; i < 19; i++)
    for (let k = 0; k < 16; k++) {
      if (i >= 2 && i < 17 && k >= 2 && k < 14) continue;
      p((i + 2 * k) % 3 ? '#ac8664' : '#cfa368', (i - 9) * 0.571, -0.277, -0.508 + (k - 7.5) * 0.581, 0.562, 0.155, 0.576);
    }
  for (const s of lados) {
    for (let i = 0; i < 11; i++) {
      const z = 2.936 - i * 0.678;
      const x = s * 4.937;
      const y = 0.335 + 0.091 * sin(i * 1.666);
      p('#924325', x, -0.011, z, 0.533, 0.392, 0.555, poste);
      p('#c55c31', x, 0.126, z, 0.627, 0.108, 0.621, poste);
      for (let k = 0; k < 6; k++) {
        const a = k * 2.4 + i;
        p(
          k % 2 ? '#475531' : '#598039',
          x + 0.248 * sin(a),
          y + 0.081 * sin(k * 1.183),
          z + 0.256 * cos(a),
          0.489,
          0.489,
          0.391,
          bola,
        );
        if (k % 2)
          p(
            i % 2 ? '#db3248' : '#ef9936',
            x + 0.185 * sin(a),
            y + 0.241 + 0.163 * sin(k * 1.183),
            z + 0.206 * cos(a),
            0.214,
            0.247,
            0.283,
            bola,
          );
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (1.751 + i * 0.7),
        z = 3.713;
      p('#6a3128', x, -0.102, z, 0.719, 0.229, 0.477);
      for (let k = 0; k < 6; k++) {
        p(
          k % 2 ? '#33644c' : '#649153',
          x + 0.243 * sin(k * 2.371),
          0.083,
          z + 0.146 * cos(k * 2.371),
          0.342,
          0.351,
          0.344,
          bola,
        );
        p(
          i % 2 ? '#dc5147' : '#ffc352',
          x + 0.241 * sin(k * 2.371),
          0.193 + 0.083 * cos(k),
          z + 0.173 * cos(k * 2.371),
          0.126,
          0.123,
          0.131,
          bola,
        );
      }
    }
  }
  p('#93613f', 0, -0.221, 3.713, 2.669, 0.214, 0.784);
  p('#e9b46b', 0, -0.147, 3.524, 2.633, 0.212, 0.443);
  for (const s of lados) p('#e7c982', s * 0.851, -0.041, 3.499, 0.082, 0.031, 0.416);
  p('#db983b', 3.007, 2.911, -3.849, 0.572, 0.572, 0.143, remate);
  reunir(sala);
  for (const g of [cubo, bola, poste, remate]) g.dispose();
}

/** Recorrido en U. La panadera trabaja a la izquierda, el mostrador queda a la derecha. */
export const PARADAS_PAN = [
  { x: -2.708, z: 1.757, cx: -2.638, cz: 0.151 },
  { x: 0, z: -1.256, cx: 0, cz: -2.53 },
  { x: 2.446, z: 1.797, cx: 2.657, cz: 0 },
];

export function montarObrador(sala: T.Group) {
  cuarto(sala);
  const zonas = PARADAS_PAN.map(() => new T.Group());
  sala.add(...zonas);
  const amasar = amasadora(zonas[0]);
  const { ciclo, animar } = horno(zonas[1]);
  cesta(zonas[2]);
  const elegir = (ray: T.Raycaster) => {
    const impacto = ray.intersectObjects(zonas, true).find(h => {
      for (let m: T.Object3D | null = h.object; m && m !== sala; m = m.parent) if (!m.visible) return false;
      return true;
    });
    if (!impacto) return -1;
    let m = impacto.object;
    while (m.parent && m.parent !== sala) m = m.parent;
    return zonas.indexOf(m as T.Group);
  };
  return {
    ciclo,
    elegir,
    paradas: PARADAS_PAN,
    mirar: mirarObrador,
    actualizar(dt: number, t: number, reducir: boolean, mirando: number) {
      if (!reducir && mirando === 1) ciclo.avanzar(dt);
      animar(reducir ? 0 : t, mirando === 1);
      amasar(reducir ? 0 : t, mirando === 0);
    },
  };
}
