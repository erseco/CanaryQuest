import * as T from 'three';
import { ESTACION as t } from '../../data/dialogos';
import { grupo, type TallerSalon } from '../pena/madera';
import { persona } from '../persona';
import { cal, haya, letras, metal, salvia } from './cristalera';
import { correillo } from './correillo';
import { COTA } from './terminal-plano';

const caoba = '#733f2b',
  tea = '#c37d47',
  azul = '#216686',
  laton = '#e0a244';
const { sin, cos, PI } = Math;

function barra(o: TallerSalon, g: T.Group) {
  const { p, cilindro, taza, cubo, aro, unir } = o;
  const barra = grupo(g, -3.814, 0, -13.21);
  p('#195758', 0, 0.483, 0, 0.837, 0.929, 4.421);
  for (let i = 0; i < 22; i++) p(i % 2 ? '#307477' : '#296971', 0.423, 0.49, -2.04 + 0.194 * i, 0.104, 0.734, 0.151);
  p(laton, 0.421, 0.869, 0, 0.118, 0.074, 4.324);
  p(caoba, 0, 0.956, 0, 0.936, 0.087, 4.546);
  p(tea, 0, 1.022, 0, 1.036, 0.112, 4.592);
  for (let i = 0; i < 4; i++) p(haya, -0.381 + i * 0.252, 1.078, 0, 0.009, 0.006, 4.568);
  for (let i = 0; i < 3; i++) {
    p(haya, -1.401, 1.742 + 0.446 * i, -0.039, 0.318, 0.074, 3.737);
    for (let j = 0; j < 8; j++) {
      const z = -1.52 + j * 0.404;
      p([cal, azul, '#da7c3d', '#85a49d'][(j + i) % 4], -1.397, 1.897 + i * 0.446, z, 0.207, 0.234, 0.207, cilindro);
      p(haya, -1.397, 2.025 + i * 0.446, z, 0.196, 0.035, 0.198, cilindro);
    }
  }
  letras(barra, t.cafe, -1.469, 3.127, 0, 3.713, 0.479, salvia, cal, PI / 2);
  // Bandeja de flores de queso y bordes tostados.
  p('#776763', 0, 1.12, -0.042, 0.878, 0.056, 1.274);
  p('#fff4d8', 0, 1.148, -0.042, 0.827, 0.014, 1.213);
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = d * 0.195,
        z = -0.437 + i * 0.391;
      p('#b46b33', x, 1.201, z, 0.268, 0.086, 0.268, cilindro);
      for (let k = 0; k < 8; k++) {
        const a = (2 * k * PI) / 8;
        p('#b96530', x + 0.134 * cos(a), 1.207, z + 0.134 * sin(a), 0.101, 0.086, 0.103, cilindro);
        p('#e6a544', x + 0.131 * cos(a), 1.243, z + 0.131 * sin(a), 0.092, 0.047, 0.097, taza);
      }
      p(i === 2 ? '#e1a755' : '#efb555', x, 1.252, z, 0.279, 0.095, 0.279, taza);
      p('#f5cc7e', x + 0.041, 1.294, z + 0.034, 0.122, 0.023, 0.163, taza);
      p('#985120', x - 0.061, 1.293, z - 0.034, 0.032, 0.011, 0.036, taza);
    }
  for (let i = 0; i < 37; i++)
    p('#fceccc', 0.332 + 0.058 * cos(2 * i), 1.086, 0.764 + 0.429 * sin(i * 1.4), 0.024, 0.012, 0.014, o.bola);
  p('#8c583d', 0.136, 1.163, -0.89, 0.089, 0.235, 0.651);
  letras(barra, t.precio, 0.184, 1.164, -0.89, 0.611, 0.15, '#fcdaa0', caoba, PI / 2);
  for (const z of [0.894, 1.376]) {
    p(cal, 0.012, 1.096, z, 0.461, 0.043, 0.461, cilindro);
    p('#e0b053', 0.012, 1.119, z, 0.399, 0.017, 0.399, cilindro);
    p(cal, 0.012, 1.242, z, 0.26, 0.246, 0.26, cilindro);
    p('#643324', 0.012, 1.37, z, 0.219, 0.009, 0.219, cilindro);
    p(cal, 0.012, 1.228, z + 0.122, 0.177, 0.177, 0.233, aro, 0, PI / 2);
  }
  // Cafetera y cajas de leche.
  p('#ab4232', -0.174, 1.386, -1.647, 0.551, 0.623, 0.911);
  p(acento, 0.105, 1.639, -1.641, 0.107, 0.116, 0.921);
  p('#d7cdb9', 0.126, 1.413, -1.642, 0.048, 0.314, 0.838);
  for (const z of [-1.824, -1.462]) {
    p(metal, 0.221, 1.442, z, 0.123, 0.192, 0.123, cilindro);
    p(laton, 0.311, 1.493, z, 0.263, 0.056, 0.06, cubo, 0, 0, -0.074);
  }
  unir(barra);
  const amiga = persona(-0.913, 0.484, false, 'panadera');
  amiga.rotation.y = 1.44;
  amiga.scale.setScalar(1.153);
  amiga.position.y = 0.095;
  p(caoba, -0.94, 0.054, 0.394, 0.852, 0.116, 3.319);
  unir(barra);
  barra.add(amiga);
  const vapor = new T.Mesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshStandardMaterial({ color: '#fff5da', transparent: true, opacity: 0.382, depthWrite: false }),
  );
  const copos = Array.from({ length: 6 }, (_, i) => {
    const a = i ? vapor.clone() : vapor;
    barra.add(a);
    return a;
  });
  return {
    barra,
    mover(t: number, habla: boolean) {
      amiga.caminar(t, 0, 0, t);
      amiga.cabeza.rotation.y = (habla ? 0.167 : -0.519) + 0.181 * cos(t * 1.725);
      amiga.cabeza.rotation.x = habla ? 0.118 + 0.103 * sin(t * 4.185) : 0.37 + 0.117 * sin(t * 1.009);
      for (let i = 0; i < copos.length; i++) {
        const u = (t * 0.764 + (i % 3) / 3 + i * 0.256) % 1;
        const a = copos[i],
          r = 0.121 * sin(PI * u);
        a.position.set(0.002 + 0.081 * cos(u * 4 + t), 1.374 + 0.452 * u, i < 3 ? 0.887 : 1.381);
        a.scale.set(r, r * 1.683, r);
      }
    },
  };
}
const acento = '#562823';
function cajon(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, taza, unir, viga } = o;
  const baul = grupo(g, -0.839, 0, -16.443);
  p(caoba, 0, 0.423, 0, 2.485, 0.851, 1.117);
  for (let i = 0; i < 5; i++) p(i % 2 ? tea : haya, 0, 0.11 + 0.151 * i, 0.563, 2.387, 0.138, 0.042);
  p(caoba, 0, 0.905, 0, 2.546, 0.148, 1.243);
  for (const d of [-1, 1]) p(laton, d * 0.951, 0.474, 0.597, 0.152, 0.912, 0.046);
  p(laton, 0, 0.734, 0.608, 0.278, 0.358, 0.07);
  p(acento, 0, 0.796, 0.655, 0.079, 0.081, 0.027);
  const caja = '#cc914e';
  p(caja, 0.244, 1.029, -0.021, 1.698, 0.091, 0.825);
  for (let i = 0; i < 4; i++) {
    p(haya, 0.244, 1.108 + i * 0.099, -0.425, 1.742, 0.088, 0.072);
    for (const d of [-1, 1]) p(tea, 0.244 + d * 0.831, 1.113 + i * 0.097, -0.015, 0.104, 0.081, 0.809);
  }
  p(tea, 0.244, 1.132, 0.398, 1.732, 0.143, 0.078);
  for (let i = 0; i < 18; i++)
    p(
      i % 3 ? '#814332' : '#985439',
      0.749 + 0.183 * cos(i),
      1.169 + 0.086 * sin(i * 1.83),
      0.086 + 0.171 * sin(i),
      0.145,
      0.121,
      0.137,
      o.bola,
    );
  p('#e7c787', 0.847, 1.262, -0.063, 0.341, 0.036, 0.412, cubo, 0.166, 0, -0.143);
  p('#b99965', -0.864, 1.306, -0.063, 0.682, 0.698, 0.709, taza);
  p('#cfb787', -0.864, 1.551, -0.066, 0.513, 0.295, 0.533, o.maceta);
  for (let i = 0; i < 10; i++)
    p(
      '#bd8344',
      -0.851 + 0.146 * cos(i * 2.4),
      1.687 + 0.083 * sin(i * 2.15),
      -0.058 + 0.143 * sin(i * 2.4),
      0.194,
      0.127,
      0.141,
      o.bola,
    );
  p(caoba, -0.864, 1.611, -0.071, 0.451, 0.052, 0.437, cilindro);
  for (let i = 0; i < 2; i++) {
    const z = -0.155 + i * 0.303;
    viga(i ? acento : '#e0bd79', [-0.463, 1.247, z], [0.47, 1.126, z], 0.05, 0.049, cilindro);
    p(i ? caoba : tea, -0.377, 1.243, z, 0.354, 0.047, 0.122, cubo, 0, 0, -0.134);
  }
  letras(baul, t.puerto, -0.437, 0.431, 0.601, 0.671, 0.243, '#fad89e', acento);
  unir(baul);
  return baul;
}

function memoria(o: TallerSalon, g: T.Group) {
  const { p, unir, cilindro, taza, bola, cubo } = o;
  const mesa = grupo(g, 2.915, 0, -15.274);
  for (const d of [-1, 1]) {
    for (const k of [-1, 1]) p(caoba, d * 1.426, 0.478, 1.17 * k, 0.19, 0.96, 0.197);
    p(laton, d * 1.672, 1.04, 0, 0.056, 0.126, 2.66);
    p(haya, d * 1.588, 1.019, 0, 0.127, 0.246, 2.722);
    p(caoba, 0, 1.036, d * 1.349, 3.271, 0.245, 0.092);
  }
  p(tea, 0, 0.896, 0, 3.233, 0.183, 2.731);
  p('#186688', 0, 1.007, 0, 3.196, 0.133, 2.654);
  p('#44adaf', 0, 1.07, 0.824, 3.095, 0.034, 0.906);
  for (let i = 0; i < 42; i++) {
    const x = -1.479 + 2.931 * o.azar(),
      z = -1.194 + o.azar() * 2.362;
    p(
      i % 3 ? '#398aaa' : '#a2e3d3',
      x,
      z > 0.366 ? 1.091 : 1.077,
      z,
      0.07 + 0.121 * o.azar(),
      0.014,
      0.016,
      cubo,
      0,
      0.19 * sin(i),
    );
  }
  for (let i = 0; i < 24; i++) {
    const x = -1.421 + i * 0.124,
      z = 1.14 + 0.068 * cos(i * 0.39);
    p(i % 2 ? '#714037' : '#8c6245', x, 1.179, z, 0.277, 0.251 + 0.279 * o.azar(), 0.27, bola, 0, i, 0.481);
  }
  for (let j = 0; j < 4; j++) {
    const x = 1.01 - 0.279 * j,
      z = 1.037;
    p(cal, x, 1.364, z, 0.221, 0.218, 0.173);
    p('#be5938', x, 1.509, z, 0.27, 0.12, 0.143, cubo, PI * 0.163);
    p(salvia, x + 0.024, 1.364, z - 0.095, 0.035, 0.154, 0.023);
  }
  for (let i = 0; i < 6; i++) p('#705348', -0.71, 1.155, 0.985 - i * 0.074, 0.243, 0.134, 0.072);
  p('#dbb676', -0.714, 1.253, 0.804, 0.256, 0.066, 0.562);
  letras(mesa, t.bandera, 0, 1.036, 1.403, 1.488, 0.223, '#e1a84e', acento);
  unir(mesa);
  const vapor = correillo(o, mesa);
  vapor.casco.scale.setScalar(0.151);
  const lancha = grupo(mesa);
  p(caoba, 0, 0, 0, 0.151, 0.117, 0.382, taza);
  p('#f4bf72', 0, 0.032, 0, 0.134, 0.077, 0.34, taza);
  p('#365967', 0, 0.063, 0.04, 0.085, 0.089, 0.078, cilindro);
  p('#af6a45', 0, 0.128, 0.037, 0.071, 0.074, 0.071, taza);
  p('#ebaa51', 0, 0.154, 0.033, 0.122, 0.034, 0.116, cilindro);
  p('#c28434', 0, 0.177, 0.033, 0.082, 0.042, 0.08, cilindro);
  unir(lancha);
  const remos = [-1, 1].map(d => {
    const pala = grupo(lancha, d * 0.067, 0.083, -0.006);
    p('#7e401e', 0.066 * d, 0, 0, 0.273, 0.015, 0.017);
    p('#c48649', 0.187 * d, 0, 0, 0.073, 0.018, 0.05);
    unir(pala);
    return pala;
  });
  return {
    mesa,
    mover(t: number) {
      const a = t * 0.551,
        u = (1 - cos(a)) / 2;
      const va = sin(a),
        vuelta = 0.131 * va;
      vapor.avanzar(t);
      vapor.casco.position.set(0.136, 1.074 + 0.014 * sin(t * 1.995), -0.621);
      vapor.casco.rotation.set(0.036 * sin(t * 1.581), -0.08 + 0.036 * sin(0.711 * t), 0.013 * cos(t * 1.681));
      lancha.position.set(-0.718 + 0.521 * u + vuelta, 1.114 + 0.01 * sin(t * 4.229), 0.364 - 0.559 * u + 0.099 * va);
      const guia = Math.atan2(0.26 * va + 0.131 * cos(a), -0.279 * va + 0.099 * cos(a));
      lancha.rotation.set(0.05 * sin(t * 5.2), guia, 0.049 * cos(t * 3.861), 'YXZ');
      for (const [i, pala] of remos.entries()) {
        const d = 2 * i - 1;
        pala.rotation.set(0, d * 0.476 * sin(t * 4.776), d * (-0.318 + 0.267 * cos(t * 4.776)), 'YXZ');
      }
    },
  };
}
export function cafeteria(o: TallerSalon, g: T.Group) {
  const sala = grupo(g, 0, COTA, 0);
  const bar = barra(o, sala),
    baul = cajon(o, sala),
    mar = memoria(o, sala);
  return {
    bar: bar.barra,
    baul,
    maqueta: mar.mesa,
    mover(t: number, habla: boolean) {
      bar.mover(t, habla);
      mar.mover(t);
    },
  };
}
