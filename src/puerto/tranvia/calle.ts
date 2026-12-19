import * as T from 'three';
import { ANDENES, FLORES, MARGEN } from '../../sistemas/Tranvia';
import { TRANVIA as t } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
const { PI, cos, sin } = Math;
const grafito = '#293242',
  crema = '#ffe6b4',
  roja = '#99412e';
const LINEAS = [-16, -9, -2, 5, 12, 19, 26, 32, 41, 48, 55, 62, 69];

/** Adoquines irregulares con cantos de dos tonos. */
function calzada(escena: T.Scene) {
  const b = document.createElement('canvas');
  b.width = b.height = 512;
  const c = b.getContext('2d')!;
  c.fillStyle = '#726252';
  c.fillRect(0, 0, 512, 512);
  const paleta = ['#bb9672', '#b89c7e', '#b39471', '#bc9d83', '#bea28a', '#ac967f'];
  for (let i = 0; i < 16; i++) {
    for (let j = -1; j < 8; j++) {
      const x = j * 64 + (i % 2) * 32,
        y = i * 32;
      c.fillStyle = paleta[(i * 29 + Math.abs(j) * 7 + i * j + 5) % 6];
      c.beginPath();
      c.roundRect(x + 1.25, y + 1.25, 61.8, 29.757, 4);
      c.fill();
      c.fillStyle = '#eed1a881';
      c.fillRect(x + 5, y + 2, 55, 1.8);
    }
  }
  for (let i = 0; i < 19575; i++) {
    c.fillStyle = i % 3 ? '#64443221' : '#fff4d448';
    c.fillRect(256 + 256 * sin(i * 56.13), 256 + 256 * cos(i * 24.71), 1.4 + (i % 4) * 0.51, 1.649);
  }
  const mapa = new T.CanvasTexture(b);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = mapa.wrapT = T.RepeatWrapping;
  mapa.repeat.set(28, 6);
  const suelo = new T.Mesh(
    new T.PlaneGeometry(154, 33, 96, 23).rotateX(-PI / 2),
    new T.MeshStandardMaterial({ map: mapa, roughness: 0.998 }),
  );
  suelo.position.set(44, 0, 0);
  escena.add(suelo);
  return mapa;
}

export function calle(escena: T.Scene) {
  const mapa = calzada(escena);
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.53, 1, 10);
  const g = new T.Group();
  escena.add(g);
  const letreros: T.CanvasTexture[] = [];
  const rotular = (x: number, y: number, z: number, ancho: number, alto: number, texto: string, invertir = false) => {
    const b = document.createElement('canvas');
    b.width = 512;
    b.height = Math.round((512 * alto) / ancho);
    const c = b.getContext('2d')!;
    c.fillStyle = invertir ? '#ffd477' : '#27363b';
    c.fillRect(0, 0, b.width, b.height);
    c.fillStyle = c.strokeStyle = invertir ? '#712c1b' : '#fbe5b6';
    c.lineWidth = 4;
    c.strokeRect(6, 6, b.width - 12, b.height - 12);
    c.font = 'bold ' + b.height * 0.579 + 'px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(texto, b.width / 2, b.height * 0.552, b.width - 49);
    const map = new T.CanvasTexture(b);
    map.colorSpace = T.SRGBColorSpace;
    letreros.push(map);
    const placa = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map }));
    placa.position.set(x, y, z);
    escena.add(placa);
  };
  for (const s of [-1, 1]) {
    // Una vía de un metro de luz encastrada en la calzada.
    p('#4e4644', 42, 0.011, 0.539 * s, 136, 0.039, 0.159);
    p('#8f8878', 42, 0.044, 0.539 * s, 136, 0.054, 0.078);
    p('#d7cbaf', 42, 0.067, 0.512 * s, 136, 0.011, 0.016);
    p('#d3b797', 27, 0.079, 4.432 * s, 101, 0.154, 2.857);
    p('#938473', 27, 0.071, 3.027 * s, 101, 0.18, 0.227);
    for (let i = -16; i < 60; i++) p('#ad9379', i * 1.268, 0.15, 4.448 * s, 0.04, 0.019, 2.769);
  }
  for (let i = -26; i < 104; i++) {
    for (const s of [-1, 1]) {
      p('#756254', i, 0.028, 0.618 * s, 0.122, 0.017, 0.089);
      if (i % 4 === 0) p(grafito, i, 0.077, 0.541 * s, 0.023, 0.013, 0.081);
    }
  }
  for (const x of [...ANDENES, FLORES]) {
    for (const s of [-1, 1]) {
      for (let k = -3; k <= 3; k++) {
        p(k % 2 ? '#eaa831' : '#fcd466', x + k * 0.377, 0.036, 1.176 * s, 0.369, 0.052, 0.673);
        if (k === 0) p('#9c471e', x, 0.067, 1.166 * s, 0.179, 0.017, 0.594);
      }
      p('#ffebb9', x + s * MARGEN, 0.029, 0, 0.097, 0.038, 3.094);
    }
    const i = ANDENES.indexOf(x as (typeof ANDENES)[number]);
    const color = x === FLORES ? '#e6833d' : '#3e6460';
    p(grafito, x + 1.128, 1.574, -2.962, 0.083, 3.147, 0.087, poste);
    p(color, x + 1.128, 2.656, -2.971, 1.933, 0.653, 0.103);
    rotular(x + 1.128, 2.647, -2.908, 1.869, 0.574, x === FLORES ? t.cruce : t.carteles[i], true);
  }
  // Fachadas de los comercios antes de la electrificación. Dos alturas,
  // balcones de hierro y establecimientos abiertos entre pilastras.
  for (const [i, x] of LINEAS.entries()) {
    const corta = x === 32,
      ancho = corta ? 4.964 : 6.983;
    const alto = 6.054 + 0.446 * (i % 3);
    const pared = ['#b9826b', '#e2b87d', '#d6bf96', '#92af9f', '#ba8072', '#e1b061', '#9cb0b2'][i % 7];
    const carpinteria = ['#245358', '#65352d', '#483f46'][i % 3];
    const z = -5.598;
    p(pared, x, alto / 2, z - 2.521, ancho, alto, 5.057);
    p('#bc9f7d', x, 0.444, z + 0.101, ancho, 0.874, 0.194);
    for (const h of [3.123, alto - 0.16, alto + 0.082]) p(crema, x, h, z + 0.095, ancho, 0.149, 0.397);
    p('#d1b598', x, alto, z - 2.621, ancho, 0.189, 5.369);
    const n = corta ? 2 : 3;
    const sep = ancho / n;
    for (let j = 0; j < n; j++) {
      const u = x + (j - (n - 1) / 2) * sep;
      p(crema, u, 1.548, z + 0.075, 1.989, 2.983, 0.226);
      p(carpinteria, u, 1.513, z + 0.194, 1.767, 2.754, 0.209);
      p('#42312c', u, 1.547, z + 0.326, 1.536, 2.467, 0.122);
      if (j === 1) {
        for (const s of [-1, 1]) {
          p('#865137', u + 0.362 * s, 1.473, z + 0.397, 0.661, 2.284, 0.09);
          for (const h of [0.854, 1.949]) p(carpinteria, u + 0.362 * s, h, z + 0.439, 0.534, 0.966, 0.072);
          p('#e6ab55', u + 0.093 * s, 1.367, z + 0.481, 0.06, 0.062, 0.091, bola);
        }
      } else {
        p('#687675', u, 1.731, z + 0.392, 1.337, 1.641, 0.063);
        // Sombreros de palma, telas enrolladas y fruta a pie de calle.
        p('#7d4938', u, 0.717, z + 0.539, 1.71, 0.192, 0.699);
        if (i % 3 === 2) {
          for (const s of [-1, 1]) {
            p('#c0803b', u + 0.368 * s, 0.831, z + 0.706, 0.651, 0.105, 0.574, poste);
            p('#deb56a', u + 0.368 * s, 0.962, z + 0.706, 0.427, 0.261, 0.422, poste);
            p(roja, u + 0.368 * s, 0.918, z + 0.706, 0.434, 0.062, 0.445, poste);
          }
        } else
          for (let k = -2; k <= 2; k++)
            p(
              ['#d84931', '#ebb53c', '#dab79b', '#416e62', '#954123'][k + 2],
              u + k * 0.271,
              0.918,
              z + 0.592,
              0.234,
              0.374,
              0.266,
              i % 3 ? poste : bola,
            );
        p(carpinteria, u, 1.859, z + 0.482, 0.064, 1.285, 0.057);
        p(carpinteria, u, 2.248, z + 0.473, 1.491, 0.082, 0.041);
      }
      const h = 4.414;
      p(crema, u, h, z + 0.118, 1.524, 2.212, 0.214);
      p(carpinteria, u, h, z + 0.214, 1.277, 1.983, 0.159);
      p(j % 2 ? '#425665' : '#60818a', u, h, z + 0.334, 1.027, 1.718, 0.096);
      p(carpinteria, u, h, z + 0.416, 0.082, 1.807, 0.087);
      for (const k of [-0.261, 0.417]) p(carpinteria, u, h + k, z + 0.421, 1.078, 0.073, 0.087);
      if (i % 2 || j === 1) {
        p(crema, u, 3.391, z + 0.374, 1.959, 0.158, 0.791);
        for (const y of [3.519, 4.068]) p(grafito, u, y, z + 0.732, 1.779, 0.063, 0.071);
        for (let k = -5; k <= 5; k++) p(grafito, u + k * 0.171, 3.779, z + 0.721, 0.037, 0.571, 0.043);
        for (const s of [-1, 1]) p(grafito, u + s * 0.857, 4.064, z + 0.457, 0.057, 0.086, 0.546);
      } else {
        for (const s of [-1, 1]) p(carpinteria, u + 0.726 * s, h, z + 0.428, 0.428, 1.971, 0.139, cubo, 0, 0.396 * s);
      }
    }

    if (i % 3 !== 0 && !corta) {
      for (let k = -4; k <= 4; k++) {
        const color = k % 2 ? crema : i % 3 === 1 ? roja : '#276664';
        p(color, x + k * 0.694, 2.717, z + 0.838, 0.694, 0.062, 1.376, cubo, 0.291);
        p(color, x + k * 0.694, 2.398, z + 1.482, 0.694, 0.255, 0.087);
      }
    } else if (!corta) {
      rotular(x, 2.856, z + 0.586, 3.257, 0.542, t.tiendas[i / 3]);
    }
    for (const s of [-1, 1]) {
      const u = x + (ancho * 0.5 - 0.171) * s;
      p(crema, u, 3.034, z + 0.176, 0.298, alto, 0.264);
      p('#bf9d79', u, 0.703, z + 0.283, 0.359, 1.245, 0.309);
    }
    if (i % 2 === 0) {
      const u = x + 2.873;
      p(grafito, u, 1.744, -3.212, 0.11, 3.337, 0.11, poste);
      p(grafito, u, 0.524, -3.212, 0.253, 0.774, 0.253, poste);
      p(grafito, u, 3.036, -3.212, 0.479, 0.169, 0.48);
      p('#f3c06d', u, 3.414, -3.212, 0.348, 0.613, 0.348);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) p(grafito, u + 0.182 * a, 3.411, -3.212 + 0.182 * b, 0.038, 0.612, 0.038);
      p(grafito, u, 3.762, -3.212, 0.52, 0.139, 0.52);
      p(grafito, u, 3.873, -3.212, 0.403, 0.277, 0.403, bola);
    }
    if (i % 4 === 3) reunir(g);
  }

  // El testero y la espadaña marcan la salida a San Telmo. La pequeña plaza
  // final deja ver las palmas y el horizonte en lugar de la ciudad actual.
  const gris = '#675f5e',
    cal = '#fff2d6';
  p(cal, 76, 2.486, -7.471, 7.286, 4.997, 4.621);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 11; k++)
      p(cal, 76 + s * (k + 0.5) * 0.319, 5.331 - 0.051 * k, -7.46, 0.323, 1.103 - 0.104 * k, 4.534);
    p(gris, 76 + 1.848 * s, 5.553, -5.072, 3.922, 0.183, 0.327, cubo, 0, 0, -0.282 * s);
    p('#a04b35', 76 + 1.821 * s, 5.63, -7.196, 3.875, 0.122, 4.323, cubo, 0, 0, -0.282 * s);
    p(gris, 76 + s * 3.415, 2.533, -5.096, 0.335, 4.961, 0.239);
    p(cal, 76 + 0.466 * s, 6.43, -5.204, 0.253, 1.346, 0.487);
    p(gris, 76 + 0.718 * s, 3.017, -5.044, 0.431, 2.147, 0.296);
    p(gris, 76 + 0.92 * s, 3.681, -4.982, 2.074, 0.136, 0.285, cubo, 0, 0, -0.41 * s);
  }
  p(gris, 76, 7.023, -5.201, 1.461, 0.185, 0.554);
  p(cal, 76, 7.1, -5.206, 1.319, 1.112, 0.578, bola);
  p('#d59348', 76, 6.609, -5.083, 0.406, 0.541, 0.408, poste);
  p(grafito, 76, 7.834, -5.21, 0.066, 0.639, 0.078);
  p(grafito, 76, 7.925, -5.21, 0.448, 0.061, 0.088);
  p(gris, 76, 1.627, -5.041, 3.528, 3.36, 0.294);
  p('#66352b', 76, 1.097, -4.852, 1.864, 2.201, 0.106);
  p('#66352b', 76, 2.118, -4.859, 2.121, 2.121, 0.106, bola);
  for (const s of [-1, 1]) {
    p('#4c291e', 76 + 0.413 * s, 1.276, -4.747, 0.781, 2.209, 0.151);
    for (const y of [0.631, 1.398, 2.089]) p('#913f28', 76 + 0.423 * s, y, -4.654, 0.629, 0.528, 0.086);
    p('#df9e4b', 76 + 0.146 * s, 1.153, -4.595, 0.133, 0.122, 0.066, bola);
    p(grafito, 76 + 2.42 * s, 2.063, -4.956, 0.426, 0.659, 0.402);
    p('#feda85', 76 + 2.42 * s, 2.054, -4.718, 0.283, 0.481, 0.141);
    p(gris, 76 + 2.42 * s, 2.422, -4.901, 0.527, 0.154, 0.503);
  }
  p(gris, 76, 3.328, -4.841, 3.912, 0.165, 0.247);
  for (let i = -3; i <= 3; i++) p('#d8b792', 76 + i * 0.287, 3.523 + 0.033 * cos(i), -4.771, 0.241, 0.179, 0.104, bola);
  p(gris, 76, 4.636, -5.066, 1.186, 1.219, 0.203);
  p(grafito, 76, 4.634, -4.937, 0.858, 0.944, 0.099);
  for (const [x, z] of [
    [84, -5.46],
    [89, -6.66],
    [92, 4.97],
    [98, -4.296],
    [94, -9.438],
    [102, 7.638],
  ]) {
    const h = 7.613 + 0.703 * sin(x);
    p('#82533b', x, h * 0.5, z, 0.495, h, 0.499, poste);
    p('#5c7034', x, h, z, 1.352, 1.343, 1.353, bola);
    for (let k = 0; k < 14; k++) {
      const a = 2.4 * k,
        r = 1.332;
      p(
        k % 3 ? '#3f7040' : '#85953b',
        x + r * sin(a),
        h + 0.141 + 0.468 * cos(k),
        z + r * cos(a),
        1.011,
        0.545,
        4.283,
        bola,
        0,
        a,
      );
      p(
        '#5d803b',
        x + 2.916 * sin(a),
        h - 0.195 + 0.468 * cos(k),
        z + 2.916 * cos(a),
        0.585,
        0.413,
        1.535,
        bola,
        0.559,
        a,
      );
    }
  }
  // Por detrás de la plaza se pierden la calzada y las vías.
  for (let k = 0; k < 8; k++) {
    const h = 3.54 + Math.abs(3.229 * sin(k * 7.26)),
      x = 82 + k * 5.64;
    p(['#ca7751', '#caaf7c', '#dcceaf', '#b69172'][k % 4], x, 0.5 * h, -12.49, 5.62, h, 5.83);
    p(crema, x, h, -12.41, 5.673, 0.251, 5.991);
    for (const u of [-1.485, 0, 1.485])
      for (let piso = 0; piso < h - 1.771; piso += 2.592) p('#3e5061', x + u, piso + 1.153, -9.527, 1.093, 1.763, 0.173);
    if (k % 2 === 0)
      for (const z of [-3.755, 4.529]) {
        p('#9b6742', x, 0.255, z, 2.614, 0.529, 1.226);
        for (let i = 0; i < 5; i++) {
          p(i % 3 ? '#3b7241' : '#7a8f3a', x - 1 + 0.5 * i, 0.69, z, 0.893, 0.755, 1.176, bola);
          p(i % 2 ? roja : '#ead35e', x - 1 + 0.5 * i, 0.953, z + 0.31, 0.262, 0.248, 0.291, bola);
        }
      }
  }
  // Casas bajas en la otra acera, solo cuando se viaja asomado a la cabina.
  reunir(g);
  const derecha = new T.Group();
  escena.add(derecha);
  for (let i = 0; i < 13; i++) {
    const x = -7 + i * 6.66;
    const tinte = ['#ba6e53', '#5f3031', '#315c58', '#553539'][i % 4];
    p(i % 2 ? '#e1a575' : '#ded4a9', x, 2.871, 7.831, 6.638, 5.742, 4.446);
    p(crema, x, 5.682, 7.701, 6.677, 0.147, 4.996);
    for (const dx of [-2, 0, 2]) {
      p(crema, x + dx, 1.557, 5.586, 1.763, 2.962, 0.224);
      p(tinte, x + dx, 1.464, 5.414, 1.473, 2.616, 0.183);
      p('#492f29', x + dx, 1.448, 5.318, 1.292, 2.486, 0.111);
      for (const lado of [-1, 1]) {
        const u = x + dx + lado * 0.327;
        p(dx !== 0 ? '#667d7f' : '#9e5632', u, 1.878, 5.259, 0.514, 1.393, 0.114);
        p(tinte, u, 0.705, 5.24, 0.519, 0.718, 0.113);
        p('#ecc989', u - 0.232 * lado, 1.106, 5.159, 0.062, 0.066, 0.059, bola);
      }
      if (dx !== 0) {
        p('#95472d', x + dx, 1.878, 5.18, 1.376, 0.057, 0.086);
        p('#f3ca86', x + dx, 1.095, 5.077, 1.49, 0.156, 0.319);
      }
      p(crema, x + dx, 4.185, 5.585, 1.462, 1.954, 0.384);
      p('#38525d', x + dx, 4.185, 5.326, 1.237, 1.75, 0.157);
      p('#d5b484', x + dx, 4.19, 5.234, 0.091, 1.781, 0.073);
      p(tinte, x + dx, 4.678, 5.222, 1.379, 0.078, 0.099);
      if (dx === 0) {
        p(crema, x, 3.187, 4.99, 2.241, 0.207, 0.912);
        for (let k = -5; k <= 5; k++) p(grafito, x + 0.196 * k, 3.619, 4.537, 0.047, 0.776, 0.057);
        for (const y of [3.357, 3.933]) p(grafito, x, y, 4.522, 2.131, 0.057, 0.061);
      }
      if (i % 3)
        for (let k = -1; k <= 1; k++) {
          p(
            k === 0 ? crema : i % 2 ? roja : '#235456',
            x + dx + 0.664 * k,
            2.843,
            4.659,
            0.674,
            0.082,
            1.534,
            cubo,
            -0.321,
          );
          p(k === 0 ? crema : i % 2 ? roja : '#235456', x + dx + 0.664 * k, 2.508, 3.946, 0.674, 0.257, 0.081);
        }
    }
  }
  reunir(derecha);
  poste.dispose();
  return {
    derecha,
    liberar() {
      mapa.dispose();
      letreros.forEach(m => m.dispose());
    },
  };
}
