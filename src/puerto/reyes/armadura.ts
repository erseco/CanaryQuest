import * as T from 'three';
import type { TallerIglesia } from '../taller-iglesia';
import { FILAS, BANCOS, ESCALONES, PORTON, TRIUNFO, FONDO } from './nave-plano';

const { PI, sin, cos, atan2, min, max } = Math;
const cal = '#fff5e0',
  piedra = '#524a4a',
  teca = '#743524',
  tea = '#53291e',
  luz = '#a8592d';
const losa = ['#837f7b', '#8b8889', '#6e6f77', '#858382', '#978f87', '#767477', '#857c78'];

function pavimento(o: TallerIglesia, sala: T.Group) {
  const { p, reunir } = o;
  const medio = (PORTON + FONDO) * 0.5;
  p('#684837', 0, -0.213, medio, 5.581, 0.302, 18.942);
  const piso = (a: number, b: number, y: number, n: number) => {
    p('#565055', 0, y - 0.047, (a + b) * 0.5, 5.099, 0.08, b - a);
    const paso = (b - a) / n;
    for (let j = 0; j < n; j++)
      for (let i = -(j % 2); i < 8; i++) {
        const x = -2.5 + 0.625 * (i + 0.5 * (j % 2)),
          z = a + paso * (j + 0.5);
        const izq = max(-2.5, x),
          der = min(2.5, x + 0.625);
        const tono = losa[(i * 19 + 27 + j * 7 + i * i * j * 23 + j * j * 37) % losa.length];
        p(tono, (izq + der) * 0.5, y - 0.029, z, der - izq - 0.006, 0.058, paso - 0.006);
      }
  };
  piso(ESCALONES[0], PORTON, 0, 44);
  piso(ESCALONES[1], ESCALONES[0], 0.1, 1);
  piso(FONDO, ESCALONES[1], 0.2, 14);
  for (const [i, z] of ESCALONES.entries()) {
    p(piedra, 0, 0.026 + i * 0.1, z - 0.021, 4.995, 0.138, 0.049);
    p('#b4aaa1', 0, 0.084 + i * 0.1, z, 4.999, 0.039, 0.127);
    p('#504248', 0, i * 0.101 + 0.004, z + 0.041, 4.991, 0.007, 0.063);
  }
  // Tablas del umbral donde vuelve a abrirse la puerta del patio.
  p('#70432b', 0, 0.011, 2.822, 1.718, 0.021, 0.62);
  for (let i = 0; i < 12; i++) p(i % 2 ? '#bd7341' : '#ba6538', 0.137 * (i - 5.5), 0.026, 2.822, 0.131, 0.017, 0.599);
  for (const l of [-1, 1]) {
    p('#946b4f', l * 1.691, 0.117, 3.126, 1.654, 0.243, 0.119);
    p('#c59252', l * 1.691, 0.247, 3.119, 1.687, 0.034, 0.148);
  }
  reunir(sala, false);
}

function bancos(o: TallerIglesia, asientos: T.Group) {
  const { p, reunir } = o;
  const ovalo = new T.TorusGeometry(0.446, 0.054, 4, 16);
  const pata = new T.LatheGeometry(
    [
      [0.017, 0],
      [0.025, 0.053],
      [0.014, 0.091],
      [0.015, 0.203],
      [0.026, 0.251],
      [0.016, 0.299],
    ].map(([r, y]) => new T.Vector2(r, y)),
    6,
  );
  for (const z of FILAS)
    for (const l of [-1, 1]) {
      const x = l * BANCOS.x;
      p('#5b4b42', x, 0.006, z, 1.509, 0.011, 0.635);
      for (const i of [-1, 1]) {
        const u = x + 0.645 * i;
        p(tea, u, 0.046, z, 0.115, 0.08, 0.51);
        p('#773820', u, 0.241, z, 0.096, 0.337, 0.363);
        p(teca, u, 0.637, z + 0.181, 0.083, 0.614, 0.086);
        p('#995433', u, 0.637, z - 0.025, 0.108, 0.061, 0.478);
        p('#713923', u, 0.532, z - 0.193, 0.083, 0.158, 0.09);
        p(luz, u, 0.672, z - 0.222, 0.117, 0.037, 0.103);
      }
      for (let i = 0; i < 4; i++) p(i % 2 ? teca : '#914226', x, 0.423, z - 0.167 + 0.106 * i, BANCOS.ancho, 0.063, 0.099);
      p('#622719', x, 0.515, z + 0.169, 1.376, 0.123, 0.072);
      p(teca, x, 0.923, z + 0.188, 1.442, 0.11, 0.096);
      p('#b9753e', x, 0.969, z + 0.192, 1.453, 0.029, 0.103);
      for (const i of [-1, 1]) p('#9c512a', x + 0.31 * i, 0.722, z + 0.184, 0.466, 0.302, 0.591, ovalo);
      for (let i = -1; i <= 1; i++)
        for (const a of [-1, 1]) p('#824225', x + 0.561 * i + a * 0.033, 0.571, z + 0.184, 1, 1, 1, pata);
    }
  ovalo.dispose();
  pata.dispose();
  reunir(asientos);
}

const arranque = 2.147,
  radio = 0.602,
  abertura = 2.125,
  clave = 3.15;
// Tres arcos tangentes. Los centros de los dos arcos menores
// comparten la línea de imposta y el central queda bajo la clave.
function carpanel(o: TallerIglesia, alto: T.Group, columnas: T.Group) {
  const { p, reunir, poste } = o;
  const x = abertura - radio,
    d = clave - arranque - radio;
  const baja = (x * x - d * d) / (2 * d),
    a = atan2(baja, x);
  const partes = [
    [x, arranque, radio, 0, a, 4],
    [0, arranque - baja, clave - arranque + baja, a, PI - a, 11],
    [-x, arranque, radio, PI - a, PI, 4],
  ];
  function sillar(f: T.Shape, y: number, fondo: number, color: string) {
    const g = new T.ExtrudeGeometry(f, { depth: fondo, bevelEnabled: false, curveSegments: 18 });
    p(color, 0, 0, y - fondo * 0.5, 1, 1, 1, g);
    g.dispose();
  }
  const muro = new T.Shape();
  muro.moveTo(abertura, arranque);
  for (const [x, y, r, a, b] of partes) muro.absarc(x, y, r, a, b, false);
  muro.lineTo(-2.51, arranque);
  muro.lineTo(-2.51, 6.615);
  muro.lineTo(2.51, 6.615);
  muro.lineTo(2.51, arranque);
  muro.closePath();
  sillar(muro, TRIUNFO, 0.401, cal);
  const roca = ['#584f51', '#54494a', '#564749', '#675658'];
  for (const [x, y, r, a, b, n] of partes)
    for (let i = 0; i < n; i++) {
      const ini = a + ((b - a) * i) / n,
        fin = ini + (b - a) / n;
      const f = new T.Shape(),
        t = r + 0.273;
      f.moveTo(x + r * cos(ini), y + r * sin(ini));
      f.absarc(x, y, r, ini, fin, false);
      f.lineTo(x + t * cos(fin), y + t * sin(fin));
      f.absarc(x, y, t, fin, ini, true);
      f.closePath();
      sillar(f, TRIUNFO, 0.456 + (i % 2) * 0.002, roca[i % 4]);
    }
  reunir(alto, false);
  for (const l of [-1, 1]) {
    const x = l * 2.319,
      z = TRIUNFO;
    p(cal, x, arranque * 0.5, z, 0.372, arranque, 0.384);
    p(piedra, x, 1.206, z, 0.389, 1.626, 0.779, poste);
    for (const [y, h, r] of [
      [0.242, 0.408, 0.507],
      [0.457, 0.093, 0.466],
      [0.536, 0.062, 0.409],
      [1.896, 0.061, 0.421],
      [2.028, 0.116, 0.463],
      [2.117, 0.076, 0.54],
    ]) {
      p(y < 0.3 || y > 2.1 ? piedra : '#675852', x, y, z, r, h, r + 0.372, y < 0.3 || y > 2.1 ? o.cubo : poste);
    }
  }
  reunir(columnas);
}

function techumbre(o: TallerIglesia, cubierta: T.Group) {
  const { p, reunir } = o;
  const centro = (PORTON + TRIUNFO) / 2;
  // Dos faldones de tablazón y una franja horizontal entre ellos.
  for (const l of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const a = j / 12,
        b = a + 1 / 12;
      p(
        j % 2 ? '#602e21' : '#713526',
        l * (0.819 + (1.709 * (a + b)) / 2),
        4.063 - (0.832 * (a + b)) / 2,
        centro,
        0.161,
        0.065,
        14.18,
        o.cubo,
        0,
        0,
        -0.453 * l,
      );
    }
    for (let j = 0; j < 6; j++)
      p(j % 2 ? '#642c1a' : '#5c281c', l * (0.068 + j * 0.137), 4.063, centro, 0.141, 0.064, 14.21);
    for (const [x, y] of [
      [0.829, 3.951],
      [2.385, 3.145],
    ]) {
      p(tea, l * x, y, centro, 0.129, 0.185, 14.111);
      p('#aa6637', l * x, y - 0.087, centro, 0.134, 0.023, 14.111);
    }
    for (let i = 0; i < 36; i++) {
      const z = PORTON - 0.117 - i * 0.396;
      p('#421f18', l * 1.603, 3.556, z, 1.947, 0.128, 0.116, o.cubo, 0, 0, -0.453 * l);
      p(tea, l * 0.417, 3.989, z, 0.854, 0.118, 0.098);
    }
  }
  for (const z of [-8.981, -4.658, -0.33]) {
    p('#42241e', 0, 3.07, z, 4.914, 0.207, 0.19);
    p('#995234', 0, 3.142, z, 4.811, 0.023, 0.198);
    for (const l of [-1, 1]) {
      p(tea, l * 2.191, 2.875, z, 0.596, 0.184, 0.236);
      p('#6b3723', l * 2.271, 2.755, z, 0.423, 0.123, 0.216);
      p(luz, l * 2.104, 2.911, z, 0.142, 0.159, 0.252, o.poste, PI / 2);
    }
  }
  // El tejado alto de la capilla queda al otro lado del arco.
  for (let i = 0; i < 18; i++) p(i % 2 ? tea : '#643524', 0, 6.593, FONDO + 0.139 + 0.269 * i, 5.057, 0.115, 0.271);
  for (let i = 0; i < 8; i++) p('#341e1c', 0, 6.51, FONDO + 0.154 + 0.643 * i, 5.028, 0.154, 0.107);
  reunir(cubierta, false);
}

function laterales(o: TallerIglesia, sala: T.Group, ventana: T.Group) {
  const { p, poste, reunir } = o;
  const medio = (PORTON + TRIUNFO) / 2;
  p(cal, 0, 3.27, FONDO - 0.089, 5.341, 6.652, 0.186);
  for (const l of [-1, 1]) {
    p(cal, l * 2.61, 1.608, medio, 0.22, 3.27, 14.119);
    p(tea, l * 2.591, 3.253, medio, 0.247, 0.171, 14.126);
    p(piedra, l * 2.493, 0.083, medio, 0.089, 0.177, 14.1);
    p('#957b70', l * 2.451, 0.174, medio, 0.05, 0.024, 14.1);
    for (const z of [-9.721, -5.616, -1.856, 1.956]) {
      p(tea, l * 2.439, 2.38, z, 0.126, 0.293, 0.123);
      p('#ab783a', l * 2.318, 2.38, z, 0.249, 0.056, 0.055, poste, 0, 0, PI / 2);
      p('#8f5a37', l * 2.216, 2.399, z, 0.056, 0.48, 0.056, poste, PI / 2);
      for (const u of [-1, 1]) p('#b7894a', l * 2.216, 2.441, z + 0.184 * u, 0.132, 0.093, 0.132, poste);
    }
    const a = TRIUNFO - FONDO,
      z = (FONDO + TRIUNFO) * 0.5;
    p(cal, l * 2.613, 0.947, z, 0.241, 1.91, a);
    p(cal, l * 2.613, 5.134, z, 0.241, 2.953, a);
    for (const [u, v] of [
      [FONDO, -13.513],
      [-12.327, TRIUNFO],
    ])
      p(cal, l * 2.613, 2.785, (u + v) * 0.5, 0.241, 1.775, v - u);
    p('#685247', l * 2.456, 0.293, z, 0.091, 0.214, a);
  }
  // Crucifijo y acceso a la sacristía.
  p(tea, 2.449, 1.843, 2.482, 0.071, 0.736, 0.091);
  p(tea, 2.448, 1.977, 2.482, 0.084, 0.093, 0.425);
  p(teca, 2.48, 2.732, -12.916, 0.103, 1.9, 1.288);
  p(tea, 2.433, 1.31, -12.916, 0.092, 2.28, 1.331);
  for (let j = 0; j < 9; j++) p(j % 2 ? '#844026' : teca, 2.366, 1.303, -12.916 + (j - 4) * 0.123, 0.059, 2.058, 0.114);
  for (const h of [0.415, 1.052, 2.19]) p('#633421', 2.323, h, -12.916, 0.071, 0.126, 1.144);
  p('#d89842', 2.24, 1.236, -12.486, 0.126, 0.093, 0.079, o.elipse);
  reunir(sala, false);

  // El hueco en el muro es real. La luz recorta el parteluz y los barrotes.
  for (const l of [-1, 1]) {
    p(teca, -2.523, 2.781, -12.92 + 0.593 * l, 0.173, 1.863, 0.097);
    p(tea, -2.514, 2.779 + 0.875 * l, -12.92, 0.191, 0.11, 1.298);
  }
  p(tea, -2.483, 2.806, -12.92, 0.187, 1.736, 0.082);
  for (const h of [2.403, 3.01]) p('#8c4c27', -2.441, h, -12.92, 0.101, 0.071, 1.202);
  p('#9e8773', -2.411, 1.885, -12.92, 0.418, 0.102, 1.42);
  reunir(ventana, false);
}
export function armadura(o: TallerIglesia, sala: T.Group, asientos: T.Group, pilares: T.Group, ventana: T.Group) {
  const cubierta = new T.Group(),
    arco = new T.Group();
  sala.add(cubierta, arco);
  pavimento(o, sala);
  bancos(o, asientos);
  laterales(o, sala, ventana);
  techumbre(o, cubierta);
  carpanel(o, arco, pilares);
  return { cubierta, arco };
}
