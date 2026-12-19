import * as T from 'three';
import { tallerDePiezas } from './piezas';

/** El carretón de la plaza y las piezas de juego comparten las ruedas,
 * el asa de cobre y el paño de cuadros bajo el queso. */
export function carroQuesos(rayos = 8, tela = '#ab3346') {
  const raiz = new T.Group();
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const eje = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const queso = new T.CylinderGeometry(0.5, 0.5, 1, 28);
  const [sombra, madera, miel] = ['#88513a', '#c47c3d', '#eaac56'];
  const cuerpo = new T.Group();
  for (let i = 0; i < 5; i++) p(madera, 0, 0.276, (i - 2) * 0.145, 0.72, 0.088, 0.14);
  for (const lado of [-1, 1]) {
    p('#582f2c', lado * 0.216, 0.231, 0, 0.09, 0.079, 0.724);
    for (let i = 0; i < 2; i++) {
      const y = 0.341 + i * 0.108;
      p(i ? madera : sombra, lado * 0.36, y, 0, 0.055, 0.094, 0.712);
      p(i ? madera : sombra, 0, y, lado * 0.36, 0.712, 0.094, 0.055);
    }
    for (const s of [-1, 1]) {
      p(miel, lado * 0.35, 0.399, s * 0.35, 0.092, 0.271, 0.092);
      p('#613738', lado * 0.35, 0.536, s * 0.35, 0.061, 0.024, 0.061, eje);
    }
    p('#83462c', lado * 0.244, 0.446, -0.432, 0.064, 0.167, 0.155, undefined, -0.293);
  }
  p('#fcba59', 0, 0.506, -0.514, 0.66, 0.058, 0.058, eje, 0, 0, Math.PI / 2);
  p('#8a462a', 0, 0.506, -0.514, 0.424, 0.066, 0.066, eje, 0, 0, Math.PI / 2);
  p(tela, 0, 0.481, 0, 0.69, 0.048, 0.654);
  for (const s of [-1, 1]) {
    p(tela, s * 0.384, 0.476, 0.022, 0.112, 0.032, 0.354);
    p(tela, s * 0.425, 0.418, 0.022, 0.026, 0.13, 0.354);
    p('#fff4d5', s * 0.439, 0.415, 0.022, 0.011, 0.023, 0.352);
    for (const lado of [-1, 1]) {
      const z = 0.022 + lado * 0.112;
      p('#fff4d5', s * 0.439, 0.422, z, 0.009, 0.139, 0.028);
      p('#fff4d5', s * 0.387, 0.495, z, 0.109, 0.01, 0.028);
    }
  }
  p('#dc8539', 0, 0.592, 0, 0.615, 0.184, 0.615, queso);
  p('#ffda71', 0, 0.607, 0, 0.627, 0.14, 0.627, queso);
  p('#ffdf78', 0, 0.686, 0, 0.58, 0.035, 0.58, queso);
  p('#bf5c22', 0, 0.706, 0, 0.132, 0.013, 0.132, eje);
  for (let i = 0; i < rayos; i++) {
    const a = (i * 2 * Math.PI) / rayos;
    p('#c55c1c', 0.162 * Math.sin(a), 0.704, 0.162 * Math.cos(a), 0.071, 0.019, 0.158, bola, 0, a);
  }
  // Dos hileras de rombos recuerdan la pleita trenzada de la mesa de Rosa.
  const palma = [-1, 1].map(s => new T.BoxGeometry(0.013, 0.084, 0.008).rotateZ(s * 0.873));
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    for (const signo of [-1, 1]) {
      p(
        '#ae612d',
        0.315 * Math.sin(a),
        0.61 + signo * 0.026,
        0.315 * Math.cos(a),
        1,
        1,
        1,
        palma[(i % 2 ? signo : -signo) > 0 ? 1 : 0],
        0,
        a,
      );
    }
  }
  palma.forEach(g => g.dispose());
  reunir(cuerpo);
  raiz.add(cuerpo);
  const ruedas: T.Group[] = [];
  for (const z of [-0.209, 0.209]) p(sombra, 0, 0.137, z, 0.749, 0.062, 0.062, eje, 0, 0, Math.PI / 2);
  reunir(raiz);
  for (const z of [-0.209, 0.209]) {
    for (const x of [-0.338, 0.338]) {
      const r = new T.Group();
      p('#542e2b', 0, 0, 0, 0.274, 0.087, 0.274, eje, 0, 0, Math.PI / 2);
      p('#ab633c', 0, 0, 0, 0.225, 0.091, 0.225, eje, 0, 0, Math.PI / 2);
      for (const a of [0, Math.PI / 3, -Math.PI / 3]) p(miel, 0, 0, 0, 0.097, 0.038, 0.216, undefined, a);
      p('#543037', 0, 0, 0, 0.082, 0.122, 0.082, eje, 0, 0, Math.PI / 2);
      reunir(r);
      r.position.set(x, 0.137, z);
      raiz.add(r);
      ruedas.push(r);
    }
  }
  eje.dispose();
  queso.dispose();
  return { raiz, cuerpo, ruedas };
}

/** Dos recortes del mismo paño, uno en el asa y otro prendido junto a la jamba. */
export function retal() {
  const g = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const rojo = '#ba2342',
    claro = '#fff0c8';
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.05;
    const fondo = 0.018 * Math.sin(i * 2.9);
    const largo = 0.44 + Math.sin(7 * i) * 0.045;
    p(rojo, x, -largo / 2, fondo, 0.051, largo, 0.03);
    for (const v of [0.081, 0.22, 0.337]) p(claro, x, -v, fondo, 0.053, 0.022, 0.038);
    if (i === 1 || i === 3) p(claro, x, -largo / 2, fondo, 0.023, largo, 0.041);
  }
  p('#e45048', 0, 0.01, 0, 0.273, 0.075, 0.072);
  reunir(g);
  return g;
}
