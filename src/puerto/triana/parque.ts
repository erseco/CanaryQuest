import * as T from 'three';
import type { Taller } from '../maqueta';
import { BANCO, BANCOS_TELMO, CAFE, FICUS, MESAS, MUSICA, PUERTA } from '../sitios/san-telmo-plano';
import { TELMO } from '../../data/dialogos';
import { bronce, marfil, negro, oeste, type tallerFachadas } from './canteria';
import { cafeModernista, templete } from './quioscos';
import type { Pintar } from './vitrinas';

type Fachada = ReturnType<typeof tallerFachadas>['frente'];
const gris = '#66636a',
  basalto = '#4a4b53',
  junta = '#908477',
  pino = '#6d3425';

function ermita(t: Taller, frente: Fachada) {
  const { x, z } = PUERTA;
  const { caja, flor, arco, pieza, luz } = frente(x, z, Math.PI);
  const blanco = '#fff4dd';
  // Testero hacia el parque y muro ciego a lo largo de la calle Mayor.
  caja(blanco, 0, 2.52, -4.019, 7.144, 5.04, 8.038);
  arco('hastial', blanco, 0, 5.018, -8.038, 3.575, 1.355, 8.035);
  caja(gris, 0, 0.24, -3.992, 7.198, 0.455, 8.096);
  for (const s of [-1, 1]) {
    caja('#b0583a', 1.852 * s, 5.691, -4.088, 4.012, 0.171, 8.255, -s * 0.362);
    for (let i = 0; i < 32; i++)
      caja(i % 3 ? '#c76943' : '#ad5433', 1.852 * s, 5.814, -0.109 - i * 0.253, 4.028, 0.105, 0.129, -s * 0.362);
    caja(gris, 1.859 * s, 5.771, 0.061, 4.075, 0.249, 0.286, -s * 0.362);
    caja(marfil, 1.859 * s, 5.956, 0.085, 4.168, 0.147, 0.366, -s * 0.362);
    for (let k = 0; k < 11; k++) caja(k % 3 ? gris : '#737077', 3.391 * s, 0.225 + k * 0.453, 0.041, 0.417, 0.437, 0.245);
    for (const dy of [0.319, 4.874, 5.094]) caja(basalto, 3.396 * s, dy, 0.066, 0.551, 0.169, 0.373);
    // Dos faroles y un zócalo de cantería.
    caja(negro, 2.389 * s, 2.791, 0.159, 0.079, 0.119, 0.531);
    caja(negro, 2.389 * s, 2.494, 0.345, 0.382, 0.483, 0.354);
    luz(2.389 * s, 2.512, 0.539, 0.283, 0.376);
    caja(negro, 2.389 * s, 2.501, 0.573, 0.035, 0.416, 0.024);
    pieza(t.formas.piramide, negro, 2.389 * s, 2.821, 0.348, 0.362, 0.263, 0.362, 0, Math.PI / 4);
    flor(bronce, 2.389 * s, 2.198, 0.348, 0.074, 0.102, 0.069);
  }
  // Cuerpo anejo con cubierta plana.
  caja('#f5debb', -6.113, 1.982, -4.021, 5.113, 3.968, 8.071);
  caja(gris, -6.116, 3.944, -4.022, 5.243, 0.163, 8.381);
  caja('#c7a788', -6.11, 4.048, -4.01, 4.896, 0.109, 7.733);
  for (const du of [-5.003, -7.24]) {
    caja(gris, du, 1.868, 0.044, 1.415, 1.989, 0.193);
    caja('#34555c', du, 1.871, 0.155, 1.123, 1.621, 0.135);
    for (let k = -2; k <= 2; k++) caja(negro, du + 0.207 * k, 1.846, 0.258, 0.049, 1.768, 0.063);
    caja(blanco, du, 0.919, 0.152, 1.589, 0.181, 0.421);
  }
  const pared = frente(x - 3.574, z + 3.99, oeste);
  for (const u of [-2.397, 0, 2.397]) {
    pared.caja(gris, u, 3.454, 0.044, 1.151, 1.424, 0.119);
    pared.caja(pino, u, 3.457, 0.113, 0.91, 1.143, 0.081);
    pared.luz(u, 3.434, 0.168, 0.722, 0.955);
    pared.caja(pino, u, 3.475, 0.218, 0.088, 1.057, 0.069);
  }
  // Portada. El arco apuntado enmarca las hojas, con el frontón encima.
  caja(gris, 0, 1.618, 0.081, 3.286, 3.239, 0.237);
  arco('hastial', gris, 0, 3.217, 0.047, 1.786, 0.813, 0.229);
  caja(junta, 0, 3.225, 0.242, 3.633, 0.131, 0.224);
  arco('apuntado', basalto, 0, 2.032, 0.201, 1.097, 0.948, 0.082);
  arco('apuntado', pino, 0, 2.032, 0.265, 0.891, 0.784, 0.069);
  caja(basalto, 0, 1.054, 0.211, 2.194, 2.012, 0.163);
  caja(pino, 0, 1.077, 0.303, 1.785, 1.967, 0.117);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      caja('#914d30', s * 0.457, 0.476 + k * 0.613, 0.359, 0.709, 0.527, 0.035);
      caja(pino, s * 0.457, 0.476 + k * 0.613, 0.379, 0.609, 0.425, 0.036);
    }
    flor(bronce, 0.158 * s, 1.176, 0.409, 0.083, 0.086, 0.049);
    caja(junta, s * 1.387, 1.615, 0.241, 0.383, 3.222, 0.203);
    caja(gris, s * 1.387, 1.356, 0.354, 0.214, 1.913, 0.075);
    for (const h of [0.207, 2.113, 2.848, 3.141]) caja(basalto, s * 1.384, h, 0.285, 0.519, 0.139, 0.321);
    caja(junta, s * 0.878, 3.628, 0.21, 2.077, 0.123, 0.225, -s * 0.433);
  }
  caja('#41271e', 0, 1.431, 0.365, 0.039, 2.804, 0.041);
  caja(junta, 0, 0.082, 0.256, 2.367, 0.171, 0.692);
  // Siete vieiras en relieve. En cada una, las estrías nacen de la charnela.
  for (let i = -3; i <= 3; i++) {
    const u = i * 0.306,
      h = 3.427 + 0.038 * Math.cos(i * 0.98);
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.391;
      flor(
        j % 2 ? '#b4a08c' : '#d7c3a6',
        u + 0.075 * Math.sin(a),
        h + 0.096 * Math.cos(a) - 0.094,
        0.343,
        0.049,
        0.119,
        0.05,
        -a,
      );
    }
    flor(junta, u, h - 0.079, 0.34, 0.09, 0.049, 0.043);
  }
  for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    const u = -Math.sin(a),
      h = Math.cos(a);
    caja(basalto, 0.069 * u, 3.778 + 0.069 * h, 0.326, 0.047, 0.171, 0.083, a);
    flor('#cfb495', 0.129 * u, 3.778 + 0.129 * h, 0.354, 0.078, 0.046, 0.048, a);
  }
  caja(gris, 0, 4.781, 0.12, 1.332, 1.378, 0.281);
  caja(pino, 0, 4.767, 0.266, 1.035, 1.103, 0.123);
  caja('#506471', 0, 4.769, 0.346, 0.811, 0.924, 0.081);
  for (const du of [-0.261, 0, 0.261]) caja(pino, du, 4.775, 0.416, 0.059, 0.958, 0.066);
  for (const h of [4.227, 4.731, 5.316]) caja(pino, 0, h, 0.412, 0.973, 0.079, 0.066);
  // Espadaña pequeña, con un vano calado en vez de una torre maciza.
  for (const s of [-1, 1]) {
    caja(blanco, s * 0.479, 6.712, -0.061, 0.314, 1.5, 0.428);
    caja(gris, s * 0.48, 7.289, -0.089, 0.36, 0.158, 0.486);
  }
  arco('medio', blanco, 0, 7.41, -0.285, 0.639, 0.526, 0.47);
  caja(gris, 0, 7.436, -0.072, 1.441, 0.166, 0.543);
  caja(pino, 0, 7.178, -0.042, 0.931, 0.108, 0.138);
  const bronceViejo = new T.CylinderGeometry(0.132, 0.266, 0.401, 10);
  pieza(bronceViejo, '#996637', 0, 6.933, 0.031, 1, 1, 1);
  pieza(t.formas.poste, bronce, 0, 6.74, 0.035, 0.521, 0.09, 0.521);
  flor(basalto, 0, 6.664, 0.043, 0.074);
  bronceViejo.dispose();
  caja(negro, 0, 8.146, -0.081, 0.065, 0.719, 0.086);
  caja(negro, 0, 8.229, -0.081, 0.431, 0.073, 0.085);
}

// Tronco con contrafuertes, ramas inclinadas, copa en grupos y raíces aéreas.
function ficus(t: Taller, x: number, z: number, r: number) {
  const {
    pieza,
    formas: { esfera, poste },
  } = t;
  pieza(poste, '#786050', x, 1.725 * r, z, 1.085 * r, 3.456 * r, 1.11 * r);
  for (let i = 0; i < 8; i++) {
    const a = 2.401 * i + 0.86,
      dx = Math.sin(a),
      dz = Math.cos(a);
    pieza(esfera, '#836653', x + 0.456 * dx, 0.542, z + 0.456 * dz, 0.356, 1.226, 0.637, -0.424, a);
    const y = 2.991 + 0.245 * (i % 3);
    pieza(
      poste,
      '#614d46',
      x + 0.892 * r * dx,
      y * r,
      z + 0.892 * r * dz,
      0.291 * r,
      2.52 * r,
      0.296 * r,
      0,
      a - Math.PI / 2,
      -0.922,
    );
    if (i % 2 === 0)
      for (let k = 0; k < 3; k++) {
        const d = 0.814 + 0.066 * k,
          h = 2.894 - k * 0.236;
        pieza(poste, '#785745', x + d * dx, 3.367 - 0.5 * h, z + d * dz, 0.075, h, 0.076);
      }
    const radio = (1.86 + 0.442 * Math.sin(i * 3.872)) * r;
    const px = x + radio * dx,
      pz = z + radio * dz,
      py = (4.234 + 0.327 * (i % 3)) * r;
    pieza(esfera, i % 3 ? '#325b38' : '#46693c', px, py, pz, 2.214 * r, 1.818 * r, 2.16 * r, 0, a);
    pieza(
      esfera,
      i % 2 ? '#638237' : '#759343',
      px + 0.294 * dx,
      py + 1.236 * r,
      pz + 0.118 * dz,
      2.174 * r,
      1.356 * r,
      1.944 * r,
      0,
      a,
    );
    pieza(
      esfera,
      i % 2 ? '#446b37' : '#5a813d',
      px + dx * 1.153,
      py + 0.342,
      pz + dz * 1.153,
      1.273 * r,
      0.972 * r,
      1.349 * r,
    );
  }
  pieza(esfera, '#6f913e', x, 6.351 * r, z, 2.924 * r, 1.793 * r, 3.078 * r);
  pieza(poste, '#be9e7a', x, 0.13, z, 2.536, 0.281, 2.536);
  pieza(poste, '#745336', x, 0.277, z, 2.236, 0.091, 2.236);
  for (let i = 0; i < 26; i++) {
    const a = (Math.PI * i) / 13;
    pieza(esfera, i % 3 ? '#498153' : '#84a332', x + Math.sin(a), 0.434, z + Math.cos(a), 0.219, 0.204, 0.234);
    if (i % 2) pieza(esfera, i % 3 ? '#f2ba21' : '#f46851', x + Math.sin(a), 0.582, z + Math.cos(a), 0.097, 0.083, 0.101);
  }
}

export function parque(
  t: Taller,
  frente: Fachada,
  letras: Pintar,
  marcar: (nombre: string, x: number, z: number, a: number, d: number, h: number) => T.Mesh,
) {
  const {
    pieza,
    formas: { poste },
  } = t;
  ermita(t, frente);
  cafeModernista(t, frente, letras);
  templete(t, frente);
  for (const [x, z, r] of FICUS) ficus(t, x, z, r);
  for (const { x, z } of BANCOS_TELMO) {
    const f = frente(x, z, oeste);
    for (const s of [-1, 1]) {
      f.caja(negro, 0.944 * s, 0.236, 0.018, 0.112, 0.458, 0.556);
      f.caja(negro, 0.944 * s, 0.694, -0.218, 0.111, 0.584, 0.107);
      f.caja(negro, 1.143 * s, 0.652, 0.062, 0.093, 0.074, 0.559);
      f.caja(negro, 1.143 * s, 0.549, 0.284, 0.079, 0.203, 0.081);
    }
    for (let i = 0; i < 4; i++) f.caja(i % 2 ? '#b6683b' : '#d18b53', 0, 0.438, 0.23 - i * 0.138, 2.487, 0.116, 0.13);
    for (let i = 0; i < 3; i++) f.caja(i % 2 ? '#a55631' : '#c57642', 0, 0.578 + i * 0.145, -0.223, 2.492, 0.124, 0.139);
  }
  for (const [x, z] of MESAS) {
    for (const [h, w, d] of [
      [0.088, 0.57, 0.17],
      [0.429, 0.118, 0.794],
      [0.861, 1.071, 0.108],
    ])
      pieza(poste, h > 0.8 ? marfil : negro, x, h, z, w, d, w);
    pieza(poste, '#daf5db', x, 0.928, z, 0.555, 0.032, 0.555);
    pieza(poste, '#427e71', x, 0.999, z, 0.213, 0.174, 0.213);
    for (const s of [-1, 1]) {
      const f = frente(x + 0.859 * s, z, (-s * Math.PI) / 2);
      for (const u of [-0.206, 0.206]) for (const v of [-0.183, 0.183]) f.caja(negro, u, 0.227, v, 0.052, 0.477, 0.05);
      f.caja('#bd724b', 0, 0.468, 0, 0.532, 0.108, 0.465);
      f.caja('#b36237', 0, 0.697, -0.214, 0.487, 0.511, 0.073);
    }
  }
  // Anillos de pavimento alrededor del templete y parterres en el perímetro.
  for (const [radio, ancho, color] of [
    [5.387, 0.168, '#9b755a'],
    [5.662, 0.292, '#cb9c66'],
    [6.039, 0.094, '#78665e'],
  ] as const) {
    const aro = new T.RingGeometry(radio, radio + ancho, 48);
    pieza(aro, color, MUSICA.x, -0.012, MUSICA.z, 1, 1, 1, -Math.PI / 2);
    aro.dispose();
  }
  for (const [x, z, giro, n] of [
    [8.81, -65.046, 0, 9],
    [-11.347, -49.648, oeste, 6],
    [29.668, -50.456, oeste, 6],
    [22.927, -35.845, 0, 3],
  ]) {
    const f = frente(x, z, giro);
    for (let i = -n; i <= n; i++) {
      const u = i * 1.928;
      f.caja('#b99981', u, 0.213, 0, 1.921, 0.443, 1.443);
      f.caja('#dfbc90', u, 0.458, 0, 1.926, 0.097, 1.491);
      f.flor(i % 3 ? '#407448' : '#7a943d', u, 0.752, 0, 1.371, 0.574, 0.82);
      for (let j = -1; j <= 1; j++)
        f.flor(i % 2 ? '#fecd44' : '#e55069', u + j * 0.566, 1.143 - 0.064 * j * j, 0.334, 0.171, 0.143, 0.179);
    }
  }
  for (const [x, z] of [
    [3.496, -66.57],
    [15.382, -66.7],
    [-12.876, -45.289],
    [29.897, -40.901],
    [29.423, -61.453],
  ])
    t.farol(x, z);
  // Los volúmenes de toque cubren también huecos entre barrotes. El
  // lanzador de rayos los consulta sin pintar un muro dentro del quiosco.
  marcar(TELMO.ermita.nombre, PUERTA.x, PUERTA.z + 1.593, 7.049, 3.232, 5.094).visible = false;
  marcar(TELMO.cafe.nombre, CAFE.x, CAFE.z, 4.717, 4.708, 4.36).visible = false;
  marcar(TELMO.musica.nombre, MUSICA.x, MUSICA.z, 4.932, 5.099, 4.314).visible = false;
  marcar(TELMO.palomas.nombre, BANCO.x, BANCO.z, 0.511, 2.488, 0.945).visible = false;
}
