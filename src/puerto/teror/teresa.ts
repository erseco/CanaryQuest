import * as T from 'three';
import { TEROR } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import type { Manzana } from './calle';
import { pilarVivo } from './alpispa';

const { PI, sin, cos } = Math;
const dorada = '#d7954c',
  sol = '#edb668',
  sombra = '#a96837',
  toba = '#99734e',
  caliza = '#fff3d7';
const pizarra = '#555557',
  hierro = '#254849',
  musgo = '#476b3c';
const lados = [-1, 1];
const x = 17.704,
  z = -4.191;

/** El pilar tiene dos gradas circulares y una taza octogonal. Las ocho
 * losas dejan plano el borde en el que se posa la alpispa. */
function labrarPilar(t: Taller, { tenido, hitos }: Manzana) {
  const {
    pieza: p,
    formas: { caja, esfera },
    materiales: { cal },
  } = t;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 32);
  const ocho = new T.CylinderGeometry(0.5, 0.5, 1, 8, 1, false, PI / 8);
  const vaso = new T.CylinderGeometry(0.5, 0.312, 1, 8, 1, false, PI / 8);
  const anillo = new T.TorusGeometry(0.5, 0.04, 5, 24).rotateX(-PI / 2);
  const laton = '#967549';
  p(disco, toba, x, 0.078, z, 3.719, 0.105, 3.719);
  p(disco, '#cfb482', x, 0.138, z, 3.71, 0.053, 3.71);
  p(disco, '#ad8d65', x, 0.217, z, 3.283, 0.128, 3.283);
  p(disco, '#e5bd7f', x, 0.285, z, 3.287, 0.05, 3.287);
  p(ocho, sombra, x, 0.344, z, 2.823, 0.118, 2.823);
  p(ocho, sol, x, 0.421, z, 2.812, 0.061, 2.812);
  const taza = t.superficie(ocho, tenido(cal, dorada), x, 0.551, z, 2.726, 0.302, 2.726, 1.3);
  const agua = t.superficie(ocho, tenido(cal, '#4eacac'), x, 0.731, z, 2.516, 0.03, 2.516, 1.5);
  const superficies = [agua, taza];
  for (let k = 0; k < 8; k++) {
    const a = (PI * k) / 4,
      px = x + 1.172 * sin(a),
      pz = z + 1.172 * cos(a);
    p(caja, sombra, px, 0.686, pz, 1.077, 0.04, 0.268, 0, a);
    p(caja, sol, px, 0.755, pz, 1.03, 0.104, 0.235, 0, a);
    for (const s of lados) {
      p(
        caja,
        sol,
        px + 0.091 * sin(a) + s * 0.293 * cos(a),
        0.536,
        pz + 0.091 * cos(a) - s * 0.293 * sin(a),
        0.324,
        0.114,
        0.037,
        0,
        a,
      );
    }
    p(esfera, toba, x + 1.268 * sin(a), 0.538, z + 1.268 * cos(a), 0.118, 0.128, 0.037, 0, a);
    p(esfera, sol, x + 1.295 * sin(a), 0.538, z + 1.295 * cos(a), 0.057, 0.072, 0.022, 0, a);
  }
  p(vaso, sombra, x, 0.898, z, 0.709, 0.336, 0.709, PI);
  const columna = t.superficie(ocho, tenido(cal, '#dca053'), x, 1.349, z, 0.352, 0.915, 0.352, 0.853);
  superficies.push(columna);
  for (const [y, d] of [
    [0.923, 0.568],
    [1.019, 0.419],
    [1.561, 0.425],
    [1.772, 0.526],
    [1.956, 0.646],
  ]) {
    p(ocho, sol, x, y, z, d, 0.094, d);
    p(ocho, sombra, x, y - 0.051, z, d * 0.965, 0.034, d * 0.965);
  }
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    p(disco, sol, x + 0.17 * sin(a), 1.285, z + 0.17 * cos(a), 0.054, 0.45, 0.054);
  }
  p(vaso, dorada, x, 1.886, z, 0.617, 0.224, 0.617);
  p(anillo, sol, x, 1.996, z, 0.648, 1.055, 0.648);
  p(ocho, sombra, x, 2.047, z, 0.371, 0.086, 0.371);
  p(esfera, sol, x, 2.203, z, 0.179, 0.162, 0.179);
  for (const s of lados) {
    p(disco, laton, x + s * 0.269, 1.638, z, 0.097, 0.238, 0.097, 0, 0, PI / 2);
    p(disco, '#695539', x + s * 0.37, 1.635, z, 0.113, 0.05, 0.113, 0, 0, PI / 2);
    p(disco, '#303a3b', x + s * 0.395, 1.634, z, 0.078, 0.012, 0.078, 0, 0, PI / 2);
  }
  hitos.push({ nombre: TEROR.alpispa.nombre, superficies });
  for (const g of [disco, ocho, vaso, anillo]) g.dispose();
}

/** Hornacina oscura, pino y escudo en relieve. */
function pinoLabrado(t: Taller, { frente, tenido, hitos }: Manzana) {
  const { caja, esfera, poste } = t.formas;
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 16, 1, false, -PI / 2, PI).rotateX(-PI / 2);
  const bordon = new T.TorusGeometry(1, 0.081, 5, 18, PI);
  const pared = t.superficie(caja, tenido(t.materiales.cal, caliza), x, 1.487, -12.732, 11.876, 2.99, 0.62, 2.08);
  const p = frente(x, -12.422, 0);
  p.d(caja, '#817265', 0, 0.311, 0.06, 11.899, 0.6, 0.138);
  p.d(caja, caliza, 0, 2.201, 0.012, 4.632, 2.248, 0.323);
  p.d(arco, caliza, 0, 3.246, 0.015, 4.639, 3.593, 0.34);
  p.d(bordon, caliza, 0, 3.216, 0.026, 2.285, 1.826, 1.71);
  p.d(caja, pizarra, 0, 1.639, 0.18, 3.316, 2.798, 0.143);
  p.d(arco, pizarra, 0, 3.021, 0.18, 3.314, 3.211, 0.141);
  p.d(bordon, '#827c71', 0, 3.028, 0.24, 1.691, 1.651, 1.2);
  p.d(caja, '#3b3e40', 0, 1.801, 0.246, 2.814, 2.473, 0.094);
  p.d(arco, '#3b3e40', 0, 3.012, 0.246, 2.82, 2.629, 0.094);
  // Losas radiales y pináculos que continúan la curva.
  for (let i = 0; i < 11; i++) {
    const a = ((i + 0.5) * PI) / 11;
    p.d(
      caja,
      i === 5 ? '#b8ab95' : '#736e64',
      1.567 * cos(a),
      3.029 + 1.534 * sin(a),
      0.279,
      0.394,
      i === 5 ? 0.537 : 0.231,
      0.163,
      0,
      a - PI / 2,
    );
  }
  for (const s of lados) {
    p.d(caja, '#a69b89', s * 1.578, 1.904, 0.29, 0.26, 2.312, 0.158);
    p.d(caja, '#b4a58c', s * 1.558, 3.023, 0.337, 0.42, 0.169, 0.241);
    p.d(caja, caliza, s * 3.989, 3.023, 0, 4.007, 0.145, 0.847);
    p.d(caja, caliza, s * 2.357, 3.183, 0.027, 0.421, 0.535, 0.566);
    p.d(esfera, toba, s * 2.357, 3.65, 0.016, 0.213, 0.231, 0.213);
    p.d(caja, '#bfb195', s * 0.169, 1.822, 0.477, 0.053, 1.482, 0.071, 0, -s * 0.081);
  }
  p.d(poste, '#968670', 0, 1.899, 0.422, 0.337, 1.942, 0.246);
  // Ramillas talladas con tres niveles de hojas.
  for (let j = 0; j < 3; j++) {
    const y = 2.004 + j * 0.341;
    const d = 1.179 - 0.236 * j;
    for (const s of lados) {
      p.d(caja, '#b9a78a', s * d * 0.443, y, 0.47, d * 0.971, 0.083, 0.086, 0, s * 0.285);
      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        const h = y + 0.226 + 0.15 * u - 0.266 * u * u;
        p.d(esfera, '#968b71', s * (0.071 + d * 0.851 * u), h, 0.469, 0.246, 0.197, 0.138);
        p.d(esfera, '#c7b58b', s * (0.039 + d * 0.877 * u), h + 0.081, 0.544, 0.213, 0.118, 0.074);
      }
    }
  }
  p.d(esfera, '#c9b890', 0, 3.199, 0.46, 0.188, 0.359, 0.099);
  p.d(caja, '#d1b680', 0, 3.836, 0.472, 0.75, 0.622, 0.114);
  p.d(caja, '#d1b680', 0, 3.58, 0.472, 0.527, 0.527, 0.115, 0, PI / 4);
  p.d(caja, '#93754c', 0, 3.866, 0.553, 0.618, 0.453, 0.118);
  for (let i = 0; i < 3; i++) p.d(caja, sol, 0, 3.731 + 0.129 * i, 0.614, 0.444, 0.043, 0.039, 0, 0.209);
  p.d(caja, '#edae5c', 0, 4.231, 0.492, 0.84, 0.127, 0.164);
  for (const s of [-1, 0, 1]) p.d(esfera, '#f1cb85', s * 0.311, 4.362, 0.493, 0.079, 0.13, 0.087, 0, -s * 0.4);
  p.d(caja, pizarra, 0, 5.448, 0, 0.133, 0.955, 0.112);
  p.d(caja, pizarra, 0, 5.587, 0, 0.676, 0.144, 0.139);
  // Taza contra la pared, con una boca bajo el tronco.
  const basin = t.superficie(caja, tenido(t.materiales.cal, '#9b8a70'), x, 0.308, -11.56, 3.322, 0.601, 1.483, 1.743);
  p.d(caja, '#bfb59c', 0, 0.651, 0.873, 3.364, 0.135, 1.548);
  p.d(caja, '#488887', 0, 0.729, 0.948, 3.003, 0.026, 1.128);
  p.d(poste, toba, 0, 1.318, 0.658, 0.171, 0.469, 0.176, PI / 2);
  p.d(poste, '#2d4341', 0, 1.318, 0.896, 0.114, 0.024, 0.114, PI / 2);
  hitos.push({ nombre: TEROR.pinoTallado.nombre, superficies: [pared, basin] });
  arco.dispose();
  bordon.dispose();
}

function escano(t: Taller, { frente, tenido, hitos }: Manzana, cx: number, canes: boolean) {
  const { caja, esfera, poste } = t.formas;
  const p = frente(cx, -9.736, 0);
  const respaldo = t.superficie(caja, tenido(t.materiales.cal, dorada), cx, 0.905, -10.045, 2.447, 0.824, 0.188, 1.321);
  const asiento = t.superficie(caja, tenido(t.materiales.cal, sol), cx, 0.47, -9.736, 2.54, 0.169, 0.681, 1.15);
  for (const s of lados) {
    for (const [h, w] of [
      [0.103, 0.427],
      [0.209, 0.314],
      [0.336, 0.366],
    ]) {
      p.d(poste, dorada, s * 0.973, h, 0, w, 0.163, w);
    }
    p.d(caja, dorada, s * 1.164, 0.68, 0.018, 0.193, 0.47, 0.697);
    p.d(esfera, sol, s * 1.153, 0.918, 0.236, 0.123, 0.114, 0.109);
    p.d(caja, sombra, s * 1.113, 1.135, -0.288, 0.199, 0.819, 0.282);
    p.d(caja, sol, s * 1.113, 1.516, -0.288, 0.275, 0.117, 0.342);
    p.d(esfera, dorada, s * 1.113, 1.694, -0.288, 0.125, 0.179, 0.119);
    p.d(caja, sombra, s * 0.759, 1.325, -0.291, 0.621, 0.119, 0.242);
    p.d(caja, sol, s * 0.332, 1.463, -0.295, 0.599, 0.126, 0.284, 0, -s * 0.468);
    p.d(caja, sombra, s * 0.672, 0.936, -0.178, 0.462, 0.449, 0.074, 0, 0.785);
    p.d(esfera, sol, s * 0.672, 0.936, -0.113, 0.221, 0.209, 0.053);
    for (let i = 0; i < 5; i++) {
      const a = PI * 0.4 * i;
      p.d(esfera, dorada, s * 0.672 + 0.126 * sin(a), 0.936 + 0.126 * cos(a), -0.068, 0.051, 0.056, 0.049);
    }
  }
  p.d(caja, dorada, 0, 1.336, -0.288, 0.584, 0.47, 0.236);
  p.d(caja, sombra, 0, 1.093, -0.126, 0.529, 0.556, 0.08);
  p.d(caja, sombra, 0, 0.804, -0.126, 0.373, 0.373, 0.08, 0, PI / 4);
  p.d(caja, sol, 0, 1.446, -0.123, 0.54, 0.092, 0.146);
  for (let i = -1; i <= 1; i++) p.d(caja, sol, i * 0.195, 1.541, -0.12, 0.073, 0.131, 0.119);
  if (canes) {
    // Abreviaturas en relieve de los dos escudos de piedra.
    for (const s of lados) {
      p.d(esfera, sol, s * 0.139, 0.932, -0.063, 0.078, 0.099, 0.037);
      p.d(esfera, sol, s * 0.156, 1.073, -0.063, 0.064, 0.055, 0.036);
      p.d(caja, sol, 0, 1.238, -0.078, 0.216, 0.12, 0.068);
    }
    p.d(caja, sol, 0, 1.069, -0.066, 0.062, 0.357, 0.058);
  } else {
    p.d(caja, sol, 0, 0.895, -0.06, 0.244, 0.244, 0.066, 0, PI / 4);
    p.d(caja, sol, 0, 1.166, -0.066, 0.053, 0.294, 0.055);
    p.d(caja, sol, 0, 1.19, -0.066, 0.193, 0.051, 0.054);
  }
  hitos.push({ nombre: TEROR.teresa.nombre, superficies: [respaldo, asiento] });
}

function verja(t: Taller, { frente, tenido, hitos }: Manzana, cx: number, cz: number, longitud: number, giro: number) {
  const { caja, esfera, poste } = t.formas;
  const p = frente(cx, cz, giro);
  const muro = t.superficie(
    caja,
    tenido(t.materiales.cal, caliza),
    cx,
    0.377,
    cz,
    giro ? 0.279 : longitud,
    0.758,
    giro ? longitud : 0.279,
    1.69,
  );
  hitos.push({ nombre: TEROR.teresa.nombre, superficies: [muro] });
  p.d(caja, '#a4a59a', 0, 0.776, 0, longitud, 0.08, 0.381);
  for (const h of [0.881, 1.581]) p.d(caja, hierro, 0, h, 0, longitud, 0.048, 0.045);
  const n = Math.floor(longitud / 0.173);
  for (let i = 1; i < n; i++) {
    const u = (i / n - 0.5) * longitud;
    p.d(poste, hierro, u, 1.292, 0, 0.033, 0.918, 0.033);
    p.d(caja, hierro, u, 1.729, 0, 0.086, 0.093, 0.069, 0, 0.785);
    if (i % 3 === 0) p.d(caja, hierro, u, 1.226, 0, 0.217, 0.217, 0.044, 0, 0.785);
  }
  const nPilares = Math.ceil(longitud / 3.3);
  for (let i = 0; i <= nPilares; i++) {
    const u = longitud * (i / nPilares - 0.5);
    p.d(caja, caliza, u, 0.932, 0, 0.346, 1.848, 0.373);
    p.d(caja, '#ada595', u, 1.821, 0, 0.41, 0.136, 0.415);
    p.d(caja, caliza, u, 1.941, 0, 0.454, 0.102, 0.473);
    p.d(esfera, '#afa699', u, 2.117, 0, 0.132, 0.169, 0.131);
  }
}

export function plazaTeresa(t: Taller, m: Manzana, frondoso: (x: number, z: number) => void) {
  const {
    pieza: p,
    formas: { caja, esfera, poste },
    materiales: { cal, adoquin },
  } = t;
  t.superficie(caja, m.tenido(adoquin, '#c7af91'), 17.907, 0.004, -4.826, 11.721, 0.024, 15.598, 1.317);
  t.superficie(caja, m.tenido(adoquin, '#ab9b88'), 9.56, 0.004, -8.32, 6.111, 0.027, 8.941, 1.527);
  for (const s of lados) {
    p(caja, '#a5785f', x + 3.229 * s, 0.024, -4.73, 0.14, 0.014, 14.946);
    p(caja, '#ada291', x, 0.023, z + s * 3.296, 11.24, 0.012, 0.12);
    for (let j = 0; j < 20; j++) {
      const a = j * PI * 0.1;
      const r = 2.411 + 0.172 * s;
      p(
        caja,
        (j + (s < 0 ? 1 : 0)) % 2 ? '#9c7d68' : '#dbc6a0',
        x + r * sin(a),
        0.024,
        z + r * cos(a),
        r * 0.301,
        0.017,
        0.333,
        0,
        a,
      );
    }
  }
  // Fachada más baja de las casas que dan a la reja del jardín.
  t.superficie(caja, m.tenido(cal, '#faedcd'), 23.897, 1.176, -4.677, 0.486, 2.387, 15.351, 2);
  p(caja, '#86776b', 23.577, 0.25, -4.687, 0.284, 0.51, 15.354);
  p(caja, '#b7714e', 23.848, 2.42, -4.738, 0.656, 0.137, 15.648);
  // Las ramas nacen detrás de la tapia y se descuelgan hacia la plaza.
  for (let k = 0; k < 4; k++) {
    const v = -10.998 + k * 3.636;
    p(caja, '#bda381', 23.619, 1.312, v, 0.178, 2.26, 0.198);
    p(caja, '#d7c5aa', 23.711, 2.425, v, 0.512, 0.154, 0.41);
    for (let j = 0; j < 11; j++) {
      const a = j * 2.5;
      const alto = 2.491 + 0.257 * sin(a) - (j % 4 === 1 ? 0.329 : 0);
      const b = v + 1.069 * cos(a);
      p(esfera, j % 3 ? '#508244' : '#769854', 23.61, alto, b, 0.331, 0.413, 0.578);
      if (j % 3 === 1) continue;
      for (const s of lados)
        p(esfera, j % 2 ? '#ee676d' : '#bc455b', 23.36, alto + 0.104 * s, b + s * 0.127, 0.134, 0.121, 0.183);
    }
  }
  verja(t, m, 12.396, 0.026, 4.963, PI / 2);
  verja(t, m, 12.396, -10.141, 4.401, PI / 2);
  verja(t, m, 15.55, 2.632, 6.316, 0);
  verja(t, m, 23.241, 2.641, 0.747, 0);
  for (const s of lados) {
    const u = s < 0 ? 13.561 : 21.882;
    p(poste, toba, u, 0.163, -0.724, 1.206, 0.291, 1.206);
    frondoso(u, -0.724);
    const v = x + 3.882 * s;
    p(caja, '#967c61', v, 0.181, -11.2, 2.041, 0.376, 1.583);
    p(caja, musgo, v, 0.413, -11.2, 1.903, 0.126, 1.531);
    frondoso(v, -11.198);
    for (let i = 0; i < 16; i++) {
      const a = (i % 5) * 0.331 - 0.676;
      const b = -10.64 - Math.floor(i / 5) * 0.278;
      const y = 0.516 + 0.16 * sin(i * 1.73 + 0.3);
      p(esfera, i % 3 ? musgo : '#89a442', v + a, y, b, 0.314, 0.446, 0.317);
      for (const k of lados)
        p(esfera, i % 4 ? '#dd4741' : '#ffd655', v + a + 0.118 * k, y + 0.336, b + 0.164, 0.102, 0.096, 0.104);
    }
  }
  labrarPilar(t, m);
  pinoLabrado(t, m);
  escano(t, m, 14.211, true);
  escano(t, m, 21.197, false);
  return pilarVivo(t, m.hitos, x, z);
}
