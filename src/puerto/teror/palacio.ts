import * as T from 'three';
import { TEROR } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import type { Manzana } from './calle';
import { jardin } from './patio';

const { PI, sin, cos } = Math;
const hilo = '#9e704e',
  sillar = '#b9875a',
  orla = '#e2bc84',
  cantera = '#917b65',
  cal = '#fff2d6';
const caoba = '#733f29',
  hierro = '#2f3b3b',
  colorHoja = '#455d4a';
const z = -21.47,
  x = 17.556;
const lados = [-1, 1];

/** Las huellas de los peldaños se centran en la rampa de paseo, con
 * una diferencia máxima de cinco centímetros en los extremos. */
function escalinata(t: Taller, m: Manzana) {
  const {
    pieza: p,
    formas: { caja, esfera, poste },
  } = t;
  const paso = 2.508 / 8;
  for (let i = 0; i < 8; i++) {
    const h = (i + 0.5) * 0.1,
      u = 15.048 + (i + 0.5) * paso;
    p(caja, hilo, u, h / 2, z, paso, h, 3.682);
    p(caja, i % 2 ? '#c3a585' : '#cca780', u, h - 0.021, z, paso + 0.022, 0.057, 3.781);
    p(caja, orla, u - paso / 2, h - 0.014, z, 0.033, 0.039, 3.822);
  }
  for (const s of lados) {
    const f = z + s * 2.114;
    p(caja, '#a98865', 16.327, 0.344, f, 2.553, 0.731, 0.477);
    p(caja, '#c7a17b', 16.693, 0.826, f, 1.976, 0.618, 0.416, 0, 0, 0.309);
    p(caja, orla, 16.688, 1.161, f, 2.038, 0.079, 0.497, 0, 0, 0.309);
    const u = 15.627;
    p(caja, cantera, u, 0.47, f, 0.786, 0.951, 0.763);
    for (const y of [0.13, 0.874, 1.046]) p(caja, y > 0.95 ? orla : hilo, u, y, f, 0.851, 0.121, 0.826);
    p(poste, hierro, u, 1.746, f, 0.083, 1.326, 0.083);
    for (const y of [1.207, 1.351, 2.184]) p(poste, hierro, u, y, f, 0.166, 0.142, 0.159);
    p(caja, '#ffcb71', u, 2.534, f, 0.291, 0.556, 0.281);
    t.ventanas.push([u, 2.549, f, 0.311, 0.464, 0.297]);
    for (const a of lados) for (const b of lados) p(poste, hierro, u + 0.164 * a, 2.549, f + 0.157 * b, 0.031, 0.531, 0.031);
    for (const y of [2.26, 2.818]) p(caja, hierro, u, y, f, 0.439, 0.061, 0.419);
    p(t.formas.piramide, hierro, u, 2.944, f, 0.324, 0.245, 0.31, 0, PI / 4);
    p(esfera, '#f2c573', u, 3.112, f, 0.051, 0.056, 0.054);
  }
  // Recercado de la base de las dos alas, con una roseta por tramo.
  const paño = m.frente(x, z, -PI / 2);
  for (const s of lados)
    for (let k = 0; k < 6; k++) {
      paño.d(caja, k % 2 ? cantera : '#897462', s * (2.661 + k * 0.971), 0.384, 0.064, 0.957, 0.784, 0.168);
    }
}

export function palacio(t: Taller, m: Manzana) {
  const {
    pieza: p,
    formas: { caja, esfera, poste },
  } = t;
  const blanco = m.tenido(t.materiales.cal, cal);
  const superficies: T.Mesh[] = [];
  const fachada = m.frente(x, z, -PI / 2);
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 18, 1, false, -PI / 2, PI).rotateX(-PI / 2);
  const bocel = new T.TorusGeometry(1, 0.083, 6, 22, PI);
  const reja = new T.TorusGeometry(0.5, 0.083, 5, 12);
  escalinata(t, m);
  for (const s of lados) {
    const cz = z + s * 4.793;
    superficies.push(t.superficie(caja, blanco, 18.614, 2.193, cz, 2.116, 4.382, 6.661, 2.196));
    for (const n of [3.373, 6.415]) {
      const u = n * s;
      fachada.d(caja, sillar, u, 2.465, 0.094, 1.971, 2.368, 0.215);
      fachada.d(caja, hilo, u, 2.461, 0.215, 1.684, 2.151, 0.124);
      fachada.d(caja, colorHoja, u, 2.459, 0.296, 1.457, 1.914, 0.103);
      fachada.luz(u, 2.736, 0.347, 1.214, 1.075);
      for (const q of lados) {
        fachada.d(caja, '#647754', u + q * 0.339, 1.873, 0.369, 0.563, 0.493, 0.071);
        fachada.d(caja, colorHoja, u + q * 0.145, 2.754, 0.398, 0.033, 1.162, 0.045);
      }
      for (const y of [2.476, 3.027]) fachada.d(caja, colorHoja, u, y, 0.398, 1.286, 0.046, 0.048);
      fachada.d(caja, orla, u, 1.266, 0.173, 2.186, 0.146, 0.465);
      fachada.d(caja, '#aa7e52', u, 3.681, 0.183, 2.143, 0.163, 0.283);
    }
    for (let i = 0; i < 11; i++)
      fachada.d(
        caja,
        i % 2 ? hilo : sillar,
        s * (i % 2 ? 7.88 : 7.787),
        0.229 + i * 0.388,
        0.063,
        i % 2 ? 0.434 : 0.642,
        0.364,
        0.167,
      );
  }

  // Portón abierto. El umbral es parte del paseo y se puede cruzar
  // sin abrir el diálogo de la fachada.
  superficies.push(t.superficie(caja, blanco, 18.614, 4.034, z, 2.116, 0.704, 2.937, 1.473));
  p(caja, hilo, 18.611, 4.431, z, 2.39, 0.152, 16.426);
  m.tejado(18.64, 4.503, z, 2.861, 16.531, 0.827);
  for (const s of lados) {
    const u = s * 1.781;
    for (let i = 0; i < 8; i++) {
      fachada.d(caja, i % 2 ? sillar : hilo, u, 1.011 + i * 0.32, 0.198, 0.628, 0.306, 0.417);
    }
    for (const [h, b] of [
      [0.923, 0.239],
      [1.113, 0.104],
      [3.385, 0.179],
      [3.568, 0.133],
    ]) {
      fachada.d(caja, orla, u, h, 0.203, 0.768, b, 0.539);
    }
    fachada.d(caja, sillar, u + s * 0.445, 2.311, 0.116, 0.148, 2.146, 0.254);
    // Dos hojas de tea abatidas contra las paredes del zaguán.
    const a = m.frente(18.642, z + s * 1.382, s > 0 ? PI : 0);
    a.d(caja, caoba, 0, 2.215, 0, 1.982, 2.819, 0.117);
    for (const h of [1.32, 2.179, 3.027]) {
      for (const k of lados) {
        a.d(caja, '#895136', k * 0.451, h, 0.071, 0.766, 0.664, 0.068);
        a.d(caja, caoba, k * 0.451, h, 0.114, 0.624, 0.508, 0.038);
      }
      a.d(caja, hierro, 0, h - 0.406, 0.074, 1.91, 0.068, 0.093);
    }
    a.d(reja, '#b68444', -0.651, 1.977, 0.151, 0.22, 0.21, 0.23);
    a.d(esfera, '#e5af55', -0.651, 2.079, 0.146, 0.054, 0.053, 0.058);
  }
  fachada.d(caja, sillar, 0, 3.755, 0.146, 4.649, 0.336, 0.462);
  fachada.d(caja, orla, 0, 3.944, 0.175, 4.776, 0.143, 0.582);
  fachada.d(arco, sillar, 0, 3.87, 0.341, 4.697, 3.745, 0.244);
  fachada.d(arco, '#e7bb83', 0, 3.874, 0.47, 4.219, 3.323, 0.056);
  fachada.d(arco, '#a3744c', 0, 3.874, 0.531, 3.971, 3.068, 0.104);
  fachada.d(bocel, orla, 0, 3.901, 0.487, 2.317, 1.888, 1.624);
  for (let i = 0; i < 15; i++) {
    const a = ((i + 0.5) * PI) / 15;
    fachada.d(
      caja,
      i === 7 ? '#d9b685' : '#bb915f',
      2.118 * cos(a),
      3.907 + 1.714 * sin(a),
      0.582,
      0.362,
      i === 7 ? 0.49 : 0.267,
      0.193,
      0,
      a - PI / 2,
    );
  }
  fachada.d(caja, '#7c5134', 0, 4.525, 0.628, 0.832, 0.696, 0.112);
  fachada.d(caja, '#7c5134', 0, 4.199, 0.628, 0.586, 0.586, 0.112, 0, PI / 4);
  fachada.d(caja, orla, 0, 4.51, 0.713, 0.146, 0.882, 0.113);
  fachada.d(caja, orla, 0, 4.63, 0.713, 0.717, 0.126, 0.112);
  fachada.d(caja, orla, 0, 5.095, 0.596, 0.137, 0.58, 0.118);
  fachada.d(caja, orla, 0, 5.278, 0.596, 0.567, 0.115, 0.118);
  for (const s of lados) {
    fachada.d(caja, orla, s * 0.617, 4.479, 0.655, 0.079, 1.149, 0.093, 0, s * 0.362);
    for (let j = 0; j < 3; j++) fachada.d(esfera, orla, s * (0.743 - j * 0.121), 4.199 + j * 0.246, 0.719, 0.099, 0.098, 0.086);
    fachada.d(poste, sillar, s * 2.293, 4.28, 0.236, 0.253, 0.57, 0.316);
    fachada.d(esfera, orla, s * 2.293, 4.704, 0.236, 0.189, 0.218, 0.193);
  }
  m.hitos.push({ nombre: TEROR.episcopal.nombre, superficies });
  for (const g of [arco, bocel, reja]) g.dispose();
  return jardin(t, m);
}
