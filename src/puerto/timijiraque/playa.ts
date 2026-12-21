import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TIMIJIRAQUE as t } from '../../data/dialogos';
import {
  CALLE,
  MEDIO,
  PIE,
  SOMBRA,
  PALMAS,
  rampa,
  segunda,
  atajo,
  gradas,
  arena,
  rompiente,
} from '../sitios/timijiraque-plano';
import { type Cantera, type Punto, negro, lava } from './cantera';
const { PI, cos, sin } = Math;
const cemento = ['#c8af97', '#c7ac93', '#bda690', '#ccb099', '#c4a995'];
export function rampas(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { caja },
  } = o.t;
  function losas(x: number, u: number, z: number, v: number, piso: (z: number) => number) {
    const n = Math.ceil((v - z) / 0.794);
    const paso = (v - z) / n;
    c.tramo((x + u) / 2, z, (x + u) / 2, v, piso(z) - 0.021, piso(v) - 0.021, u - x, '#8e7266', 2.463);
    for (let i = 0; i < n; i++) {
      const a = z + paso * i,
        b = a + paso - 0.018;
      c.tramo((x + u) / 2, a, (x + u) / 2, b, piso(a), piso(b), u - x, c.elige(cemento), 0.035);
    }
  }
  const alta = () => CALLE,
    planta = () => MEDIO;
  losas(-0.13, 3.825, -13.21, -9.244, alta);
  losas(0.018, 3.809, -9.244, 3.737, rampa);
  losas(0.019, 3.811, 3.737, 21.387, planta);
  losas(0.018, 6.127, 21.387, 24.235, planta);
  losas(3.27, 6.127, 24.235, 26.984, planta);
  losas(3.674, 7.097, -4.213, 6.288, segunda);
  losas(3.674, 7.097, 6.288, 10.261, planta);
  losas(3.721, 7.159, -6.483, -4.213, () => PIE);
  // Las tres coronaciones se interrumpen en los descansillos.
  c.muro(0.065, -9.21, 0.065, 24.255, CALLE + 0.682, CALLE + 0.682, MEDIO - 0.27);
  c.muro(3.777, -12.861, 3.777, -9.244, CALLE + 0.624, CALLE + 0.624, PIE - 0.16);
  c.muro(3.777, -9.244, 3.777, 3.737, CALLE + 0.624, MEDIO + 0.624, PIE - 0.16);
  c.muro(3.777, 3.737, 3.777, 6.444, MEDIO + 0.624, MEDIO + 0.624, PIE - 0.13);
  c.muro(3.777, 10.233, 3.777, 12.964, MEDIO + 0.624, MEDIO + 0.624, PIE - 0.16);
  c.muro(3.777, 15.669, 3.777, 21.42, MEDIO + 0.624, MEDIO + 0.624, PIE - 0.16);
  c.muro(3.778, -6.514, 7.133, -6.514, PIE + 0.533, PIE + 0.533, PIE - 0.32);
  c.muro(7.074, -4.217, 7.074, 6.289, PIE + 0.452, MEDIO + 0.452, PIE - 0.231);
  c.muro(7.074, 6.289, 7.074, 10.217, MEDIO + 0.452, MEDIO + 0.452, PIE - 0.231);
  c.muro(3.611, 10.217, 7.095, 10.217, MEDIO + 0.452, MEDIO + 0.452, PIE - 0.179);
  c.muro(3.751, 21.427, 6.105, 21.427, MEDIO + 0.538, MEDIO + 0.538, PIE - 0.233);
  c.muro(6.104, 21.42, 6.104, 27.182, MEDIO + 0.538, MEDIO + 0.538, PIE - 0.256);
  c.muro(-0.034, 27.116, 6.104, 27.116, CALLE + 0.344, MEDIO + 0.452, PIE - 0.25);
  c.muro(0.034, 24.288, 3.317, 24.288, CALLE + 0.525, MEDIO + 0.525, MEDIO - 0.169);
  function escalera(x: number, u: number, z: number, v: number, piso: (x: number) => number, n: number) {
    const l = (u - x) / n,
      d = v - z;
    for (let i = 0; i < n; i++) {
      const a = x + l * i,
        b = a + l,
        y = piso((a + b) * 0.5);
      c.tramo(a, (z + v) / 2, b + 0.006, (z + v) / 2, y, y, d, c.elige(cemento), 2.034);
      o.bloque('#f4dcaf', b - 0.019, y + 0.004, (z + v) / 2, 0.043, 0.009, d);
    }
    for (const a of [z, v]) {
      c.tramo(x, a, u, a, piso(x) + 0.37, piso(u) + 0.37, 0.208, '#fff4d8', 1.939);
      o.barra('#52565a', [x, piso(x) + 0.83, a], [u, piso(u) + 0.83, a], 0.052);
      for (let j = 0; j <= 4; j++) {
        const b = x + ((u - x) * j) / 4;
        o.barra('#645c5a', [b, piso(b) + 0.263, a], [b, piso(b) + 0.83, a], 0.048);
      }
    }
  }
  escalera(3.8, 6.71, 12.841, 15.791, gradas, 10);
  escalera(0, 3.271, 24.356, 26.983, atajo, 12);
  const flotador = new T.TorusGeometry(0.343, 0.087, 6, 24);
  for (const [x, y, z] of [
    [7.381, 0.979, 8.314],
    [4.074, 0.777, -3.017],
  ]) {
    pieza(flotador, '#fff0d6', x, y, z, 1, 1, 1, 0, PI / 2);
    for (let i = 0; i < 4; i++) {
      const a = 0.694 + i * 1.571;
      pieza(caja, '#ef4e2f', x + 0.054, y + 0.343 * cos(a), z + 0.343 * sin(a), 0.101, 0.15, 0.115, a);
    }
    o.bloque('#57453e', x - 0.115, y, z, 0.139, 0.81, 0.128);
  }
  flotador.dispose();
}

export function playa(o: Obras, c: Cantera) {
  const {
    azar,
    pieza,
    formas: { esfera },
  } = o.t;
  const paleta = ['#5c5457', '#594f52', '#5d555a', '#685e5e', '#5b5054'];
  const seco = ['#38363f', '#413d4a', '#46434a', '#433d46'];
  const grilla: Punto[][] = [];
  for (let i = 0; i <= 91; i++) {
    const a: Punto[] = [];
    const z = -15.724 + i * 0.502;
    for (let j = 0; j <= 36; j++) {
      const x = 3.63 + (j * (rompiente(z) + 1.34 - 3.63)) / 36;
      const u = i && i < 91 ? z + (azar() - 0.5) * 0.167 : z;
      const y = arena(x, u) + (azar() - 0.49) * 0.013;
      a.push([x, y, u]);
      if (i && j) {
        const q = grilla[i - 1];
        const v = x / rompiente(z);
        const luz = 1 - 0.177 * Math.sin(0.253 * x + 0.36 * z) ** 2 - 0.042 * azar();
        c.cara(c.elige(v > 0.926 ? seco : paleta), q[j - 1], a[j - 1], a[j], q[j], luz);
      }
    }
    grilla.push(a);
  }
  for (let i = 0; i < 1660; i++) {
    const z = -11.213 + 34.935 * azar();
    const x = i < 391 ? 7.243 + azar() * 0.725 : 7.328 + (rompiente(z) - 7.35) * azar();
    const r = (0.014 + 0.043 * azar()) * (i < 391 ? 1.967 : 0.829);
    const tinte = c.elige(i % 5 ? negro : lava),
      y = arena(x, z) + 0.009;
    if (i < 391) pieza(esfera, tinte, x, y, z, r * 1.63, r * 0.517, r, 0, x * 2.568);
    else {
      // En la arena, los granos más pequeños solo requieren las caras al sol.
      const a: Punto = [x - r, y, z - 0.793 * r],
        b: Punto = [x + 0.451 * r, y, z - r],
        d: Punto = [x + 1.41 * r, y, z + 0.647 * r],
        f: Punto = [x - 0.863 * r, y, z + r],
        l: Punto = [x + 0.233 * r, y + 0.527 * r, z];
      c.cara(tinte, a, b, l);
      c.cara(tinte, b, d, l);
      c.cara(tinte, d, f, l);
      c.cara(tinte, f, a, l);
    }
  }
  for (const lado of [-1, 1]) {
    for (let j = 0; j < 154; j++) {
      const z = lado < 0 ? -11.157 - azar() * 3.391 : 26.865 + azar() * 4.077;
      const x = 6.01 + azar() * 20.45;
      const h = lado > 0 && x < 14.11 ? 0.16 : 0.84;
      c.roca(
        x,
        arena(x, z) - 0.267,
        z,
        0.387 + azar() * 0.748,
        azar() * h + 0.384,
        0.432 + azar() * 0.683,
        lava,
        z + x,
      );
    }
  }
}

export function sombrillas(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { poste, esfera },
    azar,
  } = o.t;
  const paja = ['#d7a455', '#be813d', '#dda850', '#b17130', '#f0b765', '#e7b554'];
  const sombra = t.sombra.nombre;
  for (const z of PALMAS) {
    const x = SOMBRA,
      y = arena(x, z);
    o.tocar(sombra, '#86603a', x, y + 1.311, z, 0.136, 2.904, 0.136, poste);
    // Nervios vistos desde abajo y dos hileras de flecos independientes.
    const faldon = new T.ConeGeometry(1.579, 0.738, 16, 1, true);
    const m = o.tocar(sombra, '#9b682d', x, y + 2.641, z, 1, 1, 1, faldon);
    if (m.material instanceof T.MeshStandardMaterial) m.material.side = T.DoubleSide;
    faldon.dispose();
    for (let j = 0; j < 82; j++) {
      const a = (j * PI) / 41;
      const p = (u: number, h: number, b = 0): Punto => [x + cos(a + b) * u, y + h, z + sin(a + b) * u];
      if (j % 8 === 0) o.barra('#764824', p(0.011, 2.811), p(1.444, 2.196), 0.048);
      for (let k = 0; k < 2; k++) {
        const f = 0.642 * k,
          r = 1.647 + 0.092 * azar() - f;
        const b = 2.124 + 0.382 * k - 0.191 * azar();
        const u = 0.749 - f,
          h = 2.696 + 0.354 * k;
        const tono = c.elige(paja);
        c.cara(tono, p(u, h, -0.051), p(u, h, 0.05), p(r, b, 0.038), p(r, b + 0.034, -0.04));
        c.cara(tono, p(r, b + 0.034, -0.04), p(r, b, 0.038), p(r + 0.015, b - 0.104 * azar()));
      }
    }
    pieza(esfera, '#94522d', x, y + 3.073, z, 0.136, 0.146, 0.137);
  }
}
export function parque(o: Obras, c: Cantera) {
  const { nombre } = t.parque;
  const {
    pieza,
    formas: { poste, caja, esfera },
  } = o.t;
  const azul = '#238ec1',
    oro = '#ffc34e',
    rojo = '#e65d43';
  o.tocar(nombre, '#bc6849', 9.824, 0.036, 25.283, 6.818, 0.261, 4.157);
  o.bloque('#358ca0', 9.824, 0.181, 25.283, 6.42, 0.037, 3.789);
  for (const [x, h] of [
    [8.395, 1.56],
    [10.881, 1.126],
  ]) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        pieza(poste, oro, x + a * 0.608, 1.432, 24.962 + b * 0.61, 0.137, 2.457, 0.137);
        pieza(esfera, rojo, x + a * 0.608, 2.688, 24.962 + b * 0.61, 0.125, 0.116, 0.125);
      }
    o.tocar(nombre, '#ca8342', x, h, 24.962, 1.396, 0.152, 1.377);
    const techo = new T.ConeGeometry(1.416, 0.772, 4).rotateY(PI / 4);
    o.tocar(nombre, azul, x, 3.052, 24.962, 1, 1, 1, techo);
    techo.dispose();
    for (const b of [-1, 1]) o.bloque(rojo, x, h + 0.412, 24.962 + b * 0.61, 1.142, 0.594, 0.103);
  }
  for (let j = 0; j < 8; j++) {
    const u = j / 7;
    o.bloque('#f6b049', 9.127 + u * 1.061, 1.52 - 0.435 * u - 0.213 * sin(u * PI), 24.951, 0.131, 0.126, 1.097);
  }
  for (const i of [-1, 1]) {
    o.barra('#e4583e', [9.01, 2.233, 24.96 + i * 0.578], [10.27, 1.903, 24.96 + i * 0.578], 0.075);
    o.barra(oro, [7.8, 1.543, 24.96 + i * 0.401], [6.81, 0.313, 24.96 + i * 0.401], 0.106);
  }
  for (let j = 1; j <= 6; j++) pieza(caja, azul, 7.8 - 0.144 * j, 1.543 - 0.176 * j, 24.961, 0.129, 0.087, 0.83);
  for (let j = 0; j < 12; j++) {
    const u = j / 12,
      v = (j + 1) / 12;
    const h = (a: number) => 1.179 - 0.864 * (1 - cos(a * PI)) * 0.5;
    c.tramo(11.522 + u * 1.469, 24.961, 11.522 + v * 1.469, 24.961, h(u), h(v), 0.717, oro, 0.086);
    for (const i of [-1, 1])
      c.tramo(
        11.522 + u * 1.469,
        24.961 + i * 0.345,
        11.522 + v * 1.469,
        24.961 + i * 0.345,
        h(u) + 0.137,
        h(v) + 0.137,
        0.076,
        rojo,
        0.173,
      );
  }
}
