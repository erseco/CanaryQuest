import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const cal = '#fff6db',
  tea = '#743720',
  cristal = '#285450',
  teja = '#b74825',
  hierro = '#333243';
const rojo = '#aa4736',
  cielo = '#6cb4a8',
  piedra = '#726865',
  dorado = '#f1a631';
const { PI, sin, cos } = Math;

function papel(c: T.Shape, fondo: number) {
  return new T.ExtrudeGeometry(c, { depth: fondo, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -fondo / 2);
}

function arco(w: number, alto: number, d: number) {
  const c = new T.Shape();
  c.moveTo(-w / 2, 0);
  c.lineTo(w / 2, 0);
  c.lineTo(w / 2, alto);
  c.absarc(0, alto, w / 2, 0, PI, false);
  c.closePath();
  return papel(c, d);
}

/** Las fachadas tienen una pestaña pegada al papel. Se abaten por
 * separado para pasar de una escena a otra sin atravesar el lomo. */
export function figuras(pagina: number, espacio: number) {
  const grupo = new T.Group();
  const t = tallerDePiezas(),
    p = t.pieza;
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const recortes: T.Group[] = [];
  function pegar(x: number, z: number) {
    const pie = new T.Group();
    pie.position.set(x, 0.014, z + Math.round(z / 2.042) * espacio);
    t.reunir(pie);
    recortes.push(pie);
    grupo.add(pie);
  }
  function arbol(x: number, z: number, grande: boolean) {
    p('#e9c78e', x, 0.084, z, 0.55, 0.155, 0.56);
    p(tea, x, 0.457, z, 0.119, 0.786, 0.117, cilindro);
    for (let k = 0; k < 6; k++) {
      const r = grande ? 0.719 : 0.46;
      const a = k * 2.35;
      p(
        ['#417743', '#739436', '#9ab037'][k % 3],
        x + r * 0.329 * sin(a),
        0.638 + k * 0.089,
        z + r * 0.272 * cos(a),
        r,
        r * 1.124,
        r,
        t.bola,
        0,
        a,
      );
    }
  }
  function jardinera(x: number, z: number) {
    p('#cd6737', x, 0.153, z, 0.412, 0.306, 0.412, cilindro);
    p('#f49c5a', x, 0.264, z, 0.482, 0.091, 0.482, cilindro);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.771;
      const u = x + 0.199 * sin(a),
        v = z + 0.194 * cos(a);
      p(k % 2 ? '#7c9b36' : '#407747', u, 0.397, v, 0.178, 0.176, 0.324, t.bola, 0.389, a);
      if (k % 2) p(k % 3 ? '#ed4056' : '#ffe250', u, 0.529, v, 0.181, 0.168, 0.183, t.bola);
    }
  }

  function banco() {
    for (let i = 0; i < 3; i++) {
      p('#bc663b', 0, 0.217, 0.096 - i * 0.093, 1.343, 0.061, 0.081);
      p('#aa5133', 0, 0.337 + i * 0.106, -0.109 - i * 0.029, 1.341, 0.074, 0.063);
    }
    for (const s of [-1, 1]) {
      p(hierro, 0.5 * s, 0.126, 0, 0.113, 0.229, 0.228);
      p(tea, 0.5 * s, 0.395, -0.183, 0.076, 0.441, 0.083, undefined, -0.24);
    }
  }
  function alero(w: number, h: number, z: number) {
    for (const s of [-1, 1]) {
      p(teja, 0, h, z + s * 0.181, w, 0.073, 0.467, undefined, 0.59 * s);
      for (let i = 0; i <= 12; i++)
        p(
          i % 3 ? '#d76531' : '#e07443',
          (i / 12 - 0.5) * (w - 0.078),
          h + 0.041,
          z + s * 0.181,
          0.078,
          0.492,
          0.083,
          cilindro,
          PI / 2 + s * 0.59,
        );
    }
    p('#ed9651', 0, h + 0.151, z, 0.121, w, 0.126, cilindro, 0, 0, PI / 2);
  }

  function balcon(x: number, y: number, ancho: number, color: string) {
    p(cal, x, y, 0.211, ancho + 0.061, 0.068, 0.363);
    p(color, x, y + 0.217, 0.361, ancho, 0.044, 0.057);
    const n = Math.floor(ancho / 0.119);
    for (let i = 0; i <= n; i++) p(color, x + (i / n - 0.5) * ancho, y + 0.108, 0.361, 0.042, 0.212, 0.038);
  }

  if (pagina === 0) {
    // Cuatro huecos y el balcón de los dos vanos centrales del Casino.
    p(cal, 0, 0.689, -0.119, 3.713, 1.365, 0.377);
    for (const y of [0.097, 0.714, 1.374]) p(rojo, 0, y, 0.061, 3.79, 0.088, 0.141);
    const recuadro = arco(0.463, 0.299, 0.085),
      cristalera = arco(0.364, 0.313, 0.076);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.917;
      for (const y of [0.038, 0.777]) {
        p(tea, x, y, 0.108, 1, 1, 1, recuadro);
        p(cristal, x, y, 0.152, 1, 1, 1, cristalera);
        p('#d07e49', x, y + 0.224, 0.194, 0.041, 0.457, 0.032);
        p('#d07e49', x, y + 0.347, 0.194, 0.36, 0.037, 0.035);
      }
    }
    recuadro.dispose();
    cristalera.dispose();
    for (let i = -2; i <= 2; i++) p(rojo, i * 0.903, 0.707, 0.11, 0.121, 1.318, 0.098);
    balcon(0, 0.731, 1.71, cal);
    for (const s of [-1, 1]) balcon(1.372 * s, 0.731, 0.649, cal);
    p(cal, 0, 1.592, 0.095, 3.777, 0.066, 0.133);
    for (let i = -12; i <= 12; i++) p(cal, i * 0.151, 1.495, 0.09, 0.067, 0.193, 0.107);
    jardinera(-1.748, 0.412);
    jardinera(1.744, 0.423);
    pegar(-2.31, -1.953);

    banco();
    for (const s of [-1, 1]) p(tea, 0.694 * s, 0.493, -0.032, 0.106, 0.981, 0.131);
    alero(1.775, 1.028, -0.081);
    pegar(1.33, -1.704);
    arbol(0, 0, false);
    pegar(0.419, -2.566);

    p('#177d91', 0, 0.617, -0.051, 1.098, 1.069, 0.265);
    p('#54312f', 0, 0.61, 0.095, 0.935, 0.829, 0.075);
    for (const y of [0.217, 0.613]) {
      for (let i = 0; i < 7; i++) {
        const h = 0.25 + 0.086 * sin(i * 2.3 + y);
        p([cielo, dorado, cal, rojo][i % 4], (i - 3) * 0.127, y + h / 2, 0.187, 0.105, h, 0.116);
      }
      p('#f1a033', 0, y, 0.182, 1.166, 0.071, 0.28);
    }
    alero(1.396, 1.187, 0);
    jardinera(-0.74, 0.29);
    pegar(3.393, 2.573);
  }

  if (pagina === 1) {
    for (let i = 0; i < 3; i++) {
      const color = ['#20715e', '#424e6b', '#994332'][i];
      const h = [1.323, 1.676, 1.462][i];
      p([cal, '#fab090', '#e5d697'][i], 0, h / 2, -0.175, 1.268, h, 0.508);
      p(piedra, 0, 0.127, 0.063, 1.299, 0.245, 0.113);
      for (const s of [-1, 1]) {
        const x = s * 0.302;
        for (const y of [0.325, h - 0.372]) {
          p(color, x, y, 0.097, 0.396, 0.551, 0.095);
          p('#a5d6cd', x, y + 0.086, 0.155, 0.281, 0.267, 0.029);
          p(color, x, y + 0.086, 0.173, 0.04, 0.281, 0.025);
          p(cal, x, y + 0.304, 0.123, 0.45, 0.061, 0.157);
        }
      }
      balcon(0, h - 0.595, 1.071, i === 2 ? cal : hierro);
      if (i === 2) alero(1.364, h + 0.058, -0.098);
      else {
        p(cal, 0, h, 0.06, 1.316, 0.072, 0.176);
        p(color, 0, h + 0.063, 0.098, 1.312, 0.053, 0.144);
      }
      if (i !== 1) jardinera(i === 0 ? -0.538 : 0.578, 0.333);
      pegar(1.04 + 1.285 * i, -1.724 - 0.172 * i);
    }
    arbol(0, 0, true);
    jardinera(0.536, 0.166);
    pegar(3.233, 0.217);
    banco();
    jardinera(0.806, 0.163);
    arbol(-0.641, -0.394, false);
    pegar(-1.272, 2.573);
  }

  if (pagina === 2) {
    const forma = new T.Shape();
    forma.moveTo(-0.85, 0);
    forma.lineTo(0.85, 0);
    forma.lineTo(0.85, 1.193);
    forma.bezierCurveTo(0.577, 1.194, 0.151, 1.571, 0, 1.564);
    forma.bezierCurveTo(-0.151, 1.571, -0.577, 1.194, -0.85, 1.193);
    forma.closePath();
    const muro = papel(forma, 0.195);
    p(cal, 0, 0, 0, 1, 1, 1, muro);
    muro.dispose();
    p(cal, 0, 0.544, -0.512, 1.561, 1.081, 0.948);
    p(piedra, 0, 0.154, 0.11, 1.69, 0.283, 0.041);
    for (const s of [-1, 1]) {
      p(teja, s * 0.416, 1.261, -0.51, 0.967, 0.099, 1.068, undefined, 0, 0, -0.419 * s);
      for (let i = 0; i < 7; i++) p(i % 2 ? '#988d86' : piedra, s * 0.794, 0.085 + i * 0.166, 0.127, 0.139, 0.157, 0.075);
    }
    const jambas = arco(0.782, 0.613, 0.065),
      puerta = arco(0.576, 0.611, 0.037);
    p(piedra, 0, 0, 0.15, 1, 1, 1, jambas);
    p(tea, 0, 0, 0.193, 1, 1, 1, puerta);
    jambas.dispose();
    puerta.dispose();
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p('#a46036', s * 0.136, 0.127 + 0.214 * k, 0.22, 0.194, 0.167, 0.035);
    jardinera(-0.785, 0.272);
    pegar(1.127, -1.654);

    // Hueco transitable bajo la torre. La cúpula y la campana
    // se alzan por encima del recorte de las dos enjutas.
    for (const s of [-1, 1]) {
      p(cal, s * 0.643, 0.558, 0, 0.266, 1.093, 0.382);
      for (let k = 0; k < 5; k++) p(k % 2 ? '#883c31' : '#9d4b37', s * 0.643, 0.113 + 0.214 * k, 0, 0.286, 0.197, 0.421);
    }
    const vano = new T.Shape();
    vano.moveTo(-0.782, 1.063);
    vano.lineTo(-0.498, 1.063);
    vano.absarc(0, 1.063, 0.498, PI, 0, true);
    vano.lineTo(0.782, 1.063);
    vano.lineTo(0.782, 1.652);
    vano.lineTo(-0.782, 1.652);
    vano.closePath();
    const vano3 = papel(vano, 0.391);
    p(cal, 0, 0, 0, 1, 1, 1, vano3);
    vano3.dispose();
    for (let i = 0; i < 11; i++) {
      const a = (PI * (i + 0.5)) / 11;
      p('#704036', 0.547 * cos(a), 1.061 + 0.547 * sin(a), 0.193, 0.112, 0.149, 0.11, undefined, 0, 0, a);
    }
    p('#ebd8b8', 0, 1.663, 0, 1.641, 0.091, 0.592);
    p(cal, 0, 1.824, 0, 0.689, 0.288, 0.623);
    for (const s of [-1, 1]) {
      p('#97503b', 0.309 * s, 1.824, 0, 0.109, 0.295, 0.652);
      p(cal, s * 0.207, 2.13, 0, 0.084, 0.378, 0.402);
    }
    p(teja, 0, 1.971, 0, 0.771, 0.069, 0.688);
    p(dorado, 0, 2.156, 0.061, 0.271, 0.318, 0.269, t.bola);
    p(dorado, 0, 2.046, 0.062, 0.326, 0.055, 0.336, cilindro);
    p(cal, 0, 2.306, 0, 0.651, 0.096, 0.635, cilindro);
    p('#db9253', 0, 2.331, 0, 0.617, 0.445, 0.617, t.bola);
    p(hierro, 0, 2.638, 0, 0.039, 0.31, 0.037);
    p(hierro, 0, 2.679, 0, 0.218, 0.038, 0.032);
    pegar(3.339, -1.942);

    banco();
    jardinera(0.917, 0.154);
    jardinera(-0.831, -0.121);
    pegar(3.313, 2.461);
  }
  cilindro.dispose();
  function abrir(u: number) {
    for (const pie of recortes) {
      pie.scale.y = Math.max(0.004, u);
      pie.rotation.x = (1 - u) * 0.946 - 0.221;
    }
  }
  abrir(1);
  return { grupo, abrir };
}
