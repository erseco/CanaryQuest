import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { PASO_MANDO } from '../../sistemas/Correo';
import type { PiezaNaval } from '../../sistemas/Postal';

const { sin, cos, PI } = Math;
const mitad = PI / 2;
const oro = '#f9ba57', bronce = '#c67835', cobre = '#b6542a', sombra = '#643623', ebano = '#243340';
const crema = '#fff1c8', rojo = '#d0392d', verde = '#198876', vidrio = '#123d52';

function torno() {
  const { pieza, bola, reunir } = tallerDePiezas();
  const esfera = new T.SphereGeometry(0.5, 24, 16);
  const curva = new T.IcosahedronGeometry(0.5, 1);
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const aro = new T.TorusGeometry(0.454, 0.046, 7, 28);
  const grupo = new T.Group();
  function pulir(destino = grupo, metal = 0.271) {
    reunir(destino);
    const m = destino.children.at(-1) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    m.material.roughness = 0.342;
    m.material.metalness = metal;
    esfera.dispose();
    tubo.dispose();
    curva.dispose();
    aro.dispose();
  }
  return { pieza, reunir, pulir, grupo, esfera, curva, tubo, aro, bola };
}

/** Arturo, con botas de lastre, peto y casco remachado de tres mirillas. */
function buzo() {
  const { pieza, pulir, grupo, esfera, curva, tubo, aro, bola } = torno();
  const traje = '#e5c494', lona = '#bd926b', goma = '#24313a', plomo = '#526069';
  for (const l of [-1, 1]) {
    const x = l * 0.196;
    pieza(plomo, x, 0.071, 0.069, 0.335, 0.141, 0.515);
    pieza(goma, x, 0.189, 0.081, 0.376, 0.304, 0.611, curva);
    pieza(sombra, x, 0.228, -0.02, 0.341, 0.204, 0.376, tubo);
    pieza(traje, x, 0.604, 0, 0.349, 0.808, 0.401, tubo);
    for (const y of [0.321, 0.403, 0.611, 0.728])
      pieza(y === 0.321 ? goma : lona, x, y, 0, 0.378, 0.061, 0.419, tubo, -0.065, 0, l * 0.132);
    pieza('#977054', x, 0.522, 0.159, 0.278, 0.306, 0.16, curva);
    pieza(traje, l * 0.405, 1.172, 0, 0.329, 0.513, 0.364, curva, -0.156, 0, l * 0.356);
    pieza(traje, l * 0.511, 0.943, 0.103, 0.255, 0.362, 0.291, tubo, -0.482, 0, l * 0.114);
    pieza(goma, l * 0.523, 0.802, 0.181, 0.279, 0.185, 0.277, tubo, -0.557);
    pieza(oro, l * 0.523, 0.808, 0.18, 0.288, 0.05, 0.284, tubo, -0.557);
    pieza(sombra, l * 0.525, 0.676, 0.243, 0.232, 0.293, 0.214, curva, -0.29);
    pieza(sombra, l * 0.447, 0.686, 0.312, 0.149, 0.163, 0.111, curva, 0, 0, -l * 0.463);
  }
  pieza(traje, 0, 1.021, 0, 0.799, 0.798, 0.556, curva);
  pieza(traje, 0, 1.147, 0, 0.751, 0.396, 0.536, tubo);
  pieza('#75402a', 0, 0.865, 0, 0.795, 0.139, 0.547, tubo);
  pieza(oro, 0, 0.861, 0.273, 0.192, 0.143, 0.076);
  pieza(sombra, 0, 0.861, 0.308, 0.109, 0.07, 0.042);
  for (const l of [-1, 1]) {
    pieza(plomo, 0, 1.106, l * 0.295, 0.394, 0.284, 0.11);
    for (const i of [-1, 1]) {
      pieza(sombra, i * 0.189, 1.215, l * 0.269, 0.083, 0.39, 0.086, undefined, 0, 0, i * 0.24);
      pieza(oro, i * 0.143, 1.19, l * 0.355, 0.049, 0.049, 0.028, bola);
    }
  }
  pieza(cobre, 0, 1.388, 0, 0.962, 0.273, 0.826, esfera);
  pieza(oro, 0, 1.38, 0, 0.943, 0.847, 0.68, aro, mitad);
  pieza(sombra, 0, 1.484, 0, 0.659, 0.145, 0.626, tubo);
  pieza(oro, 0, 1.516, 0, 0.704, 0.047, 0.682, tubo);
  pieza('#be5e31', 0, 1.813, 0, 0.926, 0.934, 0.922, esfera);
  for (let k = -1; k <= 1; k++) {
    const a = k * 1.232, d = k ? 0.383 : 0.541;
    const ventanilla = (color: string, r: number, w: number, h: number, geo: T.BufferGeometry) =>
      pieza(color, r * sin(a), 1.824, r * cos(a), w, h, w, geo, mitad, a);
    ventanilla(sombra, 0.423, d * 1.127, 0.143, tubo);
    ventanilla(oro, 0.476, d, 0.119, tubo);
    ventanilla(vidrio, 0.535, d * 0.841, 0.023, tubo);
    pieza(bronce, sin(a) * 0.557, 1.824, cos(a) * 0.557, d * 0.873, d * 0.873, d * 0.713, aro, 0, a);
    for (const l of [-1, 1]) {
      const u = d * 0.116 * l;
      pieza('#db8746', 0.551 * sin(a) + u * cos(a), 1.824, 0.551 * cos(a) - u * sin(a),
        0.016, d * 0.72, 0.019, undefined, 0, a);
      pieza('#e1a54d', 0.557 * sin(a), 1.824 + u, 0.557 * cos(a),
        d * 0.736, 0.016, 0.02, undefined, 0, a);
    }
    for (let i = 0; i < 10; i++) {
      const t = i * PI / 5, u = d * 0.472 * cos(t);
      pieza('#ffe081', sin(a) * 0.541 + u * cos(a), 1.824 + d * 0.47 * sin(t),
        cos(a) * 0.541 - u * sin(a), 0.038, 0.038, 0.043, bola);
    }
  }
  pieza(bronce, 0, 2.249, 0, 0.389, 0.118, 0.398, tubo);
  pieza(oro, 0, 2.312, 0, 0.393, 0.049, 0.39, tubo);
  // Racor de la manguera y válvula secundaria.
  pieza(sombra, 0, 1.842, -0.427, 0.42, 0.167, 0.42, tubo, mitad);
  pieza(oro, 0, 1.842, -0.511, 0.354, 0.344, 0.346, aro);
  pieza(rojo, 0, 1.842, -0.529, 0.29, 0.068, 0.29, tubo, mitad);
  pieza(oro, 0, 1.842, -0.609, 0.206, 0.151, 0.206, tubo, mitad);
  pieza(bronce, -0.247, 1.659, -0.41, 0.139, 0.19, 0.139, tubo, mitad, 0.477);
  const puntos = [[0, 1.842, -0.642], [0, 1.81, -0.802], [0.23, 1.494, -0.808],
    [0.677, 1.154, -0.446], [0.824, 0.549, -0.317], [0.672, 0.206, -0.363],
    [0.49, 0.216, -0.661], [0.454, 0.637, -0.639], [0.733, 0.756, -0.392],
    [0.83, 0.316, -0.222], [0.67, 0.053, 0.008], [0.239, 0.044, 0.532]];
  const curvaAire = new T.CatmullRomCurve3(puntos.map(([x, y, z]) => new T.Vector3(x, y, z)));
  const aire = new T.TubeGeometry(curvaAire, 60, 0.042, 7, false);
  pieza(ebano, 0, 0, 0, 1, 1, 1, aire);
  aire.dispose();
  pulir(grupo, 0.19);
  return grupo;
}

/** La caja y el limbo giran. La aguja mantiene su dirección en el visor. */
function brujula() {
  const { pieza, pulir, grupo, esfera, tubo, aro, bola } = torno();
  pieza(sombra, 0, 0.118, 0, 1.662, 0.231, 1.662, tubo);
  pieza(bronce, 0, 0.217, 0, 1.812, 0.128, 1.812, tubo);
  pieza(oro, 0, 0.296, 0, 1.864, 0.086, 1.864, tubo);
  pieza(ebano, 0, 0.368, 0, 1.765, 0.119, 1.765, tubo);
  pieza(oro, 0, 0.426, 0, 1.821, 1.821, 1.103, aro, mitad);
  pieza(crema, 0, 0.426, 0, 1.529, 0.031, 1.529, tubo);
  for (let i = 0; i < 64; i++) {
    const a = i * PI / 32, x = sin(a), z = cos(a);
    pieza(ebano, x * 0.694, 0.451, z * 0.694, 0.017, 0.021, i % 4 ? 0.064 : 0.124, undefined, 0, a);
    if (i % 8) continue;
    const r = i % 16 ? 0.277 : 0.365;
    pieza(i % 16 ? oro : verde, r * x * 0.613, 0.463, r * z * 0.613, 0.161, 0.028, r * 1.52, bola, 0, a);
    pieza(oro, 0.805 * x, 0.483, 0.805 * z, 0.053, 0.037, 0.054, esfera);
  }
  // Cuatro letras de la rosa en relieve, mirando al lector.
  for (const l of [-1, 1]) pieza(ebano, l * 0.049, 0.461, -0.551, 0.031, 0.017, 0.145);
  pieza(ebano, 0, 0.461, -0.551, 0.034, 0.019, 0.164, undefined, 0, 0.581);
  for (const j of [-1, 0, 1]) {
    pieza(ebano, 0, 0.461, 0.553 + 0.062 * j, 0.116, 0.019, 0.026);
    pieza(ebano, 0.539, 0.461, 0.062 * j, 0.099, 0.019, 0.026);
  }
  pieza(ebano, 0.486, 0.461, 0, 0.029, 0.019, 0.152);
  for (const l of [-1, 1]) {
    pieza(ebano, l * 0.047, 0.461, 0.553 + 0.034 * l, 0.026, 0.019, 0.077);
    pieza(ebano, -0.537 + 0.048 * l, 0.461, 0, 0.032, 0.019, 0.149);
    pieza(ebano, -0.537, 0.461, 0.063 * l, 0.118, 0.019, 0.029);
    pieza(bronce, 0.964 * l, 0.296, 0, 0.133, 0.155, 0.16, tubo, 0, 0, mitad);
    pieza(oro, 1.058 * l, 0.291, 0, 0.217, 0.065, 0.218, tubo, 0, 0, mitad);
  }
  pulir();
  const aguja = new T.Group();
  const t = tallerDePiezas();
  for (const l of [-1, 1]) {
    const punta = new T.ConeGeometry(0.5, 1, 4);
    t.pieza(l < 0 ? rojo : ebano, 0, 0.509, 0.307 * l, 0.175, 0.632, 0.061, punta, l * mitad);
    punta.dispose();
  }
  t.pieza(oro, 0, 0.549, 0, 0.174, 0.119, 0.174, new T.IcosahedronGeometry(0.5, 1));
  t.reunir(aguja);
  grupo.add(aguja);
  return { grupo, aguja };
}

/** Maqueta de un telégrafo. El índice largo indica la orden y la aguja
 * corta devuelve la confirmación. Los dos ejes son independientes. */
export function telegrafo() {
  const { pieza, pulir, grupo, esfera, tubo, aro, bola } = torno();
  const base = 1.382;
  pieza(ebano, 0, 0.086, 0, 0.961, 0.158, 0.945, tubo);
  pieza(oro, 0, 0.162, 0, 0.887, 0.066, 0.887, tubo);
  pieza(bronce, 0, 0.293, 0, 0.657, 0.261, 0.657, new T.CylinderGeometry(0.341, 0.617, 1, 24));
  pieza(ebano, 0, 0.601, 0, 0.423, 0.526, 0.423, tubo);
  for (const y of [0.42, 0.507, 0.758, 0.84]) pieza(oro, 0, y, 0, 0.491, 0.054, 0.491, tubo);
  for (const x of [-0.365, 0.365]) {
    pieza(oro, x, 0.99, 0, 0.336, 0.121, 0.285, esfera);
    pieza(oro, x, 0.928, 0, 0.358, 0.055, 0.337, tubo);
    pieza(ebano, x, 0.887, 0, 0.087, 0.102, 0.084, esfera);
  }
  pieza(bronce, 0, base, 0, 1.146, 0.483, 1.146, tubo, mitad);
  pieza(oro, 0, base, 0.199, 1.224, 0.13, 1.224, tubo, mitad);
  pieza(ebano, 0, base, 0.261, 1.108, 0.063, 1.108, tubo, mitad);
  pieza(crema, 0, base, 0.297, 1.049, 0.029, 1.049, tubo, mitad);
  for (let i = -3; i <= 3; i++) {
    const a = i * PASO_MANDO;
    pieza(i < 0 ? rojo : i ? verde : ebano, 0.399 * sin(a), base + 0.399 * cos(a), 0.317,
      0.184, 0.188, 0.019, undefined, 0, 0, -a);
    for (let j = 0; j < Math.max(1, Math.abs(i)); j++) {
      const r = 0.438 - j * 0.044;
      pieza(crema, r * sin(a), base + r * cos(a), 0.331, 0.11, 0.016, 0.012, undefined, 0, 0, -a);
    }
  }
  for (let i = 0; i < 16; i++)
    pieza('#ffe5a0', 0.58 * sin(i * PI / 8), base + 0.58 * cos(i * PI / 8), 0.264,
      0.046, 0.042, 0.052, bola);
  pieza(oro, 0, base - 0.263, 0.322, 0.411, 0.121, 0.027);
  pieza(ebano, 0, base - 0.263, 0.342, 0.279, 0.028, 0.018);
  pieza(oro, 0, base, -0.216, 1.162, 1.162, 0.989, aro);
  pieza(sombra, 0, base, -0.248, 0.791, 0.033, 0.791, tubo, mitad);
  pieza(oro, 0, base, -0.273, 0.624, 0.624, 0.828, aro);
  pieza(oro, 0, base + 0.012, -0.296, 0.044, 0.357, 0.045);
  pieza(oro, 0, base + 0.093, -0.296, 0.225, 0.047, 0.044);
  for (const l of [-1, 1])
    pieza(oro, l * 0.084, base - 0.125, -0.296, 0.218, 0.052, 0.044, undefined, 0, 0, l * 0.535);
  function indicador(largo: number, tono: string, z: number) {
    const pivote = new T.Group();
    pivote.position.set(0, base, z);
    grupo.add(pivote);
    const t = tallerDePiezas();
    t.pieza(tono, 0, largo * 0.431, 0, 0.049, largo, 0.034);
    t.pieza(tono, 0, largo, 0, 0.104, 0.126, 0.056, new T.ConeGeometry(0.5, 1, 4));
    t.pieza('#713c27', 0, 0, 0, 0.159, 0.066, 0.159, tubo, mitad);
    t.pieza(oro, 0, 0, 0.034, 0.111, 0.061, 0.115, tubo, mitad);
    t.reunir(pivote);
    return pivote;
  }
  const orden = indicador(0.422, ebano, 0.379), respuesta = indicador(0.291, rojo, 0.431);
  const volante = new T.Group();
  const mango = tallerDePiezas();
  for (const l of [-1, 1]) {
    mango.pieza(bronce, 0, 0.364, l * 0.293, 0.101, 0.743, 0.053);
    mango.pieza(oro, 0, 0.683, l * 0.287, 0.161, 0.068, 0.157, tubo, mitad);
  }
  mango.pieza(ebano, 0, 0.684, 0, 0.149, 0.555, 0.139, tubo, mitad);
  mango.reunir(volante);
  pulir();
  volante.position.set(0, base, 0);
  grupo.add(volante);
  return { grupo, orden, respuesta, volante };
}

export function instrumento(id: PiezaNaval) {
  if (id === 'arturo') return { grupo: buzo() };
  if (id === 'brujula') return brujula();
  const { grupo, orden, respuesta, volante } = telegrafo();
  orden.rotation.z = volante.rotation.z = -2 * PASO_MANDO;
  respuesta.rotation.z = PASO_MANDO;
  return { grupo };
}
