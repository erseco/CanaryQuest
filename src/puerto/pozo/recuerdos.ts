import * as T from 'three';
import { FONDA } from '../../data/dialogos';
import { grupo, caoba, nogal, tea, junco, cal, type TallerSalon } from '../pena/madera';
import { NAIPES, RINCONES_FONDA } from './fonda-plano';

const { PI, sin, cos } = Math;
const dorado = '#f9ac32',
  azul = '#21606c',
  coral = '#bd4428';
/** Grabados originales sobre papel y pizarra. La guarda verde, el perfil
 * de la costa y la estrella se dibujan en una única cara de la libreta. */
function dibujo(cuaderno: boolean) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 768;
  lienzo.height = cuaderno ? 824 : 352;
  const c = lienzo.getContext('2d')!;
  if (cuaderno) {
    c.fillStyle = '#ffebb3';
    c.fillRect(0, 0, 768, 824);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(768, 0);
    c.lineTo(768, 410);
    c.bezierCurveTo(684, 329, 643, 207, 555, 237);
    c.bezierCurveTo(523, 240, 480, 357, 413, 357);
    c.bezierCurveTo(329, 358, 358, 435, 272, 477);
    c.bezierCurveTo(151, 552, 94, 798, 0, 725);
    c.fillStyle = '#69c1be';
    c.fill();
    c.strokeStyle = '#1f6970';
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = '#d5fff2';
    c.lineWidth = 5;
    for (let j = 0; j < 14; j++) {
      const x = 69 + ((j * 163) % 444),
        y = 351 - (285 * x) / 484 + ((j * 53) % 213) - 93;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 31, y - 27, x + 53, y);
      c.stroke();
    }
    for (let j = 0; j < 6; j++) {
      const x = 349 + j * 46,
        y = 604 - 37 * j;
      c.fillStyle = j % 2 ? '#965832' : '#427858';
      c.beginPath();
      c.moveTo(x - 38, y);
      c.lineTo(x, y - 97);
      c.lineTo(x + 42, y);
      c.fill();
    }
    c.strokeStyle = '#ae5934';
    c.setLineDash([14, 16]);
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(149, 673);
    c.bezierCurveTo(299, 540, 201, 550, 386, 419);
    c.stroke();
    c.setLineDash([]);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5,
        r = i % 2 ? 34 : 88;
      c.lineTo(378 + r * sin(a), 415 - r * cos(a));
    }
    c.closePath();
    c.fillStyle = '#ffc632';
    c.fill();
    c.strokeStyle = '#9b3822';
    c.stroke();
    c.textAlign = 'center';
    c.font = 'italic bold 96px serif';
    c.fillStyle = '#663823';
    c.fillText(FONDA.libreta, 449, 729, 513);
    c.strokeStyle = '#bc8a51';
    c.lineWidth = 6;
    c.strokeRect(21, 21, 726, 782);
  } else {
    c.fillStyle = '#1a3e41';
    c.fillRect(0, 0, 768, 352);
    c.lineWidth = 3;
    c.strokeStyle = '#aed4ae';
    c.strokeRect(17, 17, 734, 318);
    c.textAlign = 'center';
    c.fillStyle = '#fff7da';
    c.font = 'italic bold 65px serif';
    for (const [i, t] of FONDA.pizarra.entries()) c.fillText(t, 384, 145 + 81 * i, 660);
    c.fillStyle = '#f9c267';
    for (const y of [62, 288])
      for (let i = -5; i <= 5; i++) {
        const x = 384 + i * 37,
          r = i ? 4 : 11;
        c.beginPath();
        c.moveTo(x, y - r);
        c.lineTo(x + r, y);
        c.lineTo(x, y + r);
        c.lineTo(x - r, y);
        c.fill();
      }
  }
  const tex = new T.CanvasTexture(lienzo);
  tex.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshStandardMaterial({
    map: tex,
    roughness: 0.961,
    emissiveMap: tex,
    emissive: '#ffe4b1',
    emissiveIntensity: 0.3,
  });
  return new T.Mesh(new T.PlaneGeometry(cuaderno ? 0.471 : 2.375, cuaderno ? 0.505 : 1.088), mat);
}
function equipaje(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, taza, aro, unir } = o;
  const baul = grupo(g, RINCONES_FONDA[0].cx, 0, RINCONES_FONDA[0].cz);
  baul.rotation.y = PI / 2;
  o.sombra(0, 0, 2.185, 1.229);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) p(nogal, s * 0.714, 0.092, 0.387 * k, 0.158, 0.171, 0.156);
    p(tea, 0.827 * s, 0.359, 0, 0.088, 0.483, 1.031);
    p(caoba, 0.881 * s, 0.318, 0.017, 0.041, 0.131, 0.375);
    p('#f3b84e', 0.911 * s, 0.306, 0.022, 0.028, 0.147, 0.283, aro, 0, PI / 2);
  }
  p(caoba, 0, 0.232, 0, 1.619, 0.206, 0.976);
  for (let i = 0; i < 3; i++) p(i === 1 ? '#92502a' : tea, 0, 0.219 + i * 0.149, 0.477, 1.663, 0.142, 0.094);
  // La tapa abombada, articulada sobre el fondo, queda abierta.
  for (let i = 0; i < 8; i++) {
    const h = i / 7,
      z = -0.468 - 0.223 * h - 0.121 * sin(PI * h);
    p(i % 2 ? '#98562e' : '#ac673c', 0, 0.613 + 0.132 * i, z, 1.696, 0.149, 0.078, cubo, -0.236 - 0.384 * cos(PI * h));
    for (const s of [-1, 1])
      p(nogal, s * 0.591, 0.617 + 0.132 * i, z + 0.05, 0.124, 0.161, 0.048, cubo, -0.236 - 0.384 * cos(PI * h));
  }
  for (const s of [-1, 1]) {
    p(caoba, s * 0.587, 0.372, 0.534, 0.142, 0.479, 0.054);
    p(dorado, s * 0.588, 0.493, 0.571, 0.163, 0.098, 0.035);
    p(dorado, s * 0.59, 1.515, -0.614, 0.144, 0.082, 0.046);
    for (const y of [0.191, 0.382, 0.546]) p(junco, s * 0.59, y, 0.584, 0.039, 0.037, 0.021, taza);
  }
  p('#dd8931', 0, 0.503, 0.551, 0.237, 0.17, 0.061);
  p(caoba, 0, 0.51, 0.594, 0.046, 0.09, 0.028);
  for (let i = 0; i < 4; i++) {
    p(
      [azul, '#fff4d4', coral, '#fcaf43'][i],
      -0.352,
      0.389 + i * 0.083,
      -0.016,
      0.711,
      0.086,
      0.738,
      cubo,
      0,
      0.02 * i,
    );
    p(i % 2 ? cal : '#61b9aa', 0.422, 0.383 + i * 0.076, -0.023, 0.631, 0.077, 0.651, cubo, 0, -0.071 * i);
  }
  // Copa, cinta, ala y cordón de palma.
  p('#855234', -0.396, 0.685, 0.027, 0.811, 0.037, 0.732, cilindro);
  p('#e9a147', -0.396, 0.718, 0.027, 0.85, 0.047, 0.769, cilindro);
  for (let j = 0; j < 6; j++) {
    const d = 0.317 + 0.083 * j;
    p(j % 2 ? '#ffd67d' : '#e9b05d', -0.396, 0.745, 0.027, d, 0.042, d * 0.92, aro, -PI / 2);
  }
  p('#ffd58d', -0.396, 0.847, 0.027, 0.435, 0.242, 0.428, cilindro);
  p('#d58139', -0.396, 0.968, 0.027, 0.401, 0.034, 0.391, cilindro);
  p('#fbc567', -0.396, 0.981, 0.027, 0.341, 0.041, 0.328, cilindro);
  p(coral, -0.396, 0.801, 0.027, 0.449, 0.088, 0.435, cilindro);
  p(coral, -0.207, 0.795, 0.165, 0.113, 0.087, 0.085, taza);
  p('#377069', 0.411, 0.684, 0.037, 0.551, 0.064, 0.576);
  p('#ffdc94', 0.411, 0.721, 0.037, 0.474, 0.026, 0.498);
  unir(baul);
  const hoja = dibujo(true);
  hoja.rotation.x = -PI / 2;
  hoja.position.set(0.416, 0.737, 0.037);
  baul.add(hoja);
  return baul;
}

function partida(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, bola, taza, aro, unir } = o;
  const { x, z, ancho, fondo } = NAIPES;
  const mesa = grupo(g, x, 0, z);
  o.sombra(0, 0, 2.284, 2.219);
  for (const a of [-1, 1])
    for (const s of [-1, 1]) {
      p(nogal, a * 0.713, 0.351, s * 0.704, 0.153, 0.713, 0.162);
      for (const h of [0.214, 0.567]) p(tea, a * 0.713, h, s * 0.704, 0.184, 0.078, 0.188);
    }
  p(caoba, 0, 0.605, 0, ancho - 0.206, 0.188, fondo - 0.18);
  p(tea, 0, 0.747, 0, ancho, 0.094, fondo);
  p('#146e72', 0, 0.806, 0, ancho + 0.004, 0.021, 1.121);
  for (const s of [-1, 1]) {
    p('#287277', s * (ancho / 2 + 0.011), 0.642, 0, 0.037, 0.339, 1.124);
    for (let j = 0; j < 7; j++) p(cal, s * (ancho / 2 + 0.011), 0.426, (j - 3) * 0.153, 0.038, 0.128, 0.037);
    for (const [a, d] of [
      [0.476, 0.039],
      [0.401, 0.021],
    ]) {
      p(junco, 0, 0.818, a * s, ancho, 0.009, d);
      for (const l of [-1, 1]) p(junco, l * (ancho / 2 + 0.032), 0.643, a * s, 0.009, 0.331, d);
    }
  }
  // El libro de la mesilla está abierto por la mitad. El lomo mira
  // a la ventana y un canto pequeño sujeta el pliego de la izquierda.
  p(coral, 0.447, 0.835, -0.333, 0.632, 0.039, 0.461);
  for (const s of [-1, 1]) {
    p('#ffd7a3', 0.448 + 0.149 * s, 0.872, -0.341, 0.281, 0.059, 0.426, cubo, 0, 0, 0.08 * s);
    p(cal, 0.448 + 0.149 * s, 0.91, -0.341, 0.282, 0.024, 0.422, cubo, 0, 0, 0.08 * s);
    for (let j = 0; j < 8; j++) {
      const l = j % 4 === 0 ? 0.146 : 0.182;
      p('#b68555', 0.442 + 0.149 * s, 0.925, -0.471 + j * 0.037, l, 0.004, 0.009, cubo, 0, 0, 0.08 * s);
    }
  }
  p('#67534a', 0.356, 0.976, -0.242, 0.186, 0.139, 0.151, bola);
  p('#987362', 0.331, 1.018, -0.226, 0.092, 0.057, 0.091, bola);
  p('#dfb577', -0.214, 0.869, -0.188, 0.264, 0.098, 0.373, cubo, 0, 0.216);
  for (let i = 0; i < 5; i++) p(cal, -0.21, 0.84 + i * 0.018, -0.19, 0.274, 0.006, 0.374, cubo, 0, 0.212 - i * 0.012);
  p('#bd3626', -0.21, 0.918, -0.19, 0.229, 0.012, 0.33, cubo, 0, 0.172);
  for (const a of [-1, 1]) p(junco, -0.208, 0.925, -0.192, 0.183, 0.006, 0.046, cubo, 0, 0.782 * a);
  p('#54433c', -0.197, 0.974, -0.173, 0.163, 0.154, 0.146, bola);
  p('#827065', -0.238, 1.025, -0.199, 0.091, 0.069, 0.094, bola);
  unir(mesa);
  // Tres cartas sueltas. Se levanta sólo el canto de barlovento.
  const cartas = [
    [-0.685, 0.293, 0.51],
    [-0.278, 0.605, -0.097],
    [0.245, 0.613, -0.359],
  ].map(([u, b, a], i) => {
    const eje = grupo(mesa, u, 0.826, b);
    eje.rotation.y = a;
    const carta = grupo(eje);
    p('#fff4d7', 0, 0, -0.179, 0.241, 0.012, 0.358);
    for (const s of [-1, 1]) {
      p(azul, 0.103 * s, 0.007, -0.179, 0.006, 0.004, 0.321);
      p(azul, 0, 0.007, -0.179 + 0.161 * s, 0.207, 0.004, 0.007);
    }
    if (i === 1) {
      for (const s of [-1, 1]) {
        p('#864426', 0, 0.011, -0.176, 0.038, 0.007, 0.231, cubo, 0, 0.543 * s);
        p('#66a246', 0.053 * s, 0.019, -0.089, 0.065, 0.01, 0.095, taza, 0, 0.543 * s);
        p('#377c33', 0.079 * s, 0.022, -0.107, 0.018, 0.009, 0.059, taza, 0, 0.781 * s);
      }
    } else {
      const sellos = i ? [-0.078, -0.179, -0.281] : [-0.18];
      for (const h of sellos) {
        const d = i ? 0.086 : 0.161;
        p('#a34324', 0, 0.012, h, d, 0.005, d, cilindro);
        p(dorado, 0, 0.016, h, d * 0.856, 0.005, d * 0.856, cilindro);
        p('#9b3b22', 0, 0.019, h, d * 0.592, 0.01, d * 0.592, aro, -PI / 2);
        p('#e0532a', 0, 0.02, h, d * 0.218, 0.006, d * 0.218, cilindro);
      }
    }
    unir(carta);
    return carta;
  });
  return { mesa, cartas };
}

export function recuerdos(o: TallerSalon, g: T.Group) {
  const baul = equipaje(o, g);
  const { mesa, cartas } = partida(o, g);
  const { p, cilindro, cubo, unir } = o;
  const pizarra = grupo(g, -5.831, 1.758, -4.344);
  pizarra.rotation.y = PI / 2;
  p(nogal, 0, 0, 0, 2.581, 1.306, 0.113);
  for (const s of [-1, 1]) {
    p(tea, 0, 0.603 * s, 0.062, 2.587, 0.081, 0.083);
    p(tea, s * 1.249, 0, 0.063, 0.078, 1.121, 0.081);
    for (const a of [-1, 1]) p(junco, 1.229 * s, 0.604 * a, 0.115, 0.041, 0.045, 0.02, cilindro, PI / 2);
  }
  p('#99542f', 0, -0.642, 0.161, 1.413, 0.059, 0.254);
  p(cal, -0.236, -0.593, 0.163, 0.21, 0.036, 0.034, cilindro, 0, 0, PI / 2);
  p('#73452c', 0.369, -0.566, 0.159, 0.3, 0.083, 0.177);
  p('#ba9076', 0.372, -0.514, 0.157, 0.29, 0.034, 0.154);
  unir(pizarra);
  const copla = dibujo(false);
  copla.position.z = 0.078;
  pizarra.add(copla);

  const tendedero = grupo(g, -4.041, 2.621, -6.466);
  p(caoba, 0, 0.026, 0, 3.575, 0.022, 0.023, cubo, 0, 0.086);
  unir(tendedero);
  const ropa = [coral, cal, '#288e92', '#f2af42', cal].map((c, i) => {
    const x = (i - 2) * 0.597;
    const tela = grupo(tendedero, x, 0, -x * 0.086);
    const alto = i % 2 ? 0.587 : 0.793;
    for (let n = -2; n <= 2; n++) {
      const z = 0.025 * cos(n * 2);
      p(c, n * 0.096, -alto * 0.5, z, 0.098, alto, 0.028, cubo, 0, -0.082 * sin(n));
      p(i % 2 ? azul : cal, n * 0.096, -alto + 0.061, z + 0.021, 0.098, 0.028, 0.018);
    }
    for (const s of [-1, 1]) p(tea, 0.163 * s, 0.029, 0.037, 0.051, 0.157, 0.043, cubo, 0, 0, 0.246 * s);
    unir(tela);
    return tela;
  });
  return {
    baul,
    mesa,
    pizarra,
    actualizar(t: number, quieto: boolean) {
      for (const [i, tela] of ropa.entries()) {
        const a = t * 3.272 - 0.647 * i;
        tela.rotation.x = quieto ? 0 : -0.143 - 0.138 * sin(a) * (0.719 + 0.271 * sin(a * 0.387));
      }
      for (const [i, carta] of cartas.entries()) {
        const a = t * 3.232 - i * 1.731;
        carta.rotation.x = quieto ? 0 : 0.258 * (0.5 + 0.5 * sin(a)) ** 4 * (0.61 + 0.39 * cos(0.319 * a));
      }
    },
  };
}
