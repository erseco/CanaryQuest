import * as T from 'three';
import type { TallerIglesia } from '../taller-iglesia';
import { FONDO } from './nave-plano';

const { PI, sin, cos, atan2 } = Math;
const marfil = '#fff0c7',
  oro = '#e3a23b',
  brillo = '#ffd76b',
  bronce = '#9d4e22',
  coral = '#e16b39',
  fondo = '#397c83';
const noche = '#37222a',
  caoba = '#602f22',
  cabello = '#432626',
  crema = '#f1c79a';
const z = FONDO + 0.22;
function cabeza(o: TallerIglesia, x: number, y: number, d: number, t: number, piel: string, pelo: string) {
  const { p, elipse, bola } = o;
  p(pelo, x, y + 0.027 * t, d - 0.026 * t, 0.333 * t, 0.386 * t, 0.303 * t, elipse);
  p(piel, x, y, d + 0.046 * t, 0.293 * t, 0.341 * t, 0.265 * t, elipse);
  for (const l of [-1, 1]) {
    p(noche, x + l * 0.062 * t, y + 0.004 * t, d + 0.171 * t, 0.021 * t, 0.041 * t, 0.019 * t, elipse);
    p('#fff4bb', x + l * 0.061 * t, y + 0.017 * t, d + 0.177 * t, 0.008 * t, 0.009 * t, 0.006 * t, bola);
    p(pelo, x + l * 0.061 * t, y + 0.057 * t, d + 0.159 * t, 0.048 * t, 0.009 * t, 0.015 * t, bola, 0, 0, -0.116 * l);
    for (let i = 0; i < 3; i++)
      p(
        pelo,
        x + l * (0.107 - 0.032 * i) * t,
        y + (0.093 + i * 0.028) * t,
        d + 0.115 * t,
        0.099 * t,
        0.093 * t,
        0.081 * t,
        elipse,
      );
  }
  p('#b16953', x, y - 0.087 * t, d + 0.164 * t, 0.046 * t, 0.009 * t, 0.011 * t, elipse);
  p(piel, x, y - 0.038 * t, d + 0.177 * t, 0.028 * t, 0.045 * t, 0.039 * t, bola);
}
function corona(o: TallerIglesia, x: number, y: number, d: number, t: number) {
  const { p, poste, bola, cubo } = o;
  p(oro, x, y, d, 0.345 * t, 0.104 * t, 0.311 * t, poste);
  p(brillo, x, y - 0.043 * t, d, 0.359 * t, 0.027 * t, 0.327 * t, poste);
  for (let i = 0; i < 9; i++) {
    const a = (2 * PI * i) / 9;
    p(
      i % 2 ? oro : brillo,
      x + sin(a) * 0.147 * t,
      y + 0.062 * t,
      d + cos(a) * 0.14 * t,
      0.084 * t,
      0.109 * t,
      0.071 * t,
      cubo,
      0,
      a,
      0.65,
    );
    p(
      i % 3 ? '#ae3635' : '#3e9182',
      x + sin(a) * 0.176 * t,
      y,
      d + cos(a) * 0.151 * t,
      0.037 * t,
      0.057 * t,
      0.043 * t,
      bola,
    );
  }
}
// Los pliegues se abren hacia el borde. El hueco bajo la tela
// se queda dentro del plinto de la figura.
function manto() {
  const g = new T.LatheGeometry(
    [
      [0.531, 0],
      [0.521, 0.084],
      [0.44, 0.32],
      [0.312, 0.71],
      [0.226, 0.934],
      [0.12, 1],
    ].map(([r, y]) => new T.Vector2(r, y)),
    64,
  );
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      a = atan2(x, z);
    const r = 1 + 0.064 * cos(a * 14) + 0.023 * sin(a * 7);
    p.setXYZ(i, x * r, p.getY(i), z * r);
  }
  g.computeVertexNormals();
  return g;
}
function mago(o: TallerIglesia, x: number, h: number, n: number, tela: T.BufferGeometry) {
  const { p, palo, poste, elipse } = o;
  const piel = [crema, '#c68653', '#76412a'][n],
    pelo = ['#d9b78e', caoba, '#342026'][n];
  const color = ['#9d2333', '#365283', '#246c61'][n],
    seda = ['#704367', '#b55932', '#8d2a39'][n];
  const d = z + 0.206,
    l = n === 1 ? -1 : 1;
  p(bronce, x, h + 0.048, d, 0.539, 0.088, 0.396, poste);
  p(color, x, h + 0.092, d, 0.459, 0.694, 0.327, tela);
  p(oro, x, h + 0.126, d, 0.483, 0.049, 0.368, poste);
  p(seda, x, h + 0.352, d - 0.064, 0.496, 0.561, 0.321, elipse);
  p(brillo, x, h + 0.582, d + 0.09, 0.356, 0.049, 0.209, poste);
  cabeza(o, x, h + 0.829, d, 0.81, piel, pelo);
  if (n !== 2) p(pelo, x, h + 0.728, d + 0.112, 0.233, 0.202, 0.095, elipse, 0, 0, 0.053 * l);
  corona(o, x, h + 0.993, d, 0.838);
  for (const lado of [-1, 1]) {
    const u = x + lado * 0.19,
      v = x + 0.032 * l + lado * 0.089;
    palo(seda, [x + lado * 0.124, h + 0.684, d], [u, h + 0.511, d + 0.081], 0.136);
    palo(color, [u, h + 0.511, d + 0.081], [v, h + 0.534, d + 0.199], 0.122);
    p(piel, v, h + 0.536, d + 0.206, 0.102, 0.107, 0.099, elipse);
    for (let j = 0; j < 4; j++)
      p(
        oro,
        x + lado * (0.082 + j * 0.024),
        h + 0.428 - j * 0.071,
        d + 0.165,
        0.026,
        0.057,
        0.024,
        o.bola,
        0,
        0,
        lado * 0.42,
      );
  }
  p(brillo, x + 0.039 * l, h + 0.545, d + 0.226, 0.137, 0.158, 0.136, o.vaso);
  p(oro, x + 0.039 * l, h + 0.621, d + 0.226, 0.165, 0.04, 0.161, poste);
  p('#8e333e', x + 0.039 * l, h + 0.657, d + 0.226, 0.056, 0.067, 0.053, elipse);
}
function virgen(o: TallerIglesia, tela: T.BufferGeometry) {
  const { p, elipse, palo, poste, cubo } = o;
  const d = z + 0.264;
  p('#b87926', 0, 1.539, d, 1.269, 0.159, 0.593, poste);
  p(marfil, 0, 1.614, d, 1.107, 1.328, 0.724, tela);
  p(oro, 0, 1.634, d, 1.207, 0.065, 0.771, poste);
  p('#fffdf0', 0, 1.674, d, 1.157, 0.034, 0.743, poste);
  for (const l of [-1, 1]) {
    // El galón sigue los dos bordes del manto.
    palo(oro, [l * 0.277, 1.671, d + 0.339], [l * 0.051, 2.797, d + 0.127], 0.038);
    for (let j = 0; j < 7; j++) {
      const u = j / 7;
      p(
        '#d7a753',
        l * (0.373 - 0.219 * u),
        1.746 + u * 0.88,
        d + 0.259 - 0.132 * u,
        0.066,
        0.079,
        0.053,
        cubo,
        0,
        0.291 * l,
        0.739,
      );
      p('#ecbf61', l * (0.204 - 0.162 * u), 1.778 + u * 0.902, d + 0.339 - 0.184 * u, 0.051, 0.056, 0.037, o.bola);
    }
    palo('#ffefca', [l * 0.161, 2.726, d], [l * 0.232, 2.389, d + 0.154], 0.19);
    palo(marfil, [l * 0.232, 2.398, d + 0.155], [l * 0.126, 2.442, d + 0.233], 0.162);
    p(crema, l * 0.121, 2.462, d + 0.246, 0.115, 0.121, 0.092, elipse);
  }
  p(oro, 0, 2.69, d + 0.032, 0.418, 0.083, 0.392, poste);
  // Aureola tras la corona, sin ocultar el rostro del Niño.
  for (let j = 0; j < 25; j++) {
    const a = (j * PI) / 24;
    p(
      j % 2 ? oro : brillo,
      0.332 * cos(a),
      2.921 + 0.324 * sin(a),
      d - 0.083,
      0.121 + (j % 2) * 0.097,
      0.029,
      0.036,
      cubo,
      0,
      0,
      a,
    );
  }
  p('#fff4dc', 0, 2.814, d - 0.039, 0.531, 0.803, 0.446, elipse);
  cabeza(o, 0, 2.946, d + 0.091, 1.161, crema, cabello);
  corona(o, 0, 3.151, d + 0.085, 1.203);
  p(oro, 0, 3.338, d + 0.07, 0.028, 0.204, 0.031);
  p(oro, 0, 3.369, d + 0.07, 0.124, 0.029, 0.034);
  p('#fff6de', 0.192, 2.447, d + 0.283, 0.241, 0.326, 0.219, tela);
  cabeza(o, 0.19, 2.756, d + 0.308, 0.727, crema, '#733822');
  corona(o, 0.19, 2.895, d + 0.32, 0.668);
  palo(crema, [0.224, 2.625, d + 0.323], [0.318, 2.703, d + 0.43], 0.052);
  p(crema, 0.317, 2.703, d + 0.429, 0.056, 0.081, 0.064, elipse);
  for (const i of [-1, 0, 1]) {
    const x = i * 0.397,
      y = 1.316 + (i === 0 ? 0 : 0.036),
      c = z + 0.484;
    for (const l of [-1, 1])
      for (let j = 0; j < 3; j++)
        p(
          j % 2 ? oro : brillo,
          x + l * 0.149,
          y + 0.018 - j * 0.041,
          c - 0.028,
          0.202,
          0.071,
          0.064,
          elipse,
          0,
          0,
          l * (0.661 - 0.244 * j),
        );
    cabeza(o, x, y, c, 0.731, crema, '#88412a');
  }
}

function salomonicas(o: TallerIglesia) {
  const { p, poste, bola } = o;
  const curvas = Array.from({ length: 56 }, (_, i) => {
    const u = i / 55,
      a = 2 * PI * u * 3.747;
    return new T.Vector3(0.059 * sin(a), 1.456 + u * 1.902, 0.064 * cos(a));
  });
  const helice = new T.TubeGeometry(new T.CatmullRomCurve3(curvas), 63, 0.034, 6, false);
  for (const l of [-1, 1])
    for (const x of [0.817, 1.012, 1.853, 2.048]) {
      p(bronce, l * x, 2.362, z + 0.237, 0.159, 2.214, 0.139);
      p('#dc7829', l * x, 2.416, z + 0.398, 0.134, 1.902, 0.151, poste);
      p(brillo, l * x, 0, z + 0.398, 1, 1, 1, helice);
      for (let j = 0; j < 14; j++) {
        const a = j * PI;
        p(oro, l * x + 0.031 * cos(a), 1.519 + j * 0.131, z + 0.473, 0.066, 0.094, 0.035, bola, 0, 0.183, 0.463 * cos(a));
      }
      for (const h of [1.391, 3.407]) {
        p(bronce, l * x, h, z + 0.408, 0.198, 0.151, 0.194);
        p(oro, l * x, h + 0.039, z + 0.408, 0.218, 0.048, 0.215);
        p(brillo, l * x, h - 0.041, z + 0.408, 0.207, 0.024, 0.195);
      }
    }
  helice.dispose();
}
function orla(o: TallerIglesia, x: number, y: number, d: number, escala: number) {
  const { p, cubo, poste } = o;
  p(oro, x, y, d, 0.199 * escala, 0.055, 0.199 * escala, poste, PI / 2);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    p(
      i % 2 ? brillo : coral,
      x + 0.096 * escala * sin(a),
      y + 0.096 * escala * cos(a),
      d + 0.023,
      0.058 * escala,
      0.091 * escala,
      0.041,
      cubo,
      0,
      0,
      -a,
    );
  }
  p(bronce, x, y, d + 0.046, 0.082 * escala, 0.033, 0.082 * escala, poste, PI / 2);
}

export function retablo(o: TallerIglesia, alas: T.Group, atico: T.Group, centro: T.Group) {
  const { p, reunir, elipse, poste, cubo, arco } = o;
  const tela = manto();
  p('#52778a', 0, 1.934, z - 0.055, 4.421, 3.414, 0.257);
  for (const [h, a, g, c] of [
    [0.375, 4.612, 0.276, bronce],
    [0.538, 4.526, 0.076, oro],
    [1.028, 4.542, 0.1, bronce],
    [1.092, 4.581, 0.046, brillo],
    [3.513, 4.33, 0.142, oro],
    [3.628, 4.45, 0.114, bronce],
    [3.728, 4.551, 0.104, brillo],
  ] as const)
    p(c, 0, h, z + 0.163, a, g, 0.456);
  for (let i = -10; i <= 10; i++) orla(o, i * 0.2, 0.787, z + 0.123, 0.682);
  salomonicas(o);
  for (const l of [-1, 1]) {
    const x = 1.428 * l;
    p('#35495e', x, 2.471, z + 0.095, 0.758, 1.969, 0.069);
    p('#36888b', x, 2.347, z + 0.142, 0.657, 1.516, 0.047);
    for (const a of [-1, 1]) p(oro, x + a * 0.361, 2.123, z + 0.248, 0.042, 1.522, 0.194);
    p(brillo, x, 2.992, z + 0.337, 0.528, 0.61, 0.914, arco);
    for (const a of [-1, 1]) p(oro, x + 0.232 * a, 2.856, z + 0.339, 0.351, 0.317, 0.988, arco, 0, 0, -a * 0.729);
    p(oro, x, 1.697, z + 0.211, 0.766, 0.146, 0.489);
    p('#814120', x, 1.806, z + 0.211, 0.681, 0.071, 0.413);
    mago(o, x, 1.832, l === -1 ? 0 : 1, tela);
    for (let i = 0; i < 7; i++) {
      const u = i * 0.309;
      p(oro, 2.162 * l, 1.399 + u, z + 0.115, 0.21, 0.312, 0.155, elipse, 0, 0, (-0.213 + (i % 2) * 0.771) * l);
      orla(o, 2.197 * l, 1.399 + u, z + 0.206, 0.661);
    }
  }
  reunir(alas, false);
  // Hornacina avenerada en el ático. Las estrías se abren en abanico.
  p('#436f7a', 0, 4.319, z, 1.427, 1.208, 0.144);
  p('#417280', 0, 4.944, z, 1.311, 0.123, 1.121, poste, PI / 2);
  for (let i = 0; i < 15; i++) {
    const a = (i * PI) / 14;
    p(i % 2 ? oro : brillo, 0.311 * cos(a), 4.931 + 0.294 * sin(a), z + 0.089, 0.581, 0.105, 0.147, elipse, 0, 0, a);
  }
  p(oro, 0, 4.992, z + 0.222, 1.514, 1.266, 2.34, arco);
  for (const l of [-1, 1]) {
    p(bronce, l * 0.634, 4.388, z + 0.233, 0.174, 1.182, 0.214);
    p(oro, l * 1.173, 4.339, z, 0.129, 1.387, 0.124, cubo, 0, 0, 0.719 * l);
    for (let i = 0; i <= 5; i++) {
      orla(o, l * 0.637, 3.924 + i * 0.181, z + 0.367, 0.629);
      orla(o, l * (1.538 - 0.133 * i), 3.896 + i * 0.151, z + 0.135, 0.792);
    }
  }
  p(oro, 0, 3.886, z + 0.219, 1.646, 0.148, 0.537);
  p(oro, 0, 5.691, z + 0.152, 0.081, 0.398, 0.083);
  p(oro, 0, 5.727, z + 0.152, 0.246, 0.063, 0.078);
  mago(o, 0, 3.953, 2, tela);
  reunir(atico, false);
  p(fondo, 0, 2.408, z + 0.102, 1.512, 1.968, 0.083);
  p('#4cabad', 0, 2.363, z + 0.159, 1.317, 1.812, 0.033);
  for (const x of [-0.708, 0.708]) p(oro, x, 2.461, z + 0.274, 0.051, 1.908, 0.263);
  for (const h of [1.496, 3.47]) p(oro, 0, h, z + 0.302, 1.517, 0.096, 0.399);
  p('#924028', 0, 1.3, z + 0.292, 1.512, 0.321, 0.306);
  virgen(o, tela);
  tela.dispose();
  reunir(centro, false);
}
