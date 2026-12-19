import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { persona } from '../persona';

const { sin, cos, PI } = Math;
const lados = [-1, 1];
const nogal = '#744030',
  mimbre = '#bb7346',
  lino = '#fff0cc',
  ocre = '#e79548',
  borde = '#f9c675';
type Taller = ReturnType<typeof tallerDePiezas>;

/** La tabla clara lleva un rebaje bajo el borde y una traviesa entre las patas. */
function mesa(b: Taller, x: number, y: number, z: number, w: number, d: number) {
  const p = b.pieza;
  for (const s of lados) {
    for (const a of lados) {
      p(nogal, x + s * (w / 2 - 0.133), y / 2 - 0.053, z + a * (d / 2 - 0.118), 0.136, y - 0.096, 0.143);
      p(mimbre, x + s * (w / 2 - 0.133), 0.164, z + a * (d / 2 - 0.118), 0.164, 0.097, 0.171);
    }
    p('#96502c', x, y - 0.169, z + s * (d / 2 - 0.106), w - 0.126, 0.146, 0.11);
    p(nogal, x + s * (w / 2 - 0.133), 0.174, z, 0.082, 0.084, d - 0.136);
    p(ocre, x, y - 0.14, z + s * (d / 2 - 0.048), w - 0.088, 0.033, 0.024);
  }
  p(nogal, x, 0.174, z, w - 0.193, 0.085, 0.092);
  p('#864433', x, y - 0.087, z, w, 0.135, d);
  for (let i = 0; i < 5; i++)
    p(['#daa059', '#d69858', '#e0a664'][i % 3], x, y - 0.023, z + ((i - 2) * d) / 5, w + 0.032, 0.045, d / 5 - 0.004);
}

function jarra(b: Taller, x: number, y: number, z: number, c: string, h: number) {
  const torno = new T.LatheGeometry(
    [
      [0, 0],
      [0.294, 0],
      [0.368, 0.126],
      [0.428, 0.492],
      [0.246, 0.847],
      [0.26, 0.911],
      [0.317, 0.942],
      [0.313, 1],
      [0.213, 1],
      [0.208, 0.902],
      [0.197, 0.79],
      [0.326, 0.46],
      [0, 0.362],
    ].map(([r, v]) => new T.Vector2(r, v)),
    14,
  );
  b.pieza(c, x, y, z, h, h, h, torno);
  torno.dispose();
  const aro = new T.TorusGeometry(0.343, 0.037, 5, 16).rotateX(PI / 2);
  b.pieza(lino, x, y + 0.647 * h, z, h, h, h, aro);
  aro.dispose();
}

export function amasadora(sala: T.Group) {
  const b = tallerDePiezas(),
    { pieza: p, cubo, bola, reunir } = b;
  const x = -2.638,
    z = -0.187,
    h = 0.652;
  const maruca = persona(x, z, false, 'panadera');
  maruca.name = 'Maruca';
  sala.add(maruca);
  mesa(b, -2.824, h, 0.481, 2.127, 1.116);
  const bol = new T.CylinderGeometry(0.5, 0.31, 1, 14);
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  p('#51707d', -3.393, h + 0.131, 0.332, 0.617, 0.265, 0.605, bol);
  p('#92b7b4', -3.393, h + 0.228, 0.332, 0.599, 0.037, 0.581, bol);
  p(lino, -3.393, h + 0.254, 0.332, 0.551, 0.185, 0.516, redondo);
  for (let i = 0; i < 27; i++) {
    const a = i * 2.424,
      r = 0.323 + (0.278 * (i % 9)) / 9;
    p(lino, x + cos(a) * r, h + 0.004, 0.348 + 0.423 * sin(a), 0.024 + 0.006 * (i % 4), 0.01, 0.024, bola);
  }
  jarra(b, -2.057, h, 0.714, '#9b5335', 0.426);
  // Tres pliegues de masa bajo el paño en la parte delantera.
  for (let i = 0; i < 3; i++) {
    const u = -3.455 + 0.401 * i;
    p('#f3c583', u, h + 0.084, 0.784, 0.391, 0.173, 0.322, redondo);
    p(lino, u, h + 0.172, 0.741, 0.402, 0.067, 0.256, redondo);
  }
  for (let i = 0; i < 13; i++)
    p(i % 4 === 0 ? '#ab4331' : '#fff4d2', -3.712 + i * 0.091, h + 0.116, 0.668, 0.092, 0.03, 0.325, cubo, -0.393);
  reunir(sala);
  const rodillo = new T.Group(),
    masa = new T.Group();
  const eje = new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateZ(PI / 2);
  p('#773a22', 0, 0, 0, 0.829, 0.047, 0.047, eje);
  p('#f5bb6e', 0, 0, 0, 0.462, 0.137, 0.137, eje);
  for (const a of lados) p('#a65b2c', a * 0.198, 0, 0, 0.026, 0.141, 0.141, eje);
  for (let i = 0; i < 4; i++) p('#d79352', 0, 0.068 * sin(i * 1.571), 0.068 * cos(i * 1.571), 0.328, 0.009, 0.009, eje);
  reunir(rodillo, false);
  p('#ffdb98', 0, 0.039, 0, 0.458, 0.088, 0.438, redondo);
  p('#fff4ce', 0.023, 0.074, 0.037, 0.235, 0.011, 0.197, redondo);
  reunir(masa, false);
  rodillo.name = 'rodillo';
  masa.position.set(x, h, 0.094);
  sala.add(rodillo, masa);
  for (const g of [redondo, cubo, bola, eje, bol]) g.dispose();
  return (t: number, habla: boolean) => {
    const pulso = 0.5 - 0.5 * cos(t * 4.372),
      avanza = 0.229 + pulso * 0.115;
    const alto = 0.794 - 0.014 * pulso;
    maruca.caminar(0, 0, 0, t);
    maruca.sujetar(alto, 0, avanza, 0);
    const mirada = habla ? 0.55 + 0.4 * cos(t * 2.186) : 0.1;
    maruca.cabeza.rotation.x = 0.376 - 0.438 * mirada;
    maruca.cabeza.rotation.y = 0.108 + 0.231 * mirada;
    masa.scale.set(1 + 0.036 * pulso, 1 - 0.184 * pulso, 1 + 0.163 * pulso);
    rodillo.position.set(x, alto + 0.007 * sin(t * 2.45), z + avanza);
    rodillo.rotation.x = avanza / 0.0685;
  };
}

export function cesta(g: T.Group) {
  const b = tallerDePiezas(),
    { pieza: p, cubo, bola, reunir } = b;
  const y = 0.879;
  mesa(b, 2.657, y, 0.006, 2.812, 2.086);
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const trucha = new T.CylinderGeometry(0.5, 0.49, 1, 22, 1, false, -PI / 2, PI);
  const asa = new T.TorusGeometry(0.5, 0.034, 6, 24);
  const x = 2.156,
    z = -0.058;
  // Una cesta canaria con varas y seis vueltas de mimbre.
  p(nogal, x, y + 0.041, z, 1.37, 0.074, 1.249, tubo);
  for (let i = 0; i < 30; i++) {
    const a = (2 * PI * i) / 30;
    p(
      '#89502c',
      x + 0.649 * sin(a),
      y + 0.176,
      z + 0.577 * cos(a),
      0.046,
      0.351,
      0.044,
      cubo,
      0.196 * cos(a),
      -0.078,
      0.14 * -sin(a),
    );
  }
  for (let n = 0; n < 6; n++)
    p(n % 2 ? mimbre : borde, x, y + 0.069 + 0.047 * n, z, 1.223 + n * 0.041, 1.091 + n * 0.036, 1.594, asa, PI / 2);
  for (let i = 0; i < 7; i++) {
    const a = (PI * i) / 3;
    const u = x + (i ? cos(a) * 0.441 : 0),
      v = z + (i ? sin(a) * 0.383 : 0),
      h = y + 0.305 + (i ? 0.037 * cos(4 * a) : 0.187);
    p('#ad5426', u, h - 0.046, v, 0.473, 0.226, 0.389, redondo);
    p(i % 3 ? '#dda04f' : '#e99338', u, h + 0.023, v, 0.468, 0.282, 0.374, redondo);
    for (const s of [-1, 0, 1])
      p('#fff4c0', u + 0.084 * s, h + 0.152 - 0.018 * s * s, v, 0.031, 0.023, 0.158, redondo, 0, -0.418);
  }
  // Servilleta de cuadros que cuelga sobre el tablero y truchas en media luna.
  for (let i = 0; i < 8; i++) {
    const u = 2.815 + i * 0.13,
      c = i % 2 ? '#feeacf' : '#b64f45';
    p(c, u, y + 0.012, 0.475, 0.13, 0.028, 1.193);
    p(c, u, y - 0.21, 1.068, 0.13, 0.479, 0.03);
    for (let j = 0; j < 4; j++) p(i % 2 ? '#da9281' : '#9a3934', u, y + 0.027, 0.164 + 0.261 * j, 0.13, 0.008, 0.121);
  }
  p('#488a99', 3.331, y + 0.056, 0.38, 0.966, 0.061, 0.936, tubo);
  p('#fff4d3', 3.331, y + 0.088, 0.38, 0.854, 0.029, 0.827, tubo);
  for (const [u, v, a] of [
    [3.207, 0.378, 0.66],
    [3.436, 0.26, 2.406],
    [3.412, 0.582, 4.478],
  ]) {
    p('#b96124', u, y + 0.121, v, 0.466, 0.059, 0.414, trucha, 0, a);
    p('#e59939', u, y + 0.151, v, 0.451, 0.067, 0.407, trucha, 0, a);
    p('#f6b454', u + 0.075 * sin(a), y + 0.187, v + 0.075 * cos(a), 0.365, 0.082, 0.172, redondo, 0, a);
    for (let j = -5; j <= 5; j++) {
      const giro = a + 0.283 * j;
      const x = u + 0.202 * sin(giro),
        z = v + 0.184 * cos(giro);
      p('#ffd088', x, y + 0.175, z, 0.063, 0.041, 0.067, redondo, 0, giro);
      p('#ffefc0', x, y + 0.198, z, 0.019, 0.013, 0.043, bola, 0, giro);
    }
  }
  jarra(b, 3.54, y, -0.624, '#33958a', 0.51);
  // Trigo seco junto a la jarra.
  for (let i = -1; i <= 1; i++) {
    p('#be7a32', 3.543 + i * 0.076, 1.694, -0.626, 0.016, 0.818, 0.018, cubo, 0, 0, -i * 0.223);
    for (let k = 0; k < 6; k++)
      p(
        '#ffc25f',
        3.543 + i * (0.113 + k * 0.009) + (k % 2 ? 1 : -1) * 0.025,
        1.862 + k * 0.049,
        -0.621,
        0.056,
        0.117,
        0.059,
        redondo,
        0,
        0,
        k % 2 ? -0.421 : 0.421,
      );
  }
  reunir(g);
  for (const geo of [redondo, cubo, bola, tubo, trucha, asa]) geo.dispose();
}
