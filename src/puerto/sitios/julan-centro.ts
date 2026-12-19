import * as T from 'three';
import { JULAN } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
import { ACERA, ATRIL, BANCOS, PILARES, PELDANO, RELLANO } from './julan-plano';
import type { Obras } from './pinar-taller';

const oscuro = '#35323c',
  rojo = '#ae5941',
  acero = '#38313a',
  pino = '#38605b',
  madera = '#82472c',
  ambar = '#ffe1a0';
const paneles = ['#898a92', '#928f8d', '#989593', '#9c9b9b', '#acaaa1', '#8e8d92'];
const [curva, entrada, terraza, ventanas, oeste] = JULAN.paradas;

function reja(o: Obras, a: number[], b: number[], n: number) {
  const { barra } = o;
  const punto = (k: number, h: number) => a.map((v, i) => v + (b[i] - v) * k + (i === 1 ? h : 0));
  for (let k = 0; k <= n; k++) barra(acero, punto(k / n, -0.078), punto(k / n, 0.93), 0.074);
  for (const h of [0.236, 0.55, 0.932]) barra(h > 0.8 ? madera : acero, punto(0, h), punto(1, h), h > 0.8 ? 0.093 : 0.027);
}

function rellano(o: Obras) {
  const { t, bloque, barra } = o;
  const g = t.materiales.basalto;
  for (let k = 0; k < 6; k++) {
    const h = PELDANO * (k + 0.5),
      x = 1.012 + (k + 0.5) * 0.445;
    bloque('#989391', x, h * 0.5 - 0.026, 5.336, 0.446, h + 0.05, 2.38);
    bloque('#d6c6b0', x - 0.172, h, 5.329, 0.096, 0.014, 2.417);
  }
  t.superficie(t.formas.caja, g, 5.119, 0.392, 5.343, 2.874, 0.844, 2.417, 2.034);
  bloque('#b8ae9e', 5.119, RELLANO - 0.036, 5.342, 2.878, 0.072, 2.419);
  const pendiente = Math.atan2(-RELLANO, 5.128);
  t.pieza(
    t.formas.caja,
    '#b7b0a5',
    9.123,
    RELLANO * 0.5 - 0.051,
    5.335,
    Math.hypot(RELLANO, 5.128),
    0.101,
    2.394,
    0,
    0,
    pendiente,
  );
  for (let k = 0; k < 14; k++) {
    const h = (1 - (k + 0.5) / 14) * RELLANO;
    bloque(
      k % 2 ? '#555055' : '#625c5b',
      6.557 + ((k + 0.5) * 5.128) / 14,
      h * 0.5 - 0.079,
      5.341,
      5.128 / 14 + 0.003,
      h + 0.015,
      2.38,
    );
  }
  reja(o, [1.09, 0, 6.314], [3.681, RELLANO, 6.314], 2);
  reja(o, [3.69, RELLANO, 6.314], [6.556, RELLANO, 6.314], 2);
  reja(o, [6.557, RELLANO, 6.314], [11.634, 0, 6.314], 4);
  // Luz corta al ras de la rampa y marca amarilla de la acera.
  bloque(acero, 4.983, 0.522, 6.58, 0.442, 0.193, 0.112);
  bloque(ambar, 4.983, 0.506, 6.647, 0.36, 0.119, 0.047);
  barra('#f4ba47', [1, 0.027, ACERA.r[3]], [11.63, 0.027, ACERA.r[3]], 0.054);
}

function edificio(o: Obras) {
  const { t, bloque, tocar, rotulo } = o;
  const {
    pieza,
    azar,
    formas: { caja, esfera },
  } = t;
  const piedra = t.materiales.basalto;
  t.superficie(caja, piedra, 0.851, -1.546, -0.186, 22.64, 6.14, 8.448, 3.209);
  tocar(ventanas.nombre, '#726f6d', 0.851, 3.611, -0.186, 22.63, 4.318, 8.442);
  // Sillares trabados y dos listeles de tosca en tres caras.
  for (let i = 0; i < 6; i++) {
    const y = 1.527 + 0.489 * (i + 0.5);
    for (const lateral of [0, -1, 1]) {
      let a = lateral ? -4.383 : -10.471;
      const fin = lateral ? 4.044 : 12.171;
      for (let k = 0; a < fin - 0.014; k++) {
        const l = Math.min(fin - a, k === 0 && i % 2 ? 0.472 : 1.04 + azar() * 0.486);
        const c = paneles[Math.floor(azar() * paneles.length)];
        if (lateral) bloque(c, 0.851 + lateral * 11.332, y, a + l * 0.5, 0.056, 0.478, l - 0.008);
        else bloque(c, a + l * 0.5, y, 4.054, l - 0.008, 0.478, 0.052);
        a += l;
      }
    }
  }
  for (const y of [1.579, 4.391]) bloque(rojo, 0.851, y, -0.185, 22.745, 0.165, 8.594);
  bloque('#a09a97', 0.851, 5.171, -0.186, 22.643, 1.406, 8.455);
  // Cadena de ventanas altas. Al anochecer asoman luces entre los travesaños.
  for (let i = 0; i < 8; i++) {
    const x = -8.941 + i * 2.801;
    bloque('#5e3529', x, 5.113, 4.054, 2.483, 0.839, 0.133);
    bloque('#c2b1a0', x, 4.681, 4.13, 2.577, 0.077, 0.205);
    for (let j = -1; j <= 1; j++) {
      const a = x + j * 0.788;
      bloque('#25425a', a, 5.119, 4.139, 0.721, 0.698, 0.065);
      bloque('#497081', a, 5.314, 4.18, 0.72, 0.093, 0.021);
      if ((i + j) % 3 !== 0) t.ventanas.push([a, 5.123, 4.194, 0.687, 0.619, 0.02]);
    }
  }
  // Cubierta inclinada al sur con vigas de madera vistas.
  const inclinacion = 0.081;
  pieza(caja, '#674033', 0.851, 6.03, -0.21, 23.24, 0.298, 9.156, inclinacion);
  pieza(caja, '#be6747', 0.851, 6.187, -0.21, 23.337, 0.172, 9.315, inclinacion);
  for (let i = 0; i < 89; i++) {
    const x = -10.539 + i * 0.2587;
    pieza(caja, i % 3 ? '#d6794c' : '#d18a63', x, 6.298, -0.21, 0.077, 0.077, 9.337, inclinacion);
    if (i % 3 === 0) bloque('#422b24', x, 5.565, 4.168, 0.116, 0.176, 0.389);
  }
  // Testero sobre el patio y alero posterior.
  bloque('#96908d', 0.85, 5.913, -3.798, 22.517, 0.718, 1.352);
  for (const l of [-1, 1]) pieza(caja, rojo, 0.85 + 11.64 * l, 6.158, -0.223, 0.1, 0.369, 9.334, inclinacion);
  const x = 5.056,
    y = RELLANO + 1.183;
  tocar(ventanas.nombre, oscuro, x, y, 4.071, 2.386, 2.483, 0.184);
  for (let i = 0; i < 12; i++) bloque(i % 2 ? '#7b4026' : '#8c4e2e', x + (i - 5.5) * 0.181, y, 4.189, 0.17, 2.299, 0.065);
  for (const l of [-1, 1]) {
    bloque(oscuro, x + l * 0.071, y - 0.042, 4.252, 0.059, 0.325, 0.061);
    bloque('#d9a24c', x + l * 0.071, y, 4.292, 0.078, 0.073, 0.082);
    pieza(esfera, ambar, x + l * 1.442, 3.036, 4.131, 0.186, 0.121, 0.121);
  }
  bloque(rojo, x, 3.402, 4.325, 3.455, 0.147, 0.862);
  bloque('#613f36', 2.566, 2.527, 4.104, 1.936, 0.366, 0.112);
  rotulo(entrada.nombre, JULAN.entrada, 2.566, 2.526, 4.172, 1.842, 0.31, '#ffecbd', '#653d30');
  rotulo(entrada.nombre, JULAN.cartel, -9.364, 2.519, 4.19, 2.079, 0.299, '#ffe9b0', '#76442a');
  rellano(o);
}

function porche(o: Obras) {
  const { t, bloque, tocar, rotulo } = o;
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = t;
  const piedra = t.materiales.basalto;
  t.superficie(caja, piedra, -15.08, -1.671, -1.364, 9.309, 3.291, 12.989, 2.526);
  tocar(curva.nombre, '#726c6a', -19.737, -1.494, -1.388, 0.074, 2.578, 12.817);
  // Planta inferior, visible desde la carretera. Las contraventanas dan al paso de servicio.
  for (const [z, d] of [
    [-6.551, 1.399],
    [-4.312, 1.399],
    [-2.06, 1.399],
    [0.2, 1.399],
    [3.183, 2.563],
  ]) {
    bloque('#33252b', -19.807, -1.301, z, 0.131, 2.134, d);
    for (let j = 0; j < 13; j++)
      pieza(caja, j % 3 === 0 ? '#9e5634' : '#84422c', -19.903, -2.16 + j * 0.145, z, 0.059, 0.139, d - 0.139, 0, 0, 0.373);
    bloque('#c98552', -19.951, -1.304, z, 0.045, 2.1, 0.063);
    for (const l of [-1, 1]) bloque('#713923', -19.941, -1.319, z + l * (d * 0.5 - 0.045), 0.069, 2.079, 0.088);
  }
  bloque('#b8a797', -15.112, -0.124, -1.371, 9.581, 0.238, 13.191);
  t.superficie(caja, t.materiales.adoquin, -15.063, -0.034, -1.354, 9.27, 0.072, 12.939, 1.137);
  // Pequeño cuarto de servicio al entrar y acceso por el testero.
  t.superficie(caja, piedra, -17.155, 1.267, 2.042, 0.627, 2.534, 6.176, 2.429);
  o.cal(-17.155, 2.704, 2.063, 0.666, 0.388, 6.252, '#aaa098');
  bloque(rojo, -17.157, 2.904, 2.052, 0.776, 0.098, 6.377);
  t.superficie(caja, piedra, -18.456, 0.678, 4.803, 2.141, 1.356, 0.596, 2.382);
  bloque('#afa59c', -18.47, 1.407, 4.803, 2.24, 0.1, 0.646);
  for (const l of [-1, 1]) {
    const z = 0.651 + l * 0.496;
    bloque(madera, -10.543, 1.352, z, 0.121, 2.71, 0.988);
    bloque('#304452', -10.623, 1.636, z, 0.077, 1.676, 0.809);
    bloque('#d5a540', -10.692, 1.163, z - l * 0.333, 0.062, 0.374, 0.076);
  }
  bloque(madera, -10.595, 2.803, 0.664, 0.197, 0.167, 2.339);
  const acceso = tocar(JULAN.casa, '#65331f', -10.529, 1.366, .663, .074, 2.732, 2.179);
  rotulo(JULAN.casa, JULAN.cartel, -10.696, 3.014, 0.644, 2.29, 0.306, '#ffeeb9', '#604134', -Math.PI / 2);
  // Pilares con dos bandas de tosca. Por debajo de las vigas se conserva la vista al mar.
  function pilar(x: number, z: number, r: number) {
    bloque('#a9a19b', x, 1.716, z, r, 3.482, r);
    for (const h of [0.111, 2.967]) bloque('#8a7b71', x, h, z, r + 0.045, 0.217, r + 0.045);
    for (const h of [1.587, 2.88]) bloque(rojo, x, h, z, r + 0.028, 0.123, r + 0.028);
    bloque('#c9b9a0', x, 3.177, z, r + 0.11, 0.141, r + 0.11);
  }
  for (const x of [-16.069, -12.929]) for (const z of PILARES) pilar(x, z, 0.353);
  for (let i = 0; i < 7; i++) pilar(-19.534, -7.499 + i * 2.081, 0.333);
  reja(o, [-19.549, 0, -7.597], [-10.629, 0, -7.597], 9);
  reja(o, [-19.568, 0, -7.613], [-19.568, 0, 4.995], 12);
  tocar(terraza.nombre, madera, -15.089, 0.968, -7.59, 8.898, 0.087, 0.104);
  for (const z of BANCOS) {
    for (const l of [-1, 1]) {
      bloque(acero, -18.505, 0.201, z + l * 0.699, 0.514, 0.397, 0.088);
      bloque(acero, -18.248, 0.642, z + l * 0.699, 0.086, 0.615, 0.083);
    }
    for (let k = 0; k < 4; k++) {
      bloque(k % 2 ? '#c8763e' : '#995428', -18.742 + k * 0.142, 0.427, z, 0.13, 0.057, 1.786);
      bloque(k % 2 ? '#c8763e' : '#995428', -18.221, 0.571 + k * 0.113, z, 0.078, 0.099, 1.786);
    }
  }
  for (const z of [-6.169, -4.107, -2.073]) {
    const x = -18.908;
    pieza(poste, '#ad5032', x, 0.231, z, 0.615, 0.457, 0.615);
    pieza(poste, '#dc895c', x, 0.464, z, 0.73, 0.11, 0.73);
    pieza(poste, oscuro, x, 0.521, z, 0.642, 0.03, 0.644);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      pieza(
        esfera,
        i % 2 ? '#6c8939' : '#697136',
        x + Math.sin(a) * 0.193,
        0.72 + 0.06 * Math.sin(i),
        z + Math.cos(a) * 0.202,
        0.202,
        0.269,
        0.163,
        0,
        a,
        0.265,
      );
      pieza(
        esfera,
        i % 2 ? '#fcad50' : '#ce4932',
        x + Math.sin(a) * 0.263,
        0.911 + 0.06 * Math.sin(i),
        z + Math.cos(a) * 0.278,
        0.086,
        0.065,
        0.09,
      );
    }
  }
  // Cubierta desmontable, como en una casa de muñecas, para seguir al viajero por debajo.
  const techo = new T.Group();
  const { pieza: viga, reunir } = tallerDePiezas();
  for (const x of [-19.541, -16.069, -12.929, -10.734]) viga(pino, x, 3.399, -1.21, 0.213, 0.279, 13.893);
  for (let k = 0; k < 24; k++) viga(k % 2 ? '#416758' : '#36554b', -15.164, 3.605, -7.71 + k * 0.574, 10.119, 0.201, 0.132);
  viga('#d8b484', -15.101, 3.726, 0.385, 10.125, 0.127, 10.526);
  viga('#ae5536', -15.105, 3.811, 0.384, 10.246, 0.168, 10.586);
  for (let k = 0; k < 41; k++) viga('#d78752', -20.067 + 0.248 * k, 3.922, 0.379, 0.122, 0.089, 10.59);
  for (const z of [-3.019, -0.046, 2.782])
    for (const x of [-17.712, -14.549]) {
      viga('#473938', x, 3.526, z, 0.583, 0.174, 0.339);
      viga(ambar, x, 3.422, z, 0.519, 0.074, 0.268);
    }
  reunir(techo);
  t.escena.add(techo);
  return { techo, acceso };
}

function atril(o: Obras) {
  const { t, bloque, marcar } = o;
  const { x, z } = ATRIL;
  const alto = 0.846,
    giro = -1.071;
  for (const l of [-1, 1]) {
    bloque(oscuro, x + l * 0.609, 0.358, z, 0.123, 0.779, 0.137);
    bloque(acero, x + l * 0.609, 0.046, z, 0.255, 0.092, 0.464);
  }
  t.pieza(t.formas.caja, madera, x, alto - 0.061, z - 0.031, 1.904, 1.123, 0.111, giro);
  const lienzo = document.createElement('canvas');
  lienzo.width = 896;
  lienzo.height = 512;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#ffecbc';
  c.fillRect(0, 0, 896, 512);
  c.fillStyle = '#355454';
  c.font = 'bold 59px Georgia, serif';
  c.fillText(JULAN.atril[0], 26, 59);
  c.fillStyle = '#4b9d9c';
  c.fillRect(18, 76, 860, 418);
  function trazo(color: string, puntos: number[][]) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of puntos) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  trazo('#dfb877', [
    [18, 76],
    [878, 76],
    [878, 337],
    [809, 361],
    [670, 306],
    [570, 379],
    [451, 320],
    [345, 335],
    [191, 278],
    [89, 331],
    [18, 327],
  ]);
  trazo('#ba7e55', [
    [18, 119],
    [111, 87],
    [153, 151],
    [278, 167],
    [342, 301],
    [156, 239],
    [96, 307],
    [18, 321],
  ]);
  trazo('#a96a4a', [
    [686, 78],
    [877, 77],
    [877, 336],
    [752, 313],
    [686, 216],
    [612, 188],
  ]);
  trazo('#77483e', [
    [446, 76],
    [392, 158],
    [455, 200],
    [436, 249],
    [553, 353],
    [484, 232],
    [499, 172],
    [438, 147],
  ]);
  trazo('#749350', [
    [126, 84],
    [391, 84],
    [360, 158],
    [285, 172],
    [278, 122],
    [155, 158],
  ]);
  for (let i = 0; i < 17; i++) {
    const a = 144 + ((i * 91) % 206),
      b = 112 + 29 * Math.sin(2.37 * i);
    trazo('#445939', [
      [a - 17, b + 16],
      [a, b - 19],
      [a + 17, b + 16],
    ]);
  }
  c.fillStyle = '#fdf4d4';
  c.font = 'italic 42px Georgia, serif';
  c.fillText(JULAN.atril[1], 280, 442);
  c.fillStyle = '#4a342f';
  c.font = 'bold 31px sans-serif';
  c.fillText(JULAN.atril[2], 461, 49);
  c.strokeStyle = '#ed4536';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(581, 63);
  c.lineTo(580, 106);
  c.stroke();
  c.fillStyle = '#ec3527';
  c.beginPath();
  c.arc(580, 119, 19, 0, 2 * Math.PI);
  c.fill();
  const map = new T.CanvasTexture(lienzo);
  map.colorSpace = T.SRGBColorSpace;
  const panel = new T.Mesh(new T.PlaneGeometry(1.812, 1.037), new T.MeshStandardMaterial({ map, roughness: 0.93 }));
  panel.rotation.x = giro;
  panel.position.set(x, alto, z);
  panel.receiveShadow = true;
  t.escena.add(panel);
  marcar(oeste.nombre, panel);
}

export function centro(o: Obras) {
  edificio(o);
  atril(o);
  return porche(o);
}
