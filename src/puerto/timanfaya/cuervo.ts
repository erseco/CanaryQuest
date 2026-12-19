import * as T from 'three';
import { tallerDePiezas } from '../piezas';
const { cos, sin, PI } = Math;

// Las plumas negras recogen el azul del cielo en el dorso y se vuelven
// violáceas al levantar las cobertoras. El pico mira en sentido +Z.
const azabache = '#1c1c2a',
  sombra = '#191727',
  humo = '#31344c',
  azul = '#465483',
  acero = '#637596',
  morado = '#423b5a',
  pico = '#191e29';
export interface Gesto {
  apertura: number;
  fase: number;
  esfuerzo: number;
  freno: number;
  mirar: number;
  voz: number;
  cabeceo: number;
  alabeo: number;
}

export function cuervo() {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const ovoide = new T.IcosahedronGeometry(0.5, 1);
  const eje = (grupo: T.Group, x: number, y: number, z: number) => {
    const n = new T.Group();
    n.position.set(x, y, z);
    grupo.add(n);
    return n;
  };
  const ave = new T.Group(),
    cuerpo = eje(ave, 0, 0.298, 0),
    cabeza = eje(cuerpo, 0, 0.194, 0.164);
  ave.rotation.order = 'YXZ';
  const mandibula = eje(cabeza, 0, 0.012, 0.124),
    cuello = eje(cabeza, 0, -0.071, 0.073);
  const cola = eje(cuerpo, 0, -0.059, -0.182);
  const piernas = eje(ave, 0, 0.167, -0.025);
  const dedos = eje(piernas, 0, -0.153, 0.016);
  p(azabache, 0, 0.015, -0.031, 0.331, 0.326, 0.56, ovoide, -0.547);
  p(humo, 0, 0.091, -0.057, 0.318, 0.282, 0.547, ovoide, -0.522);
  p('#212637', 0, -0.016, 0.069, 0.318, 0.317, 0.406, ovoide, -0.757);
  p(sombra, 0, 0.073, 0.116, 0.302, 0.277, 0.327, ovoide, -0.562);
  p(azul, 0, 0.143, 0.003, 0.257, 0.152, 0.398, ovoide, -0.461);
  for (const l of [-1, 1]) {
    p(sombra, 0.081 * l, -0.146, -0.015, 0.13, 0.174, 0.146, ovoide, -0.291);
    p(humo, 0.079 * l, -0.119, -0.05, 0.117, 0.154, 0.118, bola, -0.732);
  }
  reunir(cuerpo, false);
  // Nuca alta y pico robusto arqueado por arriba.
  p(humo, 0, 0.052, 0.016, 0.298, 0.283, 0.302, ovoide, -0.3);
  p(azabache, 0, 0.027, 0.077, 0.263, 0.225, 0.238, ovoide, -0.021);
  p('#425471', 0, 0.119, 0.015, 0.254, 0.146, 0.267, ovoide, -0.224);
  p(azul, 0, 0.141, -0.004, 0.177, 0.125, 0.246, ovoide, -0.109);
  p(pico, 0, 0.057, 0.206, 0.149, 0.084, 0.257, ovoide, 0.134);
  p('#383c4b', 0, 0.081, 0.204, 0.082, 0.043, 0.202, ovoide, 0.116);
  p(sombra, 0, 0.031, 0.31, 0.064, 0.043, 0.072, ovoide, 0.352);
  for (const l of [-1, 1]) {
    p('#514b5d', 0.077 * l, 0.037, 0.199, 0.012, 0.013, 0.082, ovoide, 0.066, l * -0.143);
    p('#10121b', 0.048 * l, 0.081, 0.191, 0.021, 0.013, 0.033, bola, 0.212);
    p(sombra, 0.113 * l, 0.048, 0.104, 0.065, 0.09, 0.11, ovoide, 0.279);
    p('#848087', 0.137 * l, 0.055, 0.116, 0.042, 0.063, 0.068, ovoide);
    p('#0d101d', 0.147 * l, 0.056, 0.117, 0.038, 0.057, 0.059, ovoide);
    p('#fff9dc', 0.162 * l, 0.068, 0.126, 0.015, 0.018, 0.018, ovoide);
    p('#566687', 0.131 * l, 0.108, 0.086, 0.038, 0.023, 0.102, ovoide, 0.3, -l * 0.257);
  }
  reunir(cabeza, false);
  p('#302c39', 0, -0.005, 0.084, 0.128, 0.045, 0.214, ovoide, -0.062);
  p('#c66b55', 0, 0.012, 0.068, 0.109, 0.029, 0.151, ovoide);
  p(pico, 0, 0.002, 0.171, 0.062, 0.024, 0.075, ovoide);
  reunir(mandibula, false);
  for (let i = -3; i <= 3; i++) {
    const u = i / 3;
    p(
      i % 2 ? azabache : morado,
      0.099 * u,
      -0.046,
      0.072 - 0.036 * u * u,
      0.055,
      0.185 - 0.047 * Math.abs(u),
      0.062,
      ovoide,
      -0.296,
      -u * 0.14,
      0.215 * u,
    );
    p(humo, 0.094 * u, -0.023, 0.098 - 0.046 * u * u, 0.036, 0.091, 0.022, bola, -0.27, -u * 0.19, 0.237 * u);
  }
  reunir(cuello, false);
  for (const l of [-1, 1]) {
    p('#4c4051', l * 0.073, -0.049, -0.009, 0.033, 0.119, 0.029, cubo, 0.291);
    p('#343047', l * 0.073, -0.121, 0.001, 0.031, 0.095, 0.032, cubo, -0.519);
  }
  reunir(piernas, false);
  for (const l of [-1, 1]) {
    const x = l * 0.073;
    for (let i = -1; i <= 1; i++) {
      p('#494758', x + 0.02 * i, 0.002, 0.043, 0.027, 0.022, 0.105, ovoide, -0.012, i * 0.346);
      p('#222033', x + 0.036 * i, 0.001, 0.091 - 0.008 * i * i, 0.017, 0.024, 0.029, bola, 0.682, i * 0.325);
    }
    p('#36304c', x, -0.002, -0.027, 0.023, 0.026, 0.086, ovoide);
    p('#19182e', x, -0.009, -0.058, 0.012, 0.021, 0.029, bola, -0.528);
  }
  reunir(dedos, false);

  // Rectrices centrales más largas que las de los lados. Tres grupos para
  // poder abrir la cuña para frenar sin deformar las plumas.
  const rectrices = [-1, 0, 1].map(l => {
    const g = eje(cola, l * 0.032, 0, 0);
    for (let j = 0; j < 4; j++) {
      const n = l * 4 + j - 1.5;
      const largo = 0.416 - 0.026 * Math.abs(n);
      const a = -0.046 * n;
      const x = 0.003 * n - largo * 0.5 * sin(a),
        y = 0.014 - 0.005 * Math.abs(n);
      p(j % 2 ? humo : azabache, x, y, -largo * 0.48, 0.066, 0.029, largo, ovoide, 0.05, a);
      p(l ? morado : azul, x, y + 0.015, -largo * 0.45, 0.011, 0.006, largo * 0.747, bola, 0.05, a);
    }
    reunir(g, false);
    return g;
  });
  const alas = [-1, 1].map(l => {
    const raiz = eje(cuerpo, 0.113 * l, 0.065, 0.044);
    raiz.scale.x = l;
    const brazo = eje(raiz, 0, 0, 0);
    const mano = eje(brazo, 0.428, 0.003, 0.035);
    // El borde de ataque es más grueso que las secundarias.
    p(azabache, 0.209, 0, -0.013, 0.544, 0.122, 0.271, ovoide, 0, -0.14);
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        x = 0.022 + u * 0.415;
      const h = 0.186 - 0.054 * u;
      p(i % 2 ? azabache : humo, x, -0.021, -h, 0.092, 0.032, 0.311 - u * 0.054, ovoide, 0, -0.136);
      p(i % 2 ? morado : azul, x, 0.014, -0.085 + 0.048 * u, 0.124, 0.08, 0.242 - 0.019 * u, ovoide, 0, -0.148);
      p(i % 2 ? azul : humo, x, 0.057, -0.003 + 0.041 * u, 0.13, 0.076, 0.183, ovoide, 0, -0.137);
      p(acero, x, 0.09, 0.024 + u * 0.041, 0.053, 0.015, 0.045, bola, 0, -0.117);
    }
    reunir(brazo, false);
    for (let k = 0; k < 10; k++) {
      const a = -0.071 + 0.142 * k,
        largo = 0.552 - 0.0063 * (k - 2) ** 2;
      const x = 0.03 + largo * 0.46 * cos(a),
        z = -0.006 - largo * 0.46 * sin(a);
      const h = 0.019 - k * 0.0043;
      p(k % 2 ? sombra : humo, x, h, z, largo, 0.039, 0.096, ovoide, 0, a);
      p(k % 2 ? morado : azul, x, h + 0.017, z, largo * 0.864, 0.011, 0.011, bola, 0, a);
      p(k % 2 ? azul : humo, x * 0.472, h + 0.027, z * 0.633, 0.257, 0.064, 0.112, ovoide, 0, a);
    }
    p(humo, 0.122, 0.067, 0.042, 0.298, 0.05, 0.106, ovoide, 0, 0.087);
    p(azul, 0.152, 0.087, 0.033, 0.279, 0.044, 0.089, ovoide, 0, 0.085);
    reunir(mano, false);
    return { raiz, brazo, mano };
  });
  const superficies: T.Mesh[] = [];
  ave.traverse(m => {
    if (m instanceof T.Mesh) {
      m.material.roughness = 0.654;
      superficies.push(m);
    }
  });
  const apoyo = new T.Mesh(
    new T.CircleGeometry(1, 20).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#3a1625', opacity: 0.451, transparent: true, depthWrite: false }),
  );
  apoyo.scale.set(0.217, 1, 0.135);
  apoyo.position.set(0, 0.004, -0.02);
  ave.add(apoyo);
  function animar(t: number, s: Gesto) {
    const a = s.apertura,
      cerrada = 1 - a,
      planeo = a * (1 - s.freno);
    const f = s.fase,
      pulso = sin(f) * s.esfuerzo;
    const aire = sin(t * 3.897) * cerrada;
    const lateral = s.alabeo;
    cuerpo.position.y = 0.305 + 0.005 * aire - 0.016 * pulso + 0.017 * s.voz;
    cuerpo.rotation.x = 0.489 * planeo - 0.14 * s.freno + 0.026 * aire - 0.272 * s.cabeceo + 0.126 * s.voz;
    cabeza.rotation.set(
      -0.365 * planeo - 0.314 * s.voz + 0.723 * s.cabeceo + 0.025 * aire,
      s.mirar,
      -0.175 * s.mirar - 0.412 * lateral,
      'YXZ',
    );
    mandibula.rotation.x = 0.537 * s.voz;
    cuello.scale.set(1 + 0.203 * s.voz, 1 + 0.188 * s.voz, 1 + 0.27 * s.voz);
    piernas.rotation.x = 1.285 * planeo + 0.053 * s.freno;
    // Separar las garras del pretil al plegar los dedos y volver a
    // extenderlas justo antes de cargar el peso sobre los tarsos.
    piernas.position.y = 0.167 + 0.039 * planeo + 0.076 * sin(PI * planeo) + 0.008 * s.freno;
    dedos.rotation.x = 1.426 * planeo;
    cola.rotation.x = -0.359 + 0.118 * s.freno + 0.044 * sin(t * 4.531);
    cola.rotation.z = -lateral * 0.357;
    rectrices.forEach((g, i) => (g.rotation.y = (1 - i) * (0.064 * a + 0.339 * s.freno)));
    for (const { raiz, brazo, mano } of alas) {
      const variacion = lateral * raiz.scale.x;
      raiz.position.y = 0.064 - 0.052 * cerrada;
      raiz.rotation.x = -0.341 * cerrada;
      brazo.rotation.set(
        1.456 * cerrada,
        1.493 * cerrada + 0.081 * a,
        a * (0.11 + 0.781 * pulso + 0.105 * variacion + 0.29 * s.freno),
        'ZYX',
      );
      brazo.scale.set(1 - 0.305 * cerrada, 1, 1 - 0.379 * cerrada);
      mano.rotation.set(
        0.144 * cerrada,
        0.155 * cerrada + 0.129 * planeo - 0.215 * s.freno,
        a * (-0.138 + 0.435 * sin(f - 1.021) * s.esfuerzo - 0.16 * variacion),
      );
      mano.scale.set(1 - 0.419 * cerrada, 1, 1 - 0.449 * cerrada);
    }
    apoyo.visible = a === 0;
  }
  return { ave, cuerpo, cabeza, alas, cola, rectrices, superficies, mandibula, animar };
}
