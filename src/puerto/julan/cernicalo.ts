import * as T from 'three';
import { tallerDePiezas } from '../piezas';
const { sin, cos, PI } = Math;

const gris = '#697893',
  plata = '#a0adbf',
  caoba = '#a34c29',
  tierra = '#cc7138',
  crema = '#ffe2a6',
  marfil = '#fff0cc',
  plomo = '#303447',
  sombra = '#202536',
  miel = '#ffb136';

export interface Actitud {
  apertura: number;
  batida: number;
  abanico: number;
  mirar: number;
  buscar: number;
  freno: number;
  voz: number;
}

/** Cernícalo macho. +Z va del hombro al pico. Las cobertoras rojizas
 * se solapan sobre las rémiges que cierran en punta al final del ala. */
export function cernicalo() {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const ovoide = new T.IcosahedronGeometry(0.5, 1);
  const raiz = new T.Group(),
    torax = new T.Group(),
    cabeza = new T.Group(),
    pico = new T.Group(),
    timon = new T.Group(),
    tarso = new T.Group(),
    garras = new T.Group();
  raiz.rotation.order = 'YXZ';
  raiz.add(torax, tarso);
  torax.add(cabeza, timon);
  cabeza.add(pico);
  tarso.add(garras);

  // Dorso, manto y pecho punteado.
  p(caoba, 0, 0.026, -0.036, 0.283, 0.268, 0.469, ovoide, -0.484);
  p(tierra, 0, 0.048, -0.054, 0.256, 0.242, 0.468, ovoide, -0.49);
  p(crema, 0, -0.047, 0.018, 0.254, 0.251, 0.433, ovoide, -0.489);
  p('#eeb980', 0, -0.042, -0.067, 0.226, 0.199, 0.35, ovoide, -0.406);
  p(marfil, 0, 0.021, 0.129, 0.229, 0.244, 0.234, ovoide, -0.388);
  p(gris, 0, -0.076, -0.217, 0.141, 0.111, 0.14, ovoide, -0.489);
  for (const l of [-1, 1]) {
    p('#e6b176', l * 0.071, -0.125, -0.009, 0.095, 0.134, 0.137, ovoide, 0.321);
    p(crema, l * 0.076, -0.146, -0.02, 0.082, 0.107, 0.099, ovoide, -0.54);
    // Los lunares siguen las normales del pecho y la curvatura del
    // manto, también al echar los hombros hacia delante en el planeo.
    const cerca = [0.229, 0.234, 0.224, 0.182, 0.121, 0.054];
    const lejos = [0.201, 0.205, 0.19, 0.129, 0.085, 0.047];
    const dorso = [0.186, 0.19, 0.176, 0.159, 0.14, 0.112];
    for (let i = 0; i < 6; i++) {
      const y = 0.049 - i * 0.041;
      const giro = [-0.39, 0.25, 0.25, 0.97, 0.96, 1.2][i];
      p('#70402c', l * 0.036, y, cerca[i] - 0.002, 0.02, 0.031, 0.015, bola, giro, l * 0.23);
      p('#633524', l * 0.078, y, lejos[i] - 0.002, 0.017, 0.03, 0.017, bola, giro, l * 0.59);
      p('#542e25', l * 0.036, dorso[i] - 0.001, y, 0.028, 0.021, 0.033, bola, -0.485);
    }
  }
  reunir(torax, false);

  // Capucha gris azulada, dos mejillas claras y bigotera. El pico
  // oscuro y ganchudo se cierra sobre la mandíbula más corta.
  cabeza.position.set(0, 0.141, 0.132);
  p(gris, 0, 0.056, 0.016, 0.254, 0.213, 0.256, ovoide);
  p(plata, 0, 0.1, 0.034, 0.22, 0.141, 0.191, ovoide, -0.149);
  p(marfil, 0, 0.009, 0.087, 0.164, 0.161, 0.156, ovoide, -0.246);
  p('#8798b0', 0, 0.104, 0.099, 0.149, 0.084, 0.093, ovoide);
  for (const l of [-1, 1]) {
    p('#ebe3cf', l * 0.083, 0.012, 0.05, 0.097, 0.124, 0.14, ovoide, 0, 0.452 * l);
    p('#4f5267', l * 0.099, 0.057, 0.061, 0.072, 0.089, 0.129, ovoide, 0, l * 0.506);
    p(plomo, l * 0.084, 0.008, 0.102, 0.035, 0.126, 0.041, ovoide, -0.18, 0.216 * l, 0.341 * l);
    p(miel, l * 0.111, 0.063, 0.078, 0.054, 0.072, 0.074, ovoide, -0.004, 0.35 * l);
    p('#492b1e', l * 0.114, 0.062, 0.083, 0.05, 0.061, 0.064, ovoide, -0.04, 0.36 * l);
    p('#141421', l * 0.122, 0.059, 0.089, 0.041, 0.045, 0.055, ovoide, -0.04, 0.36 * l);
    p('#ffffed', l * 0.131, 0.072, 0.102, 0.014, 0.014, 0.014, bola);
    p('#a5b6c1', l * 0.101, 0.098, 0.072, 0.039, 0.023, 0.104, ovoide, 0.129, 0.504 * l);
    for (let j = 0; j < 3; j++)
      p('#515970', l * (0.078 + 0.004 * j), 0.097 - j * 0.02, -0.055, 0.019, 0.012, 0.054, bola, 0.38, 0.24 * l);
  }
  p(miel, 0, 0.051, 0.157, 0.089, 0.051, 0.088, ovoide, 0.071);
  for (const l of [-1, 1]) p('#5e3520', l * 0.029, 0.061, 0.176, 0.015, 0.013, 0.021, ovoide);
  p(sombra, 0, 0.049, 0.189, 0.064, 0.043, 0.067, ovoide, 0.239);
  p('#131a26', 0, 0.027, 0.204, 0.036, 0.055, 0.03, ovoide, -0.253);
  reunir(cabeza, false);
  pico.position.set(0, 0.017, 0.127);
  p('#e8a03c', 0, 0.004, 0.03, 0.067, 0.028, 0.078, ovoide, -0.124);
  p(plomo, 0, 0.006, 0.056, 0.041, 0.029, 0.057, ovoide, -0.197);
  reunir(pico, false);

  tarso.position.set(0, 0.166, -0.026);
  for (const l of [-1, 1]) {
    const x = l * 0.061;
    p('#eda838', x, -0.043, -0.004, 0.026, 0.099, 0.025, cubo, 0.337);
    p(miel, x, -0.116, 0.005, 0.023, 0.089, 0.025, cubo, -0.58);
  }
  reunir(tarso, false);
  garras.position.set(0, -0.15, 0.027);
  for (const l of [-1, 1]) {
    const x = l * 0.061;
    p('#fecd46', x, 0.006, 0, 0.037, 0.031, 0.048, ovoide);
    for (let i = -1; i < 2; i++) {
      p(miel, x + i * 0.018, 0, 0.034, 0.019, 0.022, 0.079, ovoide, 0.054, 0.371 * i);
      p('#34303a', x + i * 0.031, -0.003, 0.071 - 0.012 * i * i, 0.012, 0.019, 0.023, bola, 0.522, 0.332 * i);
    }
    p('#c7782d', x, -0.001, -0.034, 0.022, 0.02, 0.062, ovoide);
    p(plomo, x, -0.004, -0.062, 0.014, 0.018, 0.023, bola, 0.31);
  }
  reunir(garras, false);

  // Cada rectriz tiene un eje de giro propio. La banda negra
  // y la terminación clara siguen el borde del abanico al desplegarse.
  timon.position.set(0, -0.071, -0.144);
  const plumas = Array.from({ length: 12 }, (_, k) => {
    const i = Math.abs(k - 5.5) - 0.5;
    const pluma = new T.Group(),
      largo = 0.424 - 0.0018 * i * i;
    const x = (k - 5.5) * 0.008;
    p(i % 2 ? gris : plata, x, 0, -0.43 * largo, 0.079, 0.023, 0.869 * largo, cubo);
    p(plomo, x, 0, -0.873 * largo, 0.078, 0.024, 0.165 * largo, cubo);
    p(marfil, x, 0.0003, -0.964 * largo, 0.076, 0.022, 0.082 * largo, ovoide);
    p('#586076', x, 0.012, -0.412 * largo, 0.011, 0.008, 0.71 * largo, bola);
    reunir(pluma, false);
    pluma.position.y = 0.019 - 0.0048 * i;
    timon.add(pluma);
    return pluma;
  });
  const alas = [-1, 1].map(s => {
    const ala = new T.Group(),
      brazo = new T.Group(),
      mano = new T.Group();
    ala.scale.x = s;
    ala.position.set(0.103 * s, 0.056, 0.053);
    torax.add(ala);
    ala.add(brazo);
    p(caoba, 0.164, 0.013, -0.024, 0.429, 0.083, 0.22, ovoide, 0, -0.18);
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      p(
        i % 2 ? '#664537' : '#875343',
        0.045 + 0.291 * u,
        -0.014,
        -0.141 + 0.053 * u,
        0.087,
        0.036,
        0.272 - 0.031 * u,
        ovoide,
        0,
        -0.218,
      );
      p('#ebc899', 0.045 + 0.291 * u, -0.033, -0.131 + 0.061 * u, 0.073, 0.02, 0.22 - 0.053 * u, bola, 0, -0.178);
      p('#8c5445', 0.045 + 0.291 * u, -0.042, -0.16 + 0.061 * u, 0.052, 0.014, 0.025, bola);
      p(i % 2 ? caoba : tierra, 0.036 + 0.292 * u, 0.021, -0.078 + 0.048 * u, 0.092, 0.073, 0.229 - 0.043 * u, ovoide, 0, -0.195);
      p('#562e25', 0.028 + 0.294 * u, 0.057, -0.081 + 0.05 * u, 0.028, 0.018, 0.046, bola, -0.154, 0.013);
      p('#a9552e', 0.034 + 0.297 * u, 0.038, 0.024 + 0.042 * u, 0.099, 0.063, 0.133, ovoide, -0.148);
      p('#572c22', 0.044 + 0.297 * u, 0.067, 0.024 + 0.046 * u, 0.026, 0.014, 0.032, bola);
    }
    reunir(brazo, false);
    mano.position.set(0.342, 0.009, 0.035);
    brazo.add(mano);
    for (let k = 0; k < 9; k++) {
      const a = -0.026 + 0.153 * k;
      const largo = 0.462 - 0.0069 * (k - 2) ** 2;
      const dy = 0.013 - 0.0047 * k,
        x = 0.013 + largo * 0.45 * cos(a),
        z = -0.013 - largo * 0.45 * sin(a);
      p(k % 2 ? plomo : '#423641', x, dy, z, largo, 0.039, 0.096, ovoide, 0, a);
      p(k % 2 ? '#6d5050' : '#55413c', x * 0.713, dy + 0.012, z * 0.693, largo * 0.581, 0.028, 0.062, bola, 0, a);
      p('#c29172', x * 0.788, dy - 0.015, z * 0.781, largo * 0.589, 0.019, 0.081, bola, 0, a);
      for (let j = 0; j < 2; j++) {
        const f = 0.58 + j * 0.334;
        p('#563932', x * f, dy - 0.023, z * f, 0.024, 0.016, 0.073, bola, 0, a);
      }
    }
    p(caoba, 0.086, 0.029, -0.039, 0.264, 0.063, 0.137, ovoide, 0, 0.387);
    p('#ca713e', 0.117, 0.043, -0.021, 0.247, 0.037, 0.089, ovoide, 0, 0.321);
    p(plomo, 0.102, 0.061, -0.024, 0.04, 0.021, 0.033, bola);
    reunir(mano, false);
    return { ala, brazo, mano };
  });
  ovoide.dispose();
  const superficies: T.Mesh[] = [];
  raiz.traverse(o => {
    if (o instanceof T.Mesh) {
      o.material.roughness = 0.738;
      superficies.push(o);
    }
  });
  const apoyo = new T.Mesh(
    new T.CircleGeometry(1, 20).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#382131', transparent: true, opacity: 0.367, depthWrite: false }),
  );
  apoyo.position.set(-0.018, 0.004, -0.027);
  apoyo.scale.set(0.181, 1, 0.115);
  raiz.add(apoyo);
  function colocar(t: number, actitud: Actitud) {
    const { apertura: a, batida, abanico, mirar, buscar, freno, voz } = actitud;
    const plegada = 1 - a,
      rapido = a * (1 - freno);
    const fase = 2 * PI * 5.176 * t;
    const pulso = batida * sin(fase);
    const respirar = plegada * sin(t * 4.257);
    const subir = 0.016 * pulso + 0.027 * freno;
    torax.position.y = 0.274 + 0.006 * respirar + 0.012 * voz - subir;
    torax.rotation.x = 0.454 * rapido - 0.175 * freno - 0.124 * voz + 0.02 * respirar - 0.288 * buscar;
    cabeza.rotation.set(-0.168 * voz - 0.321 * rapido + 0.802 * buscar + 0.049 * respirar, mirar, -0.112 * mirar, 'YXZ');
    // La cabeza apenas oscila durante el cernido.
    cabeza.position.y = 0.141 + buscar * subir;
    pico.rotation.x = 0.506 * voz;
    tarso.rotation.x = 1.513 * rapido - 0.166 * freno;
    tarso.position.y = 0.166 + 0.031 * rapido + 0.052 * freno;
    garras.rotation.x = 1.491 * rapido + 0.318 * freno;
    timon.rotation.x = -0.347 - 0.261 * buscar - 0.065 * freno + 0.04 * sin(3.43 * t);
    for (let i = 0; i < plumas.length; i++) plumas[i].rotation.y = -(i - 5.5) * (0.014 + 0.023 * a + 0.139 * abanico);
    for (const { ala, brazo, mano } of alas) {
      ala.rotation.x = -0.257 * plegada;
      ala.position.y = 0.056 - 0.044 * plegada;
      brazo.rotation.set(1.577 * plegada, 1.554 * plegada - 0.118 * buscar, a * (0.138 + 0.683 * pulso + 0.14 * buscar), 'ZYX');
      brazo.scale.set(1 - 0.216 * plegada, 1, 1 - 0.414 * plegada);
      mano.rotation.set(
        0.072 * plegada,
        0.048 * plegada + 0.24 * rapido - 0.212 * buscar,
        a * (-0.175 + 0.397 * batida * sin(fase - 0.938) + 0.059 * buscar),
      );
      mano.scale.set(1 - 0.326 * plegada, 1, 1 - 0.528 * plegada);
    }
    apoyo.visible = a === 0;
  }
  colocar(0, { apertura: 0, batida: 0, abanico: 0, mirar: 0, buscar: 0, freno: 0, voz: 0 });
  return { raiz, torax, cabeza, timon, plumas, alas, tarso, superficies, colocar };
}
