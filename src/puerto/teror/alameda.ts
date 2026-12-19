import type * as T from 'three';
import { TEROR } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import type { Manzana } from './calle';

const { PI, sin, cos } = Math;

/** El primer tramo corre junto a la nave. La franja de piedra clara
 * gira hacia el portal y se prolonga en el mosaico del jardín. */
export function alameda(t: Taller, m: Manzana) {
  const {
    pieza: p,
    formas: { caja, esfera, poste },
  } = t;
  const tono = m.tenido(t.materiales.adoquin, '#b59878');
  t.superficie(caja, tono, 12.081, 0.002, -21.45, 11.054, 0.031, 17.191, 1.016);
  t.superficie(caja, m.tenido(t.materiales.adoquin, '#b1aa91'), 9.511, 0.011, -12.764, 6.094, 0.027, 2.218, 1.404);
  for (let j = 0; j < 20; j++) {
    const z = -13.319 - j * 0.811;
    for (let i = 0; i < 13; i++) {
      if ((j + i) % 7 > 1) continue;
      const x = 6.967 + i * 0.81;
      p(caja, (j + 2 * i) % 5 ? '#b69f81' : '#c3af93', x, 0.022, z, 0.767, 0.017, 0.785);
    }
  }
  const franja = '#dfceb0',
    junta = '#856c56';
  for (const s of [-1, 1]) {
    p(caja, junta, 11.347 + 0.922 * s, 0.026, -21.436, 0.115, 0.019, 16.494);
    p(caja, franja, 11.347 + 0.787 * s, 0.026, -21.436, 0.128, 0.021, 16.494);
    p(caja, junta, 12.993, 0.026, -21.47 + 1.627 * s, 4.264, 0.021, 0.134);
    p(caja, franja, 12.993, 0.026, -21.47 + 1.503 * s, 4.264, 0.023, 0.12);
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 24; j++) {
      p(caja, j % 3 ? '#d6b897' : '#c7ab8e', 10.995 + i * 0.698, 0.029, -29.269 + j * 0.682, 0.664, 0.019, 0.648);
    }
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 5; i++) {
      const x = 6.29 - j * 1.058;
      const y = 0.035 + (2.5 * (6.902 - x)) / 11.019;
      p(caja, (j + 2 * i) % 4 ? '#b69e85' : '#ccb299', x, y, -28.732 + i * 0.892, 1.048, 0.035, 0.856, 0, 0, -0.223);
    }
  // Azulejería de los extremos del acceso al palacio.
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const x = 11.352 + i * 0.279;
      p(caja, '#597769', x, 0.054, -21.47 + s * (1.241 - 0.279 * Math.abs(i)), 0.178, 0.02, 0.178, 0, PI / 4);
    }
  }
  // Naranjos de copa recortada con frutos en la parte baja.
  const superficies: T.Mesh[] = [];
  for (const lado of [-1, 1]) {
    const x = 14.817,
      z = -21.47 + lado * 4.787;
    const jardin = t.superficie(caja, m.tenido(t.materiales.cal, '#bda17a'), x, 0.147, z, 1.354, 0.297, 1.324, 1.334);
    superficies.push(jardin);
    p(caja, '#744531', x, 0.31, z, 1.098, 0.041, 1.112);
    superficies.push(t.superficie(poste, m.tenido(t.materiales.cal, '#80543b'), x, 1.344, z, 0.217, 2.269, 0.205, 1));
    p(esfera, '#426a39', x, 2.694, z, 1.192, 1.055, 1.198);
    for (let j = 0; j < 16; j++) {
      const a = j * 2.39,
        h = (j % 3) * 0.286;
      const u = x + 0.806 * sin(a),
        v = z + 0.816 * cos(a);
      p(esfera, j % 2 ? '#6a953e' : '#528641', u, 2.507 + h, v, 0.537, 0.58, 0.555);
      p(esfera, '#84a549', u, 2.713 + h, v, 0.461, 0.448, 0.419);
      p(esfera, j % 3 ? '#f68c24' : '#eec654', u + 0.362 * sin(a), 2.211 + h, v + 0.348 * cos(a), 0.101, 0.106, 0.107);
    }
  }
  m.hitos.push({ nombre: TEROR.alameda.nombre, superficies });
}
