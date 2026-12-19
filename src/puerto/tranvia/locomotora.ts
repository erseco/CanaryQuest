import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Tranvia } from '../../sistemas/Tranvia';

const { PI, sin, cos } = Math;
const grafito = '#243140',
  carbon = '#19202e',
  hierro = '#435361',
  oro = '#eab354',
  laton = '#b97738',
  rojo = '#b23822',
  crema = '#ffdf95';
const RADIO = 0.346,
  CARRIL = 0.071,
  CIGUENAL = 0.201,
  ENTRE = 1.647,
  PRIMERO = -1.173;
const RIEL = 0.54;
const Q = PI / 2;

/** El tope delantero coincide con x=0. Las dos manivelas de cada lado
 * tienen el mismo calado. Un cuarto de vuelta separa un costado del otro. */
export function locomotora() {
  const g = new T.Group();
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 18);
  const campana = new T.CylinderGeometry(0.46, 0.29, 1, 14);
  const esfera = new T.IcosahedronGeometry(0.5, 1);
  const rueda = new T.Group(),
    biela = new T.Group();
  const ruedaCoche = new T.Group();
  const ejes: T.Group[] = [];
  for (const madera of [false, true]) {
    const r = madera ? 0.276 : RADIO,
      color = madera ? hierro : rojo;
    p(carbon, 0, 0, 0, 0.129, 1.144, 0.129, tubo, Q);
    for (const s of [-1, 1]) {
      const z = s * RIEL;
      p(carbon, 0, 0, z, 2 * r, 0.127, 2 * r, tubo, Q);
      p(hierro, 0, 0, z + s * 0.068, 2 * r - 0.044, 0.037, 2 * r - 0.044, tubo, Q);
      p(grafito, 0, 0, z + s * 0.088, 2 * r - 0.099, 0.024, 2 * r - 0.099, tubo, Q);
      for (let k = 0; k < 6; k++) p(color, 0, 0, z + s * 0.104, 2 * r - 0.077, 0.049, 0.043, cubo, 0, 0, (k * PI) / 6);
      p(color, 0, 0, z + s * 0.124, 0.198, 0.064, 0.198, tubo, Q);
      p(madera ? carbon : oro, 0, 0, z + s * 0.161, 0.113, 0.044, 0.113, tubo, Q);
      if (!madera) {
        const a = s < 0 ? Q : 0;
        p(laton, 0.107 * cos(a), 0.107 * sin(a), z + s * 0.14, 0.257, 0.131, 0.086, cubo, 0, 0, a);
        p(crema, CIGUENAL * cos(a), CIGUENAL * sin(a), z + s * 0.175, 0.115, 0.084, 0.115, tubo, Q);
      }
    }
    reunir(madera ? ruedaCoche : rueda);
  }
  for (const x of [PRIMERO, PRIMERO - ENTRE]) {
    const eje = rueda.clone();
    eje.position.set(x, CARRIL + RADIO, 0);
    g.add(eje);
    ejes.push(eje);
  }
  // Pareja de bielas planas que siguen el centro de los bulones.
  p('#d2b88a', -ENTRE / 2, 0, 0, ENTRE, 0.073, 0.066);
  for (const x of [0, -ENTRE]) {
    p('#b2a689', x, 0, 0, 0.166, 0.101, 0.166, tubo, Q);
    p(grafito, x, 0, 0.063, 0.078, 0.054, 0.078, tubo, Q);
  }
  reunir(biela);
  const lado = biela.clone();
  lado.scale.z = -1;
  g.add(biela, lado);

  // Bastidor, parachoques y cajas de agua.
  p(carbon, -2.066, 0.639, 0, 3.717, 0.326, 1.183);
  p(rojo, -2.056, 0.798, 0, 3.758, 0.211, 1.498);
  p(grafito, -2.019, 0.94, 0, 3.938, 0.145, 1.687);
  p(oro, -2.031, 1.022, 0, 3.957, 0.034, 1.707);
  for (const x of [-0.173, -3.872]) {
    p(rojo, x, 0.627, 0, 0.196, 0.396, 1.656);
    for (const z of [-0.498, 0.498]) {
      p(carbon, x, 0.649, z, 0.191, 0.328, 0.191, tubo, 0, 0, Q);
      p(hierro, x > -1 ? -0.039 : -4.023, 0.649, z, 0.244, 0.09, 0.244, tubo, 0, 0, Q);
    }
  }
  // Caldera horizontal, aros, tapa con volante y lámpara al frente.
  const caldera = (color: string, x: number, radio: number, ancho: number) =>
    p(color, x, 1.486, 0, radio, ancho, radio, tubo, 0, 0, Q);
  caldera(grafito, -1.506, 1.037, 2.369);
  for (const x of [-0.649, -1.167, -1.903, -2.37]) caldera(x === -0.649 ? oro : laton, x, 1.055, 0.067);
  caldera(carbon, -0.352, 1.135, 0.418);
  caldera(hierro, -0.132, 1.055, 0.052);
  caldera(carbon, -0.104, 0.943, 0.042);
  caldera(laton, -0.068, 0.173, 0.089);
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    p(oro, -0.069, 1.486 + sin(a) * 0.416, 0.416 * cos(a), 0.057, 0.059, 0.059, bola);
  }
  p(oro, -0.014, 1.486, 0, 0.049, 0.496, 0.04, cubo, 0.679);
  p(grafito, -0.228, 2.165, 0, 0.25, 0.34, 0.255);
  p(laton, -0.232, 2.213, 0, 0.345, 0.337, 0.345, tubo, 0, 0, Q);
  p('#fff19e', -0.063, 2.213, 0, 0.265, 0.068, 0.265, tubo, 0, 0, Q);
  p('#fff9ce', -0.041, 2.213, 0, 0.059, 0.141, 0.141, bola);

  // Chimenea de boca ensanchada, domo de latón y silbato.
  p(carbon, -0.674, 2.322, 0, 0.282, 1.149, 0.282, tubo);
  p(hierro, -0.674, 2.043, 0, 0.44, 0.177, 0.44, tubo);
  p(carbon, -0.674, 2.836, 0, 0.626, 0.44, 0.626, campana);
  p(oro, -0.674, 3.043, 0, 0.589, 0.093, 0.589, tubo);
  p(carbon, -0.674, 3.096, 0, 0.529, 0.042, 0.529, tubo);
  p(laton, -1.528, 2.134, 0, 0.537, 0.416, 0.537, tubo);
  p(oro, -1.528, 2.319, 0, 0.548, 0.296, 0.548, esfera);
  p(oro, -1.528, 2.052, 0, 0.631, 0.076, 0.631, tubo);
  p(oro, -2.128, 2.185, 0, 0.136, 0.486, 0.136, tubo);
  p(laton, -2.128, 2.396, 0, 0.203, 0.093, 0.203, tubo);

  for (const s of [-1, 1]) {
    const z = s * 0.64;
    p('#21444a', -1.773, 1.296, z, 1.537, 0.527, 0.292);
    for (const h of [1.078, 1.512]) p(laton, -1.77, h, z + s * 0.151, 1.435, 0.032, 0.031);
    p(oro, -1.781, 1.305, z + s * 0.168, 0.357, 0.169, 0.034, esfera);
    p(hierro, -0.668, 0.662, z + s * 0.086, 0.551, 0.24, 0.212);
    p(laton, -0.413, 0.661, z + s * 0.087, 0.246, 0.06, 0.244, tubo, 0, 0, Q);
    p(oro, -1.151, 1.714, z, 1.647, 0.055, 0.055);
    for (const x of [-0.543, -1.733]) p(oro, x, 1.636, z, 0.057, 0.161, 0.059);
    // Ventanas abiertas a ambos lados de la cabina.
    p('#163537', -3.177, 1.432, z + s * 0.096, 1.337, 0.859, 0.117);
    for (const h of [1.114, 1.764, 2.558]) p(oro, -3.179, h, z + s * 0.164, 1.357, 0.049, 0.035);
    for (const x of [-3.759, -2.56]) p('#1c383f', x, 2.087, z + s * 0.104, 0.173, 1.112, 0.137);
    p(oro, -3.174, 1.424, z + s * 0.151, 0.439, 0.271, 0.119, esfera);
    p(grafito, -3.15, 0.823, z + s * 0.266, 1.075, 0.076, 0.233);
  }
  p('#21444a', -3.779, 1.74, 0, 0.128, 1.397, 1.376);
  p(grafito, -2.592, 2.022, 0, 0.155, 0.223, 1.468);
  p(hierro, -3.186, 2.716, 0, 1.652, 0.192, 1.781);
  p(carbon, -3.191, 2.797, 0, 1.788, 0.087, 1.898);
  p(oro, -3.205, 2.835, 0, 1.804, 0.048, 1.933);
  p(grafito, -3.169, 2.919, 0, 1.466, 0.143, 1.732);
  reunir(g);

  // El maquinista se asoma por la ventanilla de estribor.
  function viajero(x: number, z: number, camisa: string, piel: string, gorra = false, s = -1) {
    p(camisa, x, 1.759, z, 0.426, 0.57, 0.327, esfera);
    p(crema, x, 1.976, z, 0.211, 0.116, 0.243);
    p(piel, x, 2.104, z, 0.363, 0.357, 0.351, esfera);
    p('#4c2b21', x, 2.224, z - 0.025 * s, 0.392, 0.216, 0.372, esfera);
    for (const du of [-0.073, 0.065]) {
      p(carbon, x + du, 2.109, z + 0.157 * s, 0.038, 0.053, 0.024);
      p(piel, x + du * 2.293, 2.063, z, 0.057, 0.091, 0.092, bola);
    }
    p('#944832', x, 2.039, z + 0.154 * s, 0.08, 0.023, 0.024);
    if (gorra) {
      const t = camisa === carbon ? carbon : '#dca255';
      p(t, x, 2.313, z, 0.431, 0.174, 0.412, tubo);
      p(t, x, 2.252, z + 0.061 * s, 0.526, 0.063, 0.527, tubo);
      p(camisa === carbon ? oro : '#a94d39', x, 2.281, z, 0.439, 0.049, 0.428, tubo);
    }
  }
  viajero(-3.088, 0.578, carbon, '#b97148', true, 1);
  p('#21444a', -3.13, 1.826, 0.772, 0.541, 0.139, 0.144);
  p('#d7925b', -2.893, 1.845, 0.812, 0.166, 0.133, 0.182, esfera);
  reunir(g);

  // Tres coches de balconcillo con bancos de madera y un lucernario.
  for (let i = 0; i < 3; i++) {
    const x = -6.414 - 4.674 * i;
    const friso = i === 1 ? '#356557' : '#913722';
    for (const u of [-1.208, 1.208]) {
      const eje = ruedaCoche.clone();
      eje.position.set(x + u, CARRIL + 0.276, 0);
      g.add(eje);
      ejes.push(eje);
    }
    p(carbon, x + 2.25, 0.567, 0, 1.118, 0.155, 0.171);
    p(carbon, x, 0.608, 0, 3.567, 0.256, 1.256);
    p('#684333', x, 0.799, 0, 4.479, 0.174, 1.658);
    p(friso, x, 1.206, 0, 3.331, 0.816, 1.497);
    p('#683c2b', x, 1.61, 0, 3.328, 0.22, 1.554);
    for (const s of [-1, 1]) {
      const z = 0.751 * s;
      p(crema, x, 1.731, z, 3.394, 0.117, 0.102);
      p(oro, x, 0.996, z, 3.382, 0.061, 0.099);
      p('#edb56d', x + 1.622 * s, 1.854, 0, 0.107, 1.536, 1.514);
      p('#54302b', x + 1.686 * s, 1.651, 0, 0.094, 1.518, 0.623);
      p('#90b4b0', x + 1.733 * s, 1.94, 0, 0.036, 0.647, 0.474);
      for (const u of [-2.143, 2.143]) {
        p(crema, x + u, 1.745, z, 0.079, 1.829, 0.074);
        p(carbon, x + u, 1.483, z, 0.083, 0.086, 0.102);
        p(hierro, x + u * 0.88, 0.571, z, 0.58, 0.114, 0.407);
      }
      p('#393436', x + 2.148 * s, 1.507, 0, 0.077, 0.081, 1.527);
      for (const v of [-0.561, -0.28, 0, 0.28, 0.561]) p(hierro, x + 2.145 * s, 1.208, v, 0.053, 0.645, 0.056);
      for (let k = -2; k <= 2; k++) {
        const u = k * 0.64;
        p(crema, x + u + 0.282, 2.144, z, 0.087, 0.899, 0.089);
        p(laton, x + u, 1.333, z, 0.508, 0.492, 0.039);
        p(friso, x + u, 1.337, z + s * 0.023, 0.455, 0.423, 0.047);
        if ((i + k) % (s > 0 ? 3 : 2) === 0) continue;
        viajero(
          x + u - 0.029,
          z * 0.694,
          ['#485575', '#f1cd93', '#976153', '#125255'][Math.abs(2 * i + k) % 4],
          (k + i) % 2 ? '#864936' : '#d18b5f',
          k % 2 === 0,
          s,
        );
      }
      p('#f5c780', x, 2.567, z, 3.41, 0.2, 0.137);
    }
    p('#4b382d', x, 2.745, 0, 4.604, 0.181, 1.849);
    p('#ebd4a0', x, 2.835, 0, 4.488, 0.112, 1.739);
    p('#ad8755', x, 2.951, 0, 3.281, 0.181, 0.654);
    p('#fff0cb', x, 3.043, 0, 3.442, 0.159, 0.787);
    for (let j = -4; j <= 4; j++) p('#3c5558', x + j * 0.351, 2.939, 0, 0.244, 0.134, 0.681);
    reunir(g);
  }
  tubo.dispose();
  campana.dispose();
  esfera.dispose();

  // Bolas de vapor del mismo lote, más oscuras y espesas al dar vapor.
  const humo = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 1),
    new T.MeshStandardMaterial({ color: '#ded5c6', transparent: true, opacity: 0.519, depthWrite: false }),
    12,
  );
  humo.frustumCulled = false;
  const soplo = new T.Object3D();
  g.add(humo);
  function avanzar(j: Tranvia, reducir: boolean, desdeCabina: boolean) {
    g.position.x = j.frente;
    const giro = -j.frente / RADIO;
    for (let k = 0; k < ejes.length; k++) ejes[k].rotation.z = k < 2 ? giro : -j.frente / 0.276;
    biela.position.set(PRIMERO + CIGUENAL * cos(giro), RADIO + CARRIL + CIGUENAL * sin(giro), 0.747);
    lado.position.set(PRIMERO + CIGUENAL * cos(giro + Q), RADIO + CARRIL + CIGUENAL * sin(giro + Q), -0.747);
    humo.visible = !reducir && !desdeCabina;
    if (!humo.visible) return;
    humo.material.color.set(j.mando === 1 ? '#c6bdb0' : '#e3dbcf');
    for (let i = 0; i < humo.count; i++) {
      const pitido = i >= 9;
      const a = pitido ? 1 - j.silbido / 0.715 + i * 0.032 - 0.289 : (j.tiempo * 0.647 + i / 9) % 1;
      const r = pitido ? (a > 0 && a < 1 ? 0.336 * sin(PI * a) : 0) : (0.195 + 0.803 * a) * (1 - a ** 5);
      soplo.position.set(
        (pitido ? -2.13 : -0.671) - a * (j.velocidad * 1.631 + 0.864),
        (pitido ? 2.45 : 3.13) + a * (pitido ? 1.26 : 1.985) + a * 0.274 * cos(8.67 * i),
        0.335 * a * sin(5 * i + 2 * j.tiempo),
      );
      soplo.scale.set(r * 1.31, r, r);
      soplo.updateMatrix();
      humo.setMatrixAt(i, soplo.matrix);
    }
    humo.instanceMatrix.needsUpdate = true;
  }
  return { g, avanzar };
}
