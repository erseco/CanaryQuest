import * as T from 'three';
import { tallerDePiezas } from '../piezas';

const { cos, sin, PI, max, abs, sqrt } = Math;
type Anillo = [x: number, y: number, alto: number, ancho: number];
const lomo: Anillo[] = [
  [-0.431, 0.116, 0.057, 0.066], [-0.32, 0.132, 0.089, 0.114],
  [-0.231, 0.141, 0.112, 0.147], [-0.13, 0.145, 0.126, 0.168],
  [-0.02, 0.148, 0.127, 0.173], [0.105, 0.152, 0.121, 0.157],
  [0.216, 0.166, 0.104, 0.129], [0.287, 0.194, 0.092, 0.115],
  [0.36, 0.218, 0.098, 0.112], [0.409, 0.239, 0.083, 0.104],
];

function piel(anillos: Anillo[], n: number, cola = false) {
  const pos = new T.BufferAttribute(new Float32Array(anillos.length * n * 3), 3);
  const tinte = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  const indices: number[] = [];
  const c = new T.Color();
  for (const [i, [x, y, h, r]] of anillos.entries()) for (let j = 0; j < n; j++) {
    const k = i * n + j, a = 2 * PI * j / n;
    pos.setXYZ(k, x, y + sin(a) * h, cos(a) * r);
    const v = sin(a);
    c.set(v < -0.654 ? '#a58a69' : v < -0.229 ? '#665245'
      : cola ? '#725444' : v < 0.789 ? '#383239' : '#504343');
    c.multiplyScalar(0.984 + 0.156 * cos(i * 5 + 2.71 * j));
    tinte.setXYZ(k, c.r, c.g, c.b);
    if (i === anillos.length - 1) continue;
    const u = i * n + (j + 1) % n;
    indices.push(k, k + n, u, u, k + n, u + n);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', pos);
  geo.setAttribute('color', tinte);
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.763 }));
  mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, pos, geo };
}

/** Lagarto gigante de El Hierro. La longitud del tronco sirve de referencia
 * para situar las dos filas de ocelos y la cola que se prolonga por la roca. */
export function lagartoGigante() {
  const grupo = new T.Group(), tronco = new T.Group(), cabeza = new T.Group();
  const { pieza, reunir, bola } = tallerDePiezas();
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  grupo.add(tronco);
  tronco.add(cabeza, piel(lomo, 18).mesh);
  cabeza.position.set(0.319, 0.21, 0);
  for (const l of [-1, 1]) {
    for (let i = 1; i < 8; i++) {
      const [x, y, h, r] = lomo[i];
      const v = 0.402 + 0.073 * cos(i * 2.78);
      const z = l * r * sqrt(1 - v * v);
      pieza('#271f29', x, y + v * h, z, 0.079, 0.062, 0.029, redondo, -l * 0.448);
      pieza(i % 2 ? '#f5bc40' : '#ffe178', x, y + v * h + 0.004, z + l * 0.007,
        0.063, 0.048, 0.027, redondo, -l * 0.448);
      if (i > 1 && i < 6) pieza('#e6ad58', x + 0.039, y - 0.022, l * (0.979 * r + 0.004),
        0.036, 0.028, 0.018, redondo, l * 0.187);
    }
    for (let i = 0; i < 20; i++) {
      const [x, y, h, r] = lomo[1 + i % 7];
      const a = 0.741 + 0.41 * (i % 3);
      pieza(i % 3 ? '#584b44' : '#72614b', x - 0.029 * cos(i * 2.41), y + h * sin(a), l * r * cos(a),
        0.031, 0.011, 0.023, bola, -l * a);
    }
  }
  reunir(tronco);
  // Carrillos, mandíbula inferior, línea de la boca y narinas.
  pieza('#544439', 0.127, 0.044, 0, 0.354, 0.241, 0.329, redondo);
  pieza('#745944', 0.238, 0.037, 0, 0.263, 0.174, 0.236, redondo);
  pieza('#b59164', 0.194, -0.031, 0, 0.32, 0.084, 0.261, redondo);
  pieza('#281e27', 0.241, -0.006, 0, 0.258, 0.021, 0.252, redondo);
  pieza('#876746', 0.279, 0.032, 0, 0.205, 0.103, 0.205, redondo);
  for (const l of [-1, 1]) {
    pieza('#5d4c40', 0.103, 0.022, l * 0.102, 0.197, 0.174, 0.135, redondo);
    pieza('#271f24', 0.054, 0.04, l * 0.15, 0.041, 0.056, 0.024, redondo);
    pieza('#322828', 0.333, 0.063, l * 0.064, 0.033, 0.023, 0.028, redondo);
    pieza('#453534', 0.19, 0.081, l * 0.102, 0.139, 0.141, 0.121, redondo);
    pieza('#956f45', 0.178, 0.132, l * 0.089, 0.129, 0.04, 0.092, redondo);
  }
  reunir(cabeza);
  const ojos = new T.Group();
  cabeza.add(ojos);
  ojos.position.y = 0.081;
  for (const l of [-1, 1]) {
    pieza('#ce9243', 0.208, 0, 0.139 * l, 0.102, 0.091, 0.071, redondo);
    pieza('#1a141e', 0.218, 0.003, 0.146 * l, 0.078, 0.079, 0.073, redondo);
    pieza('#fff6de', 0.238, 0.022, 0.172 * l, 0.027, 0.026, 0.029, redondo);
  }
  reunir(ojos);

  // La raíz de cada extremidad descansa en el flanco. La rodilla sale
  // hacia fuera y el pie vuelve a apoyarse plano tras cada paso.
  const patas: ((paso: number, marcha: number) => void)[] = [];
  const eje = new T.Vector3(1, 0, 0), dir = new T.Vector3();
  function unir(g: T.Group, a: T.Vector3, b: T.Vector3) {
    g.position.lerpVectors(a, b, 0.5);
    dir.subVectors(b, a);
    g.scale.x = dir.length() + 0.061;
    g.quaternion.setFromUnitVectors(eje, dir.normalize());
  }
  for (const lado of [-1, 1]) for (const frente of [-1, 1]) {
    const brazo = new T.Group(), codo = new T.Group(), pie = new T.Group();
    grupo.add(brazo, codo, pie);
    pieza('#544032', 0, 0, 0, 1.14, 0.086, 0.095, redondo);
    pieza('#a98b56', 0, 0.042, 0, 0.391, 0.012, 0.036, bola);
    reunir(brazo);
    pieza('#765744', 0, 0, 0, 1.08, 0.072, 0.079, redondo);
    reunir(codo);
    pieza('#846546', 0.017, 0.026, 0, 0.124, 0.049, 0.093, redondo);
    for (let j = -2; j <= 2; j++) {
      const a = -j * 0.574;
      const d = (frente > 0 ? 0.096 : 0.132) * (1 - 0.107 * abs(j - 1));
      pieza('#89694b', 0.038 + 0.5 * d * cos(a), 0.014, -(0.5 * d + 0.032) * sin(a),
        d + 0.023, 0.027, 0.026, redondo, 0, a);
      pieza('#392d2b', 0.038 + d * cos(a), 0.009, -(d + 0.032) * sin(a), 0.036, 0.018, 0.021, bola, 0, a);
    }
    reunir(pie);
    const cadera = new T.Vector3(frente * 0.22, 0.116, lado * 0.091), rodilla = new T.Vector3();
    const talon = new T.Vector3();
    patas.push((paso, marcha) => {
      const a = paso + (frente * lado === 1 ? PI : 0), subir = marcha * max(0, sin(a));
      const x = frente * 0.291 - 0.077 * marcha * cos(a);
      pie.position.set(x, subir * 0.047, lado * (0.274 + 0.037 * subir));
      pie.rotation.y = -lado * (frente > 0 ? 0.133 : 1.113) + 0.162 * marcha * sin(a);
      rodilla.set(frente * 0.163 + (x - frente * 0.291) * 0.493, 0.123 + subir * 0.071, lado * 0.262);
      unir(brazo, cadera, rodilla);
      talon.copy(pie.position);
      talon.y += 0.034;
      unir(codo, rodilla, talon);
    });
  }

  const n = 12, anillos: Anillo[] = [];
  for (let i = 0; i <= 25; i++) {
    const f = i / 25, r = 0.004 + 0.09 * f ** 1.417;
    anillos.push([-1.536 + 1.171 * f, r + 0.017 + 0.022 * f ** 6, r * 0.812, r]);
  }
  const cola = piel(anillos, n, true);
  cola.pos.setUsage(T.DynamicDrawUsage);
  grupo.add(cola.mesh);
  function animar(t: number, paso = 0, marcha = 0, mirada = 0) {
    tronco.scale.y = 1 + 0.032 * sin(t * 3.58);
    tronco.rotation.y = 0.093 * marcha * sin(paso);
    cabeza.rotation.y = 0.307 * mirada + 0.077 * sin(t * 1.537);
    cabeza.rotation.z = 0.109 + 0.059 * cos(t * 2.431) - 0.086 * marcha;
    ojos.scale.y = 1 - 0.948 * T.MathUtils.smoothstep(cos(t * 1.375 + 1.171), 0.989, 1);
    for (const mover of patas) mover(paso, marcha);
    for (let i = 0; i < anillos.length; i++) {
      const r = anillos[i][3], f = 1 - i / 25;
      const z = f * (0.236 * sin(5.938 * f - 0.61) + 0.071 * sin(1.47 * t - 4.176 * f)
        + 0.121 * marcha * sin(paso - 3.784 * f));
      for (let j = 0; j < n; j++) cola.pos.setZ(i * n + j, z + r * cos(2 * PI * j / n));
    }
    cola.pos.needsUpdate = true;
    cola.geo.computeVertexNormals();
  }
  animar(0);
  return { grupo, animar };
}
