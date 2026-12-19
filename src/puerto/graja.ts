import * as T from 'three';
import { tallerDePiezas } from './piezas';

const { sin, cos, PI } = Math;
const dorso = '#283149',
  noche = '#171a28',
  hollin = '#232030',
  reflejo = '#42577c',
  pecho = '#312e3d';
const pico = '#ff4826',
  bermellon = '#ef281d',
  coral = '#ff7a47',
  pata = '#dc3427';

/** Chova piquirroja adulta. +Z es la dirección del pico. Cada dedo
 * del extremo de las alas es la punta de una primaria larga. */
export function graja() {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const pluma = new T.IcosahedronGeometry(0.5, 1);
  const raiz = new T.Group(),
    cuerpo = new T.Group(),
    cuello = new T.Group(),
    mandibula = new T.Group();
  const pies = new T.Group(),
    cola = new T.Group();
  raiz.rotation.order = 'YXZ';
  raiz.add(cuerpo, pies);
  cuerpo.add(cuello, cola);
  cuello.add(mandibula);

  p(hollin, 0, 0, -0.041, 0.318, 0.316, 0.538, pluma, -0.365);
  p(dorso, 0, 0.057, -0.091, 0.316, 0.245, 0.512, pluma, -0.327);
  p(pecho, 0, -0.006, 0.074, 0.29, 0.298, 0.352, pluma, -0.458);
  p(noche, 0, -0.058, -0.197, 0.186, 0.166, 0.291, pluma, -0.415);
  p(hollin, 0, 0.101, 0.136, 0.204, 0.259, 0.212, pluma, -0.45);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      p(
        i % 2 ? dorso : '#3c3a50',
        s * (0.029 + i * 0.018),
        0.115 - i * 0.016,
        0.219 - i * 0.027,
        0.059,
        0.129,
        0.046,
        pluma,
        0.535,
        0,
        s * 0.199,
      );
    }
    p(hollin, s * 0.071, -0.114, -0.037, 0.091, 0.133, 0.106, pluma, -0.34);
  }
  reunir(cuerpo, false);
  cuello.position.set(0, 0.162, 0.188);
  p('#212336', 0, 0.042, 0.016, 0.249, 0.243, 0.267, pluma, -0.174);
  p(dorso, 0, 0.081, 0.013, 0.224, 0.176, 0.241, pluma);
  p('#334365', 0, 0.116, 0.002, 0.171, 0.112, 0.166, pluma);
  p(hollin, 0, -0.013, 0.064, 0.175, 0.164, 0.174, pluma, 0.241);
  for (const s of [-1, 1]) {
    p(noche, 0.111 * s, 0.061, 0.071, 0.036, 0.091, 0.111, pluma, 0, s * 0.468);
    p('#715039', 0.114 * s, 0.052, 0.082, 0.043, 0.059, 0.062, pluma);
    p('#10121c', 0.12 * s, 0.055, 0.086, 0.049, 0.051, 0.056, pluma);
    p('#fff4d8', 0.137 * s, 0.067, 0.095, 0.013, 0.016, 0.016, pluma);
    p(reflejo, 0.099 * s, 0.093, 0.053, 0.022, 0.021, 0.081, pluma, 0.079, s * 0.412);
  }
  // Tres tramos curvados y una mandíbula corta que abre al reclamar.
  p(pico, 0, 0.042, 0.178, 0.081, 0.059, 0.169, pluma, 0.126);
  p(coral, 0, 0.063, 0.17, 0.036, 0.017, 0.106, pluma, 0.103);
  p(pico, 0, 0.021, 0.258, 0.049, 0.041, 0.107, pluma, 0.382);
  p(bermellon, 0, -0.007, 0.308, 0.027, 0.023, 0.066, pluma, 0.664);
  for (const s of [-1, 1]) p('#841f21', s * 0.031, 0.049, 0.164, 0.012, 0.013, 0.031, pluma, 0.193);
  reunir(cuello, false);
  mandibula.position.set(0, 0.009, 0.12);
  p(bermellon, 0, 0.002, 0.069, 0.061, 0.033, 0.171, pluma, 0.046);
  p('#da231e', 0, -0.007, 0.143, 0.032, 0.019, 0.082, pluma, 0.217);
  reunir(mandibula, false);

  pies.position.set(0, 0.188, -0.037);
  for (const s of [-1, 1]) {
    const x = s * 0.066;
    p(pata, x, -0.045, -0.012, 0.025, 0.113, 0.025, undefined, 0.226);
    p(bermellon, x, -0.134, 0.003, 0.021, 0.097, 0.022, undefined, -0.537);
  }
  reunir(pies, false);
  // Los dedos se doblan bajo la cola después de recoger el tarso.
  const dedos = new T.Group();
  dedos.position.set(0, -0.174, 0.025);
  pies.add(dedos);
  for (const s of [-1, 1]) {
    const x = s * 0.066;
    p(pico, x, 0, 0, 0.034, 0.027, 0.041, pluma);
    for (let k = -1; k <= 1; k++) {
      const a = 0.507 * k,
        z = k ? 0.058 : 0.068;
      p(pico, x + 0.043 * sin(a), -0.006, z - 0.025, 0.016, 0.016, k ? 0.084 : 0.112, undefined, 0, a);
      p('#692a2c', x + 0.087 * sin(a), -0.008, k ? 0.066 : 0.1, 0.014, 0.011, 0.029, undefined, 0, a);
    }
    p(pata, x, -0.006, -0.038, 0.018, 0.016, 0.066, undefined, 0, -0.174 * s);
  }
  reunir(dedos, false);
  cola.position.set(0, -0.082, -0.239);
  for (let k = -4; k <= 4; k++) {
    const l = 0.363 - 0.0021 * k * k;
    p(k % 2 ? noche : dorso, k * 0.023, 0.009 - 0.001 * k * k, -0.455 * l, 0.048, 0.023, l, undefined, 0, -k * 0.041);
    p(k % 2 ? hollin : '#364669', k * 0.029, 0.017 - 0.001 * k * k, -0.684 * l, 0.024, 0.016, 0.106, bola, 0, -k * 0.041);
  }
  reunir(cola, false);
  const alas = [-1, 1].map(s => {
    const lado = new T.Group(),
      brazo = new T.Group(),
      mano = new T.Group();
    lado.position.set(0.13 * s, 0.074, 0.044);
    lado.scale.x = s;
    lado.add(brazo);
    cuerpo.add(lado);
    p(dorso, 0.197, 0.014, -0.051, 0.514, 0.116, 0.242, pluma, 0, -0.076);
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      p(
        i % 2 ? hollin : noche,
        0.023 + 0.381 * u,
        -0.019,
        -0.178 + 0.026 * u,
        0.102,
        0.056,
        0.354 - 0.053 * u,
        pluma,
        0,
        -0.137 - 0.244 * u,
      );
      p(
        i % 2 ? '#374665' : '#2e394f',
        0.053 + 0.328 * u,
        0.016,
        -0.103 + 0.061 * u,
        0.089,
        0.073,
        0.223 - 0.058 * u,
        pluma,
        0,
        -0.152,
      );
      p(i % 2 ? dorso : reflejo, 0.057 + 0.316 * u, 0.048, -0.064 + 0.029 * u, 0.046, 0.023, 0.132, bola, 0, -0.227);
    }
    reunir(brazo, false);
    mano.position.set(0.411, 0.009, 0.017);
    brazo.add(mano);
    for (let k = 0; k < 8; k++) {
      const a = -0.087 + 0.176 * k;
      const l = 0.699 - 0.011 * (k - 2) ** 2;
      const u = 0.026 + 0.447 * l * cos(a),
        v = -0.024 - 0.447 * l * sin(a);
      p(k % 2 ? noche : '#1f2539', u, 0.005 - 0.006 * k, v, l, 0.046, 0.115, pluma, 0, a);
      p(dorso, 0.034 + 0.356 * l * cos(a), 0.018 - 0.006 * k, -0.019 - 0.356 * l * sin(a), 0.779 * l, 0.022, 0.038, bola, 0, a);
    }
    p('#354369', 0.086, 0.024, -0.062, 0.279, 0.075, 0.173, pluma, 0, 0.341);
    reunir(mano, false);
    return { brazo, mano };
  });
  pluma.dispose();
  const superficies: T.Mesh[] = [];
  raiz.traverse(o => {
    if (o instanceof T.Mesh) {
      o.material.roughness = 0.635;
      superficies.push(o);
    }
  });
  const sombra = new T.Mesh(
    new T.CircleGeometry(1, 16),
    new T.MeshBasicMaterial({ color: '#3c2631', depthWrite: false, transparent: true, opacity: 0.327 }),
  );
  sombra.position.y = 0.003;
  sombra.scale.set(0.112, 0.182, 1);
  sombra.rotation.x = -PI / 2;
  raiz.add(sombra);

  function postura(t: number, abrir: number, aleteo: number, freno: number, mirar = 0, voz = 0) {
    const plegar = 1 - abrir,
      aire = abrir * (1 - freno);
    const fase = 2 * PI * 4.283 * t;
    const golpe = aleteo * sin(fase);
    const pecho = 0.289 + plegar * (0.006 * sin(t * 4.87) + voz * 0.017) - 0.016 * aire * golpe;
    cuerpo.position.y = pecho;
    cuerpo.rotation.x = 0.355 * aire - 0.242 * freno - 0.124 * voz + 0.018 * plegar * sin(t * 4.87);
    cuello.rotation.set(-0.203 * voz + 0.044 * plegar * sin(t * 3.25) - 0.218 * aire, mirar, -0.207 * mirar, 'YXZ');
    mandibula.rotation.x = voz * 0.439;
    pies.rotation.x = 1.496 * aire - 0.285 * freno;
    dedos.rotation.x = 1.572 * aire + 0.145 * freno;
    pies.position.z = -0.037 - 0.023 * aire;
    pies.position.y = 0.188 + 0.025 * aire + 0.033 * freno;
    cola.rotation.x = -0.19 + 0.108 * aire + 0.329 * freno + 0.043 * sin(6.31 * t);
    cola.scale.x = 1 + 0.562 * freno + 0.349 * aire * (1 - aleteo);
    for (const { brazo, mano } of alas) {
      brazo.rotation.set(-1.375 * plegar, 1.421 * plegar, abrir * (0.161 + 0.762 * golpe), 'ZYX');
      brazo.scale.set(1 - 0.366 * plegar, 1, 1 - 0.289 * plegar);
      mano.rotation.set(0.103 * plegar, 0.256 * plegar + 0.142 * aire, abrir * (0.434 * aleteo * sin(fase - 0.986) - 0.174));
      mano.scale.set(1 - 0.367 * plegar, 1, 1 - 0.47 * plegar);
    }
    sombra.visible = abrir === 0;
  }
  postura(0, 0, 0, 0);
  return { raiz, superficies, postura, pies, alas, cola, mandibula };
}
