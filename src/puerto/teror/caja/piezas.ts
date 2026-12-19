import * as T from 'three';
import type { Domingo } from '../../../sistemas/Domingo';
import { posicion, type Tabla } from '../../../sistemas/TablasDomingo';
import { tallerDePiezas } from '../../piezas';

const { PI, sin } = Math;
const lados = [-1, 1];
const oro = '#edaa45',
  fresno = '#bf6836',
  tea = '#75382b',
  laton = '#f2bd52',
  hueso = '#ffe9ae';
const lonas = ['#008177', '#cf372a', '#236cab', '#8c469d'];

type Taller = ReturnType<typeof tallerDePiezas>;
function toldo(b: Taller, w: number, c: string) {
  const { pieza: p, bola } = b;
  for (let i = 0; i < 9; i++) {
    const x = ((i - 4) * w) / 9;
    p(i % 2 ? hueso : c, x, -0.081, -0.695, w / 9 + 0.001, 0.137, 1.495);
    p(i % 2 ? hueso : c, x, -0.177, 0.023, w / 9 + 0.001, 0.217, 0.092);
    p(i % 2 ? hueso : c, x, -0.277, 0.026, w / 8.38, 0.197, 0.082, bola);
    p(i % 2 ? c : oro, x, -0.212, 0.071, 0.058, 0.068, 0.035, bola);
  }
  p(tea, 0, -0.353, -0.951, w - 0.058, 0.126, 0.118);
  for (const s of lados) {
    const x = s * (w * 0.5 - 0.062);
    p(tea, x, -0.461, -0.922, 0.085, 0.767, 0.094);
    p(oro, x, -0.193, -0.145, 0.108, 0.323, 0.126);
    p(tea, x, -0.36, -0.536, 0.098, 0.934, 0.096, b.cubo, -0.986);
  }
  p(hueso, 0, -0.055, 0.084, w + 0.07, 0.096, 0.091);
}
function caja(b: Taller, w: number, h: number) {
  const { pieza: p, cubo, bola } = b;
  for (let k = 0; k < 4; k++) {
    p(k % 2 ? '#b96131' : '#d37936', 0, (-(k + 0.5) * h) / 4, -0.578, w, h / 4 - 0.019, 1.219);
  }
  for (const s of lados) {
    p(tea, s * (w - 0.142) * 0.5, -h * 0.5, 0.073, 0.152, h, 0.11);
    p(oro, 0, s === 1 ? -0.056 : -h + 0.062, 0.093, w + 0.052, 0.122, 0.114);
    p('#ebac58', s * 0.233 * w, -h * 0.5, 0.081, 0.099, Math.hypot(w * 0.5, h) * 0.86, 0.091, cubo, 0, 0, s * 0.715);
    for (const k of [-0.061, -h + 0.062]) p(tea, s * (w - 0.147) * 0.5, k, 0.154, 0.082, 0.084, 0.041, bola);
  }
}
function balcon(b: Taller, w: number) {
  const { pieza: p, bola, cubo } = b;
  p(tea, 0, -0.153, -0.769, w, 0.308, 1.516);
  p('#8c4031', 0, -0.264, 0.015, w + 0.017, 0.167, 0.165);
  p(laton, 0, -0.055, 0.059, w + 0.11, 0.111, 0.166);
  for (let i = 0; i < 9; i++) {
    const x = ((i - 4) * (w - 0.214)) / 8;
    p('#c47040', x, -0.263, 0.088, 0.096, 0.174, 0.059);
    p('#d78b4b', x, -0.26, 0.126, 0.096, 0.11, 0.053, bola);
    p(tea, x, -0.63, -0.783, 0.109, 0.845, 0.157, cubo, -0.907);
  }
  // Casa de la calle Real. Galería de tea sobre la puerta de piedra.
  p('#e6ab67', 0, -2.06, -1.652, w - 0.392, 4.114, 0.264);
  p('#b16a3d', 0, -3.62, -1.449, w - 0.363, 0.631, 0.172);
  p('#765a52', 0, -2.505, -1.442, 1.396, 2.882, 0.247);
  p('#354442', 0, -2.566, -1.307, 1.016, 2.698, 0.091);
  p('#946b53', 0, -1.063, -1.362, 1.549, 0.213, 0.371);
  for (const s of lados) {
    p('#5d7250', s * 0.249, -2.661, -1.25, 0.408, 2.457, 0.093);
    p('#3c5143', s * 0.249, -2.436, -1.187, 0.334, 0.831, 0.051);
    p(laton, s * 0.088, -2.922, -1.16, 0.079, 0.084, 0.082, bola);
    p(tea, s * 0.252, -1.731, -1.164, 0.406, 0.239, 0.047);
    p('#ffe4a3', s * 0.252, -1.733, -1.121, 0.335, 0.164, 0.037);
    p('#af7044', s * (w * 0.5 - 0.307), -1.972, -1.489, 0.186, 3.951, 0.131);
  }
  p('#a36041', 0, 1.182, -1.593, w - 0.29, 3.072, 0.207);
  for (let i = 0; i < 11; i++)
    p(i % 2 ? '#9c5037' : '#aa6146', ((i - 5) * (w - 0.538)) / 10, 1.273, -1.473, (w - 0.512) / 11, 2.911, 0.052);
  for (const s of lados) {
    const x = s * w * 0.293;
    p('#562b2b', x, 0.716, -1.441, 0.621, 1.524, 0.144);
    p('#ffc273', x, 0.966, -1.354, 0.481, 0.686, 0.043);
    p(tea, x, 0.966, -1.311, 0.038, 0.713, 0.082);
    p(tea, x, 0.933, -1.319, 0.514, 0.041, 0.087);
  }
  p('#aa4022', 0, 2.837, -1.079, w + 0.361, 0.164, 1.047, b.cubo, 0.343);
  for (let i = 0; i < 14; i++)
    p(
      i % 2 ? '#ce5533' : '#db6937',
      ((i - 6.5) * (w + 0.273)) / 14,
      2.851,
      -1.078,
      (w + 0.128) / 14,
      0.18,
      1.149,
      b.cubo,
      0.343,
    );
}

function carro(escena: T.Scene, g: T.Group, b: Taller, t: Tabla) {
  const { pieza: p, cubo, bola } = b;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(PI / 2);
  const w = t.ancho;
  const raíl = new T.Group();
  for (const s of lados) {
    const u = t.x + s * (w / 2 + t.viaje! - 0.134),
      h = t.y - 0.844;
    p(tea, u, h * 0.5, -0.991, 0.142, h, 0.156);
    p(fresno, u, h * 0.5, -0.906, 0.065, h, 0.034);
    p('#8f5942', u, 0.133, -0.994, 0.367, 0.247, 0.283);
    if (h > 1) {
      p(tea, u - s * 0.208, h - 0.198, -0.972, 0.101, 0.696, 0.119, cubo, 0, 0, s * 0.799);
      p('#ffe079', u, h - 0.799, -0.963, 0.192, 0.172, 0.177);
    }
  }
  p('#5e4241', t.x, t.y - 0.809, -0.872, w + 2 * t.viaje!, 0.091, 0.132);
  p('#de9164', t.x, t.y - 0.765, -0.866, w + 2 * t.viaje!, 0.063, 0.149);
  for (const s of lados) {
    const u = t.x + s * (w / 2 + t.viaje!);
    p(tea, u, t.y - 0.742, -0.865, 0.109, 0.412, 0.153);
    p(laton, u, t.y - 0.542, -0.865, 0.151, 0.142, 0.131, bola);
  }
  b.reunir(raíl);
  escena.add(raíl);
  const ruedas = lados.map(s => {
    const rueda = new T.Group();
    rueda.position.set(s * (w / 2 - 0.496), -0.454, -0.033);
    p('#392331', 0, 0, 0, 0.625, 0.625, 0.18, disco);
    p(oro, 0, 0, 0.091, 0.516, 0.516, 0.052, disco);
    p('#803d2a', 0, 0, 0.132, 0.434, 0.434, 0.053, disco);
    for (let i = 0; i < 4; i++) p(fresno, 0, 0, 0.157, 0.046, 0.452, 0.042, cubo, 0, 0, (i * PI) / 4);
    p(hueso, 0, 0, 0.194, 0.134, 0.134, 0.114, disco);
    b.reunir(rueda);
    g.add(rueda);
    return rueda;
  });
  disco.dispose();
  p('#973829', 0, -0.224, -0.674, w, 0.369, 1.477);
  for (const s of lados) {
    p('#d5742f', s * w * 0.301, -0.271, 0.071, 0.481, 0.173, 0.089);
    for (const a of lados) p(hueso, s * w * 0.363, -0.229 + a * 0.06, 0.162, 0.062, 0.243, 0.034, cubo, 0, 0, s * a * 0.689);
  }
  p(tea, 0, -0.414, -0.476, w + 0.102, 0.11, 0.866);
  p(laton, 0, -0.07, -0.666, w + 0.116, 0.136, 1.518);
  p('#ffe8ac', 0, -0.047, 0.113, w + 0.045, 0.071, 0.087);
  p('#deb45d', 0, -0.235, 0.123, 0.241, 0.179, 0.046, bola);
  return ruedas;
}

/** El canto dorado coincide con la altura de aterrizaje. El faldón
 * y los radios giran fuera del plano de los pies del muñeco. */
export function plataformas(escena: T.Scene, j: Domingo) {
  const b = tallerDePiezas();
  const pisos = j.datos.tablas.map((tabla, i) => {
    if (!i) return;
    const g = new T.Group();
    const w = tabla.ancho;
    let ruedas: T.Group[] = [];
    if (tabla.tipo === 'carro') ruedas = carro(escena, g, b, tabla);
    else if (tabla.tipo === 'toldo') {
      const fondo = new T.Group();
      fondo.position.set(tabla.x, 0, -1.521);
      b.pieza('#603c32', 0, tabla.y * 0.5, 0, w - 0.032, tabla.y, 0.417);
      for (const s of lados) {
        b.pieza(fresno, s * (w * 0.5 - 0.147), tabla.y * 0.5, 0.249, 0.133, tabla.y, 0.204);
      }
      const c = lonas[j.ronda];
      b.pieza(c, 0, 0.353, 0.294, w - 0.411, 0.679, 0.279);
      b.pieza(oro, 0, 0.705, 0.337, w - 0.312, 0.087, 0.33);
      if (tabla.y > 1.3)
        for (let k = 0; k < 6; k++) {
          const x = ((k - 2.5) * (w - 0.721)) / 6;
          b.pieza(k % 2 ? '#ff8e1c' : '#d74827', x, 0.832, 0.346, 0.257, 0.261, 0.227, b.bola);
          b.pieza('#7cb244', x + 0.033, 0.941, 0.35, 0.152, 0.073, 0.085, b.bola, 0, 0, 0.728);
        }
      b.reunir(fondo);
      escena.add(fondo);
      toldo(b, w, c);
    } else if (tabla.tipo === 'caja') caja(b, w, tabla.y);
    else balcon(b, w);
    b.reunir(g);
    g.name = 'tarima-' + i;
    escena.add(g);
    return (reducir: boolean) => {
      const x = posicion(tabla, j.t);
      const t = j.t - j.resalto;
      const tela = i === j.brinco && !reducir && t < 0.732;
      g.position.set(x, tabla.y - (tela ? 0.194 * sin(21 * t) * Math.exp(-5.774 * t) : 0), -0.099);
      for (const rueda of ruedas) rueda.rotation.z = reducir ? 0 : -(x - tabla.x) / 0.3125;
    };
  });
  b.cubo.dispose();
  b.bola.dispose();
  return (reducir: boolean) => {
    for (const mover of pisos) mover?.(reducir);
  };
}
