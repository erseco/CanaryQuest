import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BARBA } from '../../data/dialogos';
import type { Suelo } from '../../data/pueblos';

const { sin, cos } = Math;

/** Hojas de dos caras con nervio central. Sólo se mece el extremo
 * para que el cogollo conserve el contacto con la jardinera. */
function pencas({ t }: Obras, x: number, z: number, r: number) {
  for (let i = 0; i < 18; i++) {
    const h = r * (0.484 + i * 0.038),
      d = r * (0.876 - i * 0.036),
      a = i * 2.399;
    const g = new T.BufferGeometry();
    const v = [
      0,
      0.26,
      0,
      -0.117 * r,
      0.341 + h * 0.51,
      d * 0.66,
      0,
      0.36 + h * 0.536,
      d * 0.583,
      0,
      0.26,
      0,
      0,
      0.36 + h * 0.536,
      d * 0.583,
      0.117 * r,
      0.341 + h * 0.51,
      d * 0.66,
      0,
      0.36 + h * 0.536,
      d * 0.583,
      -0.117 * r,
      0.341 + h * 0.51,
      d * 0.66,
      0,
      0.33 + h,
      d,
      0,
      0.36 + h * 0.536,
      d * 0.583,
      0,
      0.33 + h,
      d,
      0.117 * r,
      0.341 + h * 0.51,
      d * 0.66,
    ];
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    g.setAttribute(
      'flexion',
      new T.Float32BufferAttribute([0, 0.16, 0.12, 0, 0.12, 0.16, 0.12, 0.16, 0.35, 0.12, 0.35, 0.16], 1),
    );
    t.fronda(g, ['#2d6d50', '#528e54', '#88ac64', '#78a466'][i % 4], x, 0, z, a);
    g.dispose();
  }
}

function flores(o: Obras, x: number, y: number, z: number, r: number, i: number) {
  const {
    pieza,
    formas: { esfera },
  } = o.t;
  const color = ['#f04769', '#ff985e', '#bb3472', '#f2ca59', '#fff2c3'][i % 5];
  pieza(esfera, '#437544', x, y, z, 0.734 * r, 1.04 * r, 0.686 * r);
  for (let j = 0; j < 7; j++) {
    const a = j * 2.397,
      dx = x + r * 0.63 * sin(a),
      dz = z + r * 0.504 * cos(a),
      h = y + (0.807 - 0.101 * j) * r;
    pieza(esfera, j % 2 ? '#7b9639' : '#80a957', dx, h, dz, r * 0.413, r * 0.357, r * 0.42, a, 0.719);
    pieza(
      esfera,
      color,
      dx + 0.063 * sin(a),
      h + 0.241 * r,
      dz + 0.15 * r,
      r * 0.254,
      r * 0.263,
      r * 0.25,
      1.4 * a,
      0.54,
    );
    if (i === 2)
      pieza(esfera, '#ffe7bc', dx + 0.063 * sin(a), h + 0.333 * r, dz + 0.287 * r, r * 0.112, r * 0.121, r * 0.15);
  }
}

export function sombra(o: Obras, x: number, z: number, w: number, d: number, i: number) {
  const {
    bloque,
    t: {
      pieza,
      formas: { esfera },
    },
  } = o;
  const madera = i === 2 ? '#376557' : i % 3 ? '#87553d' : '#a0734b';
  for (const lado of [-1, 1]) {
    const u = x + lado * (w * 0.5 - 0.133);
    bloque(madera, u, 1.26, z - 0.216, 0.143, 2.52, 0.143);
    bloque('#d6bd94', u, 0.14, z - 0.216, 0.236, 0.28, 0.236);
    o.barra(madera, [u, 1.897, z - 0.216], [u, 2.483, z - 0.739], 0.126);
  }
  bloque(madera, x, 2.503, z - 0.216, w, 0.158, 0.17);
  for (let j = 0; j <= 10; j++) bloque(madera, x + w * (j * 0.1 - 0.5), 2.624, z - d * 0.5, 0.087, 0.13, d);
  if (i === 2 || i === 5 || i === 6) {
    o.barra('#865032', [x - w * 0.5, 0.06, z - 0.19], [x - w * 0.5 + 0.11, 2.606, z - 0.212], 0.123);
    for (let j = 0; j < 34; j++) {
      const a = 2.382 * j;
      const u = x - w * 0.417 + w * 0.028 * j,
        f = z - 0.134 - 0.296 * (1 + sin(a));
      pieza(esfera, j % 3 ? '#728832' : '#497744', u, 2.768 + 0.045 * cos(a), f, 0.33, 0.213, 0.29, a, 0.932);
      if (j % 4 === 0)
        for (let k = 0; k < 4; k++)
          pieza(
            esfera,
            ['#77527d', '#794873', '#643867'][k % 3],
            u + 0.046 * cos(0.47 * k + a),
            2.484 - 0.084 * k,
            f,
            0.108 - k * 0.011,
            0.12,
            0.12,
          );
    }
  } else {
    for (let j = 0; j < 4; j++)
      bloque(j % 2 ? '#fff5cd' : '#eddaaf', x + ((j - 1.5) * w) / 4, 2.687, z - d * 0.5, w / 4, 0.04, d - 0.229);
  }
}

/** Tapias bajas con dos huecos, arriate volcánico y puerta de madera. */
export function jardin(o: Obras, r: Suelo['r'], centro: number, fachada: number, i: number, color: string) {
  const [x, , a, b] = r,
    { cal, bloque } = o;
  const ver = i === 2;
  for (const lado of [-1, 1]) {
    const izq = lado === 1 ? centro + 0.641 : x,
      der = lado === 1 ? a : centro - 0.641;
    const ancho = der - izq,
      u = (izq + der) * 0.5;
    cal(u, 0.274, b - 0.097, ancho, 0.552, 0.185, i % 3 ? '#fffae3' : '#b2a183');
    cal(u, 0.557, b - 0.097, ancho, 0.076, 0.212, '#fff5e3');
    cal(centro + lado * 0.708, 0.433, b - 0.1, 0.206, 0.864, 0.238);
    const v = lado === 1 ? a - 0.089 : x + 0.089;
    cal(v, 0.308, (b + fachada) * 0.5, 0.153, 0.616, b - fachada);
    bloque('#776152', u, 0.042, (b + fachada) * 0.5, ancho - 0.23, 0.091, b - fachada - 0.31);
    if (i < 11 || i % 3 === 0) {
      if ((i + (lado === 1 ? 1 : 0)) % 3 === 0) pencas(o, u, b - 0.832, 0.873 + 0.123 * sin(i));
      else flores(o, u, 0.717, b - 0.86, 0.761 + 0.179 * sin(u), i);
    }
    if ((i % 3 === 1 || ver) && lado === -1) flores(o, v + 0.216, 1.354, b - 0.667, 0.563, i + 2);
  }
  if (ver) o.tocar(BARBA.jardin.nombre, color, centro, 0.364, b - 0.087, 1.264, 0.66, 0.146);
  for (let j = 0; j < 8; j++)
    bloque(color, centro - 0.525 + 0.15 * j, 0.429 - 0.059 * cos(j * 0.889), b, 0.121, 0.843, 0.086);
  for (const y of [0.113, 0.626]) bloque(color, centro, y, b + 0.052, 1.16, 0.084, 0.061);
  o.barra(color, [centro - 0.496, 0.143, b + 0.063], [centro + 0.51, 0.597, b + 0.063], 0.089);
  for (let j = 0; j < 5; j++)
    bloque(
      j % 2 ? '#d8c29a' : '#d7b893',
      centro,
      0.044,
      b - 0.229 - j * (b - fachada - 0.497) * 0.25,
      1.014,
      0.09,
      0.386,
    );
}
