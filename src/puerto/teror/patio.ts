import * as T from 'three';
import { TEROR } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import type { Manzana } from './calle';

const lados = [-1, 1];
const { PI, sin, cos } = Math;
const madera = '#694129',
  tea = '#8c4c32',
  canto = '#807165',
  ocre = '#b68b65';
const cal = '#fff5d9',
  laton = '#bc8546',
  hierro = '#283c3e';
const z = -21.47;

type Nota = NonNullable<Rincon['detalle']>['eco'];

/** La esfera expuesta no marca la hora. Al escuchar el recuerdo se
 * proyectan una aguja y dos luces sobre sus marcas de latón. */
function esferaAntigua(t: Taller, m: Manzana) {
  const {
    pieza: p,
    formas: { caja },
  } = t;
  const x = 30.724,
    y = 2.62;
  const rueda = new T.CylinderGeometry(0.5, 0.5, 1, 48).rotateZ(PI / 2);
  const moldura = new T.TorusGeometry(1, 0.056, 8, 48).rotateY(PI / 2);
  const marfil = m.tenido(t.materiales.cal, '#fae3aa');
  const esferaVieja = t.superficie(rueda, marfil, x, y, z, 0.166, 2.218, 2.218, 2.216);
  esferaVieja.userData.esferaAntigua = true;
  const superficies = [esferaVieja];
  p(rueda, madera, 30.897, y, z, 0.391, 2.553, 2.553);
  p(moldura, hierro, x, y, z, 1.386, 1.211, 1.211);
  p(moldura, laton, x - 0.035, y, z, 0.946, 1.127, 1.127);
  p(rueda, '#9b7b53', x - 0.086, y, z, 0.034, 1.422, 1.422);
  p(rueda, cal, x - 0.111, y, z, 0.03, 1.367, 1.367);
  p(rueda, '#f8ce75', x - 0.134, y, z, 0.04, 0.504, 0.504);
  p(rueda, '#925328', x - 0.15, y, z, 0.081, 0.235, 0.235);
  for (const s of lados) {
    p(caja, tea, x + 0.122, 1.427, z + s * 0.682, 0.285, 1.173, 0.22);
    p(caja, madera, x - 0.085, 0.983, z + s * 0.682, 0.716, 0.347, 0.391);
  }
  const peana = t.superficie(caja, m.tenido(t.materiales.cal, canto), 30.474, 0.921, z, 0.838, 0.237, 2.55, 1.294);
  superficies.push(peana);
  p(caja, laton, 30.126, 1.081, z, 0.136, 0.146, 0.812);
  for (let i = 0; i < 60; i++) {
    const a = (PI * i) / 30;
    p(
      caja,
      i % 5 ? ocre : hierro,
      x - 0.125,
      y + 1.018 * cos(a),
      z + 1.018 * sin(a),
      0.045,
      i % 5 ? 0.046 : 0.102,
      i % 5 ? 0.015 : 0.039,
      -a,
    );
  }
  const f = m.frente(x, z, -PI / 2);
  // Trazo a trazo para que se lean desde el camino y desde el banco.
  const horas = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (const [i, palotes] of horas.entries()) {
    const a = (PI * i) / 6;
    for (let j = 0; j < palotes.length; j++) {
      const letra = palotes[j],
        v = (j - (palotes.length - 1) / 2) * 0.083;
      for (const s of letra === 'I' ? [0] : lados) {
        const u = v + (letra === 'V' ? s * 0.029 : 0);
        f.d(
          caja,
          hierro,
          0.845 * sin(a) + u * cos(a),
          y + 0.845 * cos(a) - u * sin(a),
          0.136,
          0.022,
          0.176,
          0.022,
          0,
          -a - s * (letra === 'X' ? 0.449 : 0.313),
        );
      }
    }
  }
  m.hitos.push({ nombre: TEROR.esfera.nombre, superficies });
  rueda.dispose();
  moldura.dispose();
  return ecoDelPatio(t.escena, x, y);
}

/** Cada bronce tiene un lado y un tinte aun sin sonido. */
export function ecoDelPatio(escena: T.Group, x: number, y: number) {
  const colores = ['#ff9b33', '#59c4d2'];
  const luces = lados.map((s, i) => {
    const material = new T.MeshStandardMaterial({ color: laton, emissive: colores[i], emissiveIntensity: 0 });
    const gema = new T.Mesh(new T.IcosahedronGeometry(0.106, 1), material);
    gema.scale.x = 0.487;
    gema.position.set(x - 0.184, y, z + s * 0.557);
    escena.add(gema);
    return gema;
  });
  const pintura = new T.MeshBasicMaterial({ color: colores[0] });
  const aguja = new T.Mesh(new T.BoxGeometry(0.033, 0.039, 0.693).translate(0, 0, 0.313), pintura);
  aguja.position.set(x - 0.233, y, z);
  aguja.visible = false;
  aguja.name = 'eco-del-patio';
  escena.add(aguja);
  let anterior = -1;
  let edad = 0;
  function actualizar(dt: number, eco: Nota, reducir: boolean) {
    if (!eco && anterior === -1) return;
    if (anterior !== (eco?.indice ?? -1)) edad = 0;
    anterior = eco?.indice ?? -1;
    edad += dt;
    aguja.visible = !!eco;
    luces.forEach((g, i) => {
      g.material.emissiveIntensity = eco?.voz === i ? (reducir ? 0.879 : 0.493 + 1.89 * Math.exp(-4.84 * edad)) : 0;
    });
    if (!eco) return;
    pintura.color.set(colores[eco.voz]);
    aguja.rotation.x = (eco.voz ? 0 : PI) + (reducir ? 0 : 0.419 * Math.exp(-9.45 * edad) * sin(24 * edad));
  }
  return { aguja, materiales: luces.map(g => g.material), actualizar };
}

function galeria(t: Taller, m: Manzana) {
  const {
    pieza: p,
    formas: { caja, esfera, poste },
  } = t;
  const blanco = m.tenido(t.materiales.cal, cal);
  const ancho = 12.427;
  const x = 25.303;
  t.superficie(caja, blanco, 32.226, 2.185, z, 2.478, 4.413, 16.24, 2.448);
  m.tejado(32.226, 4.393, z, 2.831, 16.54, 0.742);
  // Tarima empedrada bajo el corredor y mosaico del jardín.
  t.superficie(caja, m.tenido(t.materiales.adoquin, '#e3bd83'), 24.366, 0.388, z, 13.631, 0.833, 13.736, 1.617);
  p(caja, canto, 24.175, 0.811, z, 12.799, 0.023, 2.071);
  for (let i = 0; i < 34; i++) {
    for (let j = 0; j < 5; j++) {
      const acento = j === 2 && i % 4 === 0;
      p(
        caja,
        acento ? '#517d68' : j % 4 === 0 ? '#ab6852' : '#eed0a6',
        17.763 + 0.369 * i,
        0.829,
        z + 0.391 * (j - 2),
        0.356,
        0.021,
        0.372,
      );
      if (acento) p(caja, '#f1cb84', 17.763 + 0.369 * i, 0.842, z, 0.172, 0.013, 0.172, 0, PI / 4);
    }
  }
  for (const s of lados) {
    const fondo = z + s * 7.451;
    t.superficie(caja, blanco, x, 2.195, fondo, ancho, 4.411, 1.361, 2.263);
    m.tejado(x, 4.386, fondo, ancho + 0.317, 1.672, 0.417);
    const pilar = z + s * 4.548;
    const f = m.frente(x, z + s * 6.765, s > 0 ? PI : 0);
    f.d(caja, '#806c59', 0, 1.099, 0.071, 11.507, 0.602, 0.175);
    for (const u of [-4.25, -2.041, 2.041, 4.25]) {
      f.d(caja, tea, u, 2.474, 0.102, 1.253, 1.938, 0.196);
      f.luz(u, 2.628, 0.221, 1.014, 1.324, 0.065);
      for (const a of [-1, 0, 1]) f.d(caja, madera, u + a * 0.323, 2.628, 0.257, 0.038, 1.394, 0.036);
      for (const a of lados) {
        f.d(caja, madera, u, 2.63 + a * 0.206, 0.256, 1.012, 0.041, 0.046);
        f.d(caja, '#935739', u + a * 0.599, 2.437, 0.25, 0.123, 1.927, 0.143);
      }
      f.d(caja, madera, u, 1.552, 0.236, 1.544, 0.161, 0.26);
    }
    for (const u of [20.461, 23.897, 26.695, 29.957]) {
      p(caja, canto, u, 1.019, pilar, 0.479, 0.425, 0.478);
      p(caja, '#b19b7c', u, 1.282, pilar, 0.514, 0.116, 0.506);
      p(caja, madera, u, 2.631, pilar, 0.216, 2.656, 0.223);
      for (const k of lados) {
        p(caja, tea, u + k * 0.345, 3.535, pilar, 0.129, 0.929, 0.171, 0, 0, -0.837 * k);
        p(caja, madera, u, 3.777 + k * 0.093, pilar, 1.086 + 0.219 * k, 0.179, 0.256);
      }
    }
    p(caja, madera, x, 3.996, pilar, 11.294, 0.247, 0.249);
    for (let i = 0; i < 19; i++) p(caja, tea, 19.93 + i * 0.592, 4.157, z + s * 5.528, 0.116, 0.177, 2.728, -s * 0.198);
    // Porticado continuo a ambos lados con teja hacia el patio.
    m.tejado(x, 4.234, z + s * 5.556, 11.826, 2.849, 0.526);
    p(caja, '#bf674e', x, 4.215, z + s * 4.149, 11.896, 0.149, 0.158);
  }
  const fondo = -27.918;
  const base = t.superficie(caja, m.tenido(t.materiales.cal, '#9b7a56'), 25.296, 1.024, -27.843, 1.283, 0.459, 0.742, 1.04);
  const cruz = m.tenido(t.materiales.cal, tea);
  const eje = t.superficie(caja, cruz, 25.296, 2.486, fondo, 0.209, 2.621, 0.173, 1.279);
  const travesano = t.superficie(caja, cruz, 25.296, 3.071, fondo, 1.716, 0.199, 0.158, 1.279);
  for (const s of lados) {
    p(caja, madera, 25.296 + s * 0.062, 2.465, fondo + 0.096, 0.019, 2.601, 0.021);
    p(caja, laton, 25.296 + s * 0.791, 3.071, fondo, 0.069, 0.203, 0.178);
    p(caja, laton, 25.296, 3.071 + s * 0.641, fondo, 0.218, 0.048, 0.193);
    p(caja, ocre, 25.296, 1.121 + s * 0.154, -27.84, 1.381, 0.068, 0.8);
  }
  p(poste, laton, 25.296, 3.071, fondo + 0.132, 0.19, 0.05, 0.19, PI / 2);
  p(esfera, '#ffcc6f', 25.296, 3.071, fondo + 0.179, 0.065, 0.067, 0.067);
  p(caja, laton, 25.296, 1.078, -27.437, 0.527, 0.162, 0.083);
  m.hitos.push({ nombre: TEROR.cruzSiglo.nombre, superficies: [base, eje, travesano] });
}

/** Hojas con nervio central, ancladas por el pecíolo y sueltas arriba. */
function hoja(largo: number, alto: number, ancho: number) {
  const pos: number[] = [],
    peso: number[] = [],
    ids: number[] = [];
  for (let i = 0; i < 7; i++) {
    const u = i / 6,
      r = 0.006 + ancho * Math.sin(PI * u) ** 0.73;
    const y = alto * (1.72 * u - 0.845 * u * u) + 0.409 * largo * sin(u * PI);
    for (const s of [-1, 0, 1]) {
      pos.push(s * r, y - Math.abs(s) * r * 0.389, u * largo);
      peso.push(u * u * 0.593);
    }
    if (i === 6) continue;
    for (let j = 0; j < 2; j++) {
      const a = i * 3 + j;
      ids.push(a, a + 3, a + 1, a + 3, a + 4, a + 1, a + 1, a + 3, a, a + 1, a + 4, a + 3);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('flexion', new T.Float32BufferAttribute(peso, 1));
  g.setIndex(ids);
  // Cada cara lleva su normal, también si se mira desde el corredor.
  const cara = g.toNonIndexed();
  g.dispose();
  cara.computeVertexNormals();
  return cara;
}
export function jardin(t: Taller, m: Manzana) {
  galeria(t, m);
  const {
    pieza: p,
    formas: { caja, esfera, poste },
  } = t;
  const hojas = [
    hoja(1.48, -0.131, 0.219),
    hoja(1.127, 0.752, 0.237),
    hoja(0.681, 1.187, 0.176),
    hoja(0.689, 0.761, 0.131),
    hoja(0.427, 1.047, 0.096),
  ];
  for (const i of [0, 1]) {
    const x = i ? 27.657 : 22.634;
    const w = i ? 2.492 : 3.156;
    for (const s of lados) {
      const u = z + 2.505 * s;
      p(caja, canto, x, 0.912, u, w, 0.237, 2.526);
      p(caja, '#c89a64', x, 1.057, u, w + 0.081, 0.087, 2.61);
      p(caja, '#54773e', x, 1.092, u, w - 0.205, 0.095, 2.327);
      const alta = s === (i ? -1 : 1);
      if (alta) {
        const h = 4.773 - 0.857 * i;
        p(poste, madera, x, (h + 1) / 2, u, 0.231, h - 1, 0.253);
        for (let j = 0; j < 16; j++)
          p(poste, j % 3 ? tea : '#a47847', x, h - 0.168 * j, u, 0.335 - 0.004 * j, 0.125, 0.347 - 0.004 * j);
        for (let j = 0; j < 18; j++) t.fronda(hojas[j % 3], ['#4d803d', '#529048', '#84ad56'][j % 3], x, h, u, 2.4 * j);
      }
      for (let j = 0; j < 3; j++) {
        const a = x + (j - 1) * 0.719,
          b = u + s * (j % 2 ? 0.593 : -0.541);
        for (let k = 0; k < 8; k++)
          t.fronda(hojas[3 + (k % 2)], k % 2 ? '#347244' : '#81a141', a, 1.138, b, 2.397 * (k + j * 0.314));
        for (let k = 0; k < 4; k++) {
          const v = 1.432 + 0.148 * k;
          p(esfera, k % 3 ? '#df646e' : '#f6b85d', a + 0.198 * cos(j + k), v, b + 0.226 * sin(2 * k), 0.126, 0.148, 0.127);
          p(esfera, '#ffdea6', a + 0.173 * cos(j + k), v + 0.097, b + 0.209 * sin(2 * k), 0.058, 0.061, 0.053);
        }
      }
    }
  }
  for (const g of hojas) g.dispose();
  return esferaAntigua(t, m);
}
