import type { Obras } from '../sitios/pinar-taller';
import { type Cantera, negro } from './cantera';
import { TIMIJIRAQUE as t, PASEO_TIMIJIRAQUE as s } from '../../data/dialogos';
import { CALLE, PLAZA as Y } from '../sitios/timijiraque-plano';
const { cos, sin, PI } = Math;
const reja = '#3a4b4c',
  verde = '#237456',
  azul = '#309acc',
  nogal = '#855131';
function casa(o: Obras, c: Cantera) {
  const { nombre } = t.pozo;
  const x = -19.12;
  o.cal(x - 2.282, Y + 1.53, 9.282, 4.561, 3.073, 8.514, '#fff9e6');
  o.cal(x - 2.281, Y + 3.073, 9.282, 4.823, 0.248, 8.739);
  o.cal(x - 2.281, Y + 3.339, 9.282, 4.598, 0.343, 8.56);
  o.cal(x - 2.281, Y + 3.541, 9.282, 4.719, 0.119, 8.694, '#fce5cc');
  c.muro(x + 0.024, 5.067, x + 0.024, 13.512, Y + 0.432, Y + 0.432, Y - 0.318, Y - 0.318, 0.151, negro, '#846e5c');
  for (const z of [6.464, 8.509, 12.338]) {
    o.tocar(nombre, '#546879', x + 0.051, Y + 1.752, z, 0.081, 1.547, 1.162);
    o.bloque('#34474c', x + 0.099, Y + 1.599, z, 0.034, 1.191, 1.067);
    o.bloque('#e2c29f', x + 0.158, Y + 0.969, z, 0.277, 0.115, 1.334);
    o.t.ventanas.push([x + 0.124, Y + 1.643, z, 0.041, 1.236, 1.039]);
    for (let i = 0; i < 8; i++) o.bloque(reja, x + 0.187, Y + 1.713, z + (i - 3.5) * 0.151, 0.053, 1.452, 0.035);
    for (const i of [-1, 0, 1]) o.bloque(reja, x + 0.182, Y + 1.705 + i * 0.634, z, 0.046, 0.039, 1.141);
  }
  const z = 10.547;
  o.tocar(nombre, '#656052', x + 0.126, Y + 1.166, z, 0.263, 2.411, 1.411);
  for (const l of [-1, 1]) {
    o.bloque('#586f76', x + 0.278, Y + 1.157, z + l * 0.31, 0.071, 2.302, 0.587);
    o.bloque('#274451', x + 0.327, Y + 1.553, z + l * 0.301, 0.069, 1.177, 0.465);
    o.bloque('#d0b161', x + 0.436, Y + 1.172, z + l * 0.078, 0.151, 0.078, 0.073);
  }
  o.rotulo(nombre, s.agua, x + 0.183, Y + 2.748, z, 2.354, 0.436, '#15455f', '#fff0d4', PI / 2);
  o.rotulo(nombre, s.pozo, -12.003, Y + 0.646, 8.815, 1.821, 0.417, '#fffadb', '#28775e', PI / 2);
}
function bahia(o: Obras, c: Cantera) {
  const { nombre } = t.bahia;
  const x = -14.683;
  o.cal(x - 3.239, Y + 1.619, 18.759, 6.467, 3.241, 7.902, azul);
  o.cal(x - 3.221, Y + 3.226, 18.766, 6.756, 0.191, 8.336, '#e1f4ec');
  o.cal(x - 3.225, Y + 3.492, 18.764, 6.613, 0.362, 7.94, '#329fd7');
  o.cal(x - 3.216, Y + 3.721, 18.752, 6.794, 0.127, 8.112, '#c7e9ef');
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = o.t;
  c.muro(x, 14.875, x, 22.633, Y + 0.527, Y + 0.527, Y - 0.182, Y - 0.182, 0.174, negro, '#202e38');
  for (const [z, d] of [
    [15.894, 1.532],
    [18.193, 1.739],
    [21.074, 2.648],
  ]) {
    const entrada = z === 18.193;
    const h = entrada ? 2.176 : 1.393,
      y = Y + 2.193 - h * 0.5;
    o.tocar(nombre, nogal, x + 0.072, y, z, 0.189, h, d);
    for (const l of [-1, 1]) {
      o.bloque('#284250', x + 0.186, y, z + l * 0.242 * d, 0.068, h - 0.209, d * 0.411);
      o.t.ventanas.push([x + 0.221, y, z + l * 0.242 * d, 0.014, h - 0.256, d * 0.391]);
      o.bloque('#874730', x + 0.247, y + 0.072, z + l * 0.242 * d, 0.046, 0.051, d * 0.418);
      if (entrada) {
        o.bloque('#865131', x + 0.254, Y + 0.389, z + l * 0.244 * d, 0.094, 0.681, d * 0.467);
        o.bloque('#e1b354', x + 0.278, Y + 1.149, z + l * 0.069, 0.079, 0.208, 0.058);
      }
    }
    o.bloque('#633924', x + 0.152, Y + 2.213, z, 0.351, 0.104, d + 0.146);
    if (!entrada) o.bloque('#965c37', x + 0.176, Y + 0.811, z, 0.377, 0.151, d + 0.092);
  }
  for (const z of [16.154, 21.181])
    o.rotulo(nombre, s.cafe, x + 0.098, Y + 2.776, z, 2.115, 0.597, '#613c2c', '#f5cd7a', PI / 2, true);
  const h = Y + 2.791,
    z = 18.184;
  pieza(esfera, '#21313e', x + 0.104, h, z, 0.089, 0.261, 0.261);
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7;
    pieza(caja, '#202b39', x + 0.104, h + 0.391 * cos(a), z + 0.391 * sin(a), 0.067, 0.207, 0.054, a);
  }
  // Cubierta acanalada de la terraza, listones y barandilla a la calle.
  for (let i = 0; i < 21; i++)
    pieza(
      caja,
      i % 2 ? '#fff5dc' : '#dbdbd1',
      x - 1.771,
      Y + 2.912,
      22.774 + i * 0.215,
      4.592,
      0.106,
      0.236,
      0,
      0,
      -0.088,
    );
  for (const u of [x + 0.373, x - 3.677])
    for (const v of [22.791, 26.764]) {
      pieza(poste, nogal, u, Y + 1.438, v, 0.133, 2.931, 0.133);
    }
  for (const v of [23.783, 25.837]) {
    pieza(poste, '#7b542c', x - 1.701, Y + 0.371, v, 0.148, 0.748, 0.149);
    pieza(poste, '#de9d54', x - 1.701, Y + 0.764, v, 1.169, 0.087, 1.173);
    for (const i of [-1, 1]) pieza(caja, '#b96335', x - 1.701 + i * 0.823, Y + 0.259, v, 0.413, 0.493, 0.528);
  }
  for (let i = 0; i < 11; i++) pieza(poste, reja, -11.704, Y + 0.375, 16.217 + 0.583 * i, 0.048, 0.751, 0.048);
  o.barra(reja, [-11.704, Y + 0.75, 16.217], [-11.704, Y + 0.75, 22.047], 0.061);
}
export function plaza(o: Obras, c: Cantera) {
  const paves = ['#bdaea0', '#b3a498', '#beb2a5', '#c1b4ab', '#b4a69e'];
  o.bloque('#87756a', -18.047, Y - 0.375, 16.134, 12.084, 0.672, 21.797);
  for (let j = 0; j < 20; j++) {
    const z = 5.361 + j * 1.082;
    for (let i = 0; i < 8; i++) {
      const x = -12.528 - i * 0.908;
      o.bloque(c.elige(paves), x, Y - 0.026, z + 0.536, 0.896, 0.051, 1.068);
    }
  }
  c.tramo(-12.128, 12.094, -10.171, 12.094, Y, CALLE, 2.892, '#c8af97', 0.633);
  for (const z of [10.647, 13.546]) {
    o.barra(verde, [-12.148, Y + 0.86, z], [-10.174, CALLE + 0.86, z], 0.061);
    for (let i = 0; i <= 3; i++) {
      const x = -12.148 + 0.654 * i,
        y = Y - ((Y - CALLE) * i) / 3;
      o.barra(verde, [x, y - 0.087, z], [x, y + 0.873, z], 0.06);
    }
  }
  c.muro(-12.013, 5.433, -12.013, 10.587, Y + 0.41, Y + 0.41, CALLE - 0.173);
  c.muro(-12.013, 13.674, -12.013, 26.809, Y + 0.148, Y + 0.148, CALLE - 0.126);
  c.muro(-18.9, 5.594, -12.016, 5.594, Y + 0.446, Y + 0.446, CALLE - 0.211);
  for (const x of [-17.941, -13.026]) {
    o.bloque('#91592f', x, Y + 0.131, 6.831, 1.071, 0.254, 1.12);
    for (const j of [-1, 1]) {
      o.bloque('#f4d296', x + 0.553 * j, Y + 0.163, 6.831, 0.122, 0.326, 1.219);
      o.bloque('#ebc48a', x, Y + 0.163, 6.831 + 0.547 * j, 1.112, 0.326, 0.124);
    }
    for (let i = 0; i < 19; i++) {
      const a = 2.4 * i;
      o.t.pieza(
        o.t.formas.esfera,
        i % 2 ? '#7b9b34' : '#527633',
        x + 0.394 * cos(a),
        Y + 0.332,
        6.831 + 0.354 * sin(a),
        0.159,
        0.24,
        0.167,
        0.41 * cos(a),
        0,
        0.619 * sin(a),
      );
    }
  }
  casa(o, c);
  bahia(o, c);
}
