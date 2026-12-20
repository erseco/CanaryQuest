import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Obras } from '../sitios/pinar-taller';
import { ALTO } from '../sitios/sabinar-plano';
import { SABINAR } from '../../data/dialogos';

const { sin, cos, PI, max, min, floor } = Math;
type Seccion = [x: number, y: number, z: number, radio: number];

/** Cada anillo sigue la tangente de la rama. Se retuerce la sección
 * lobulada, conservando el surco oscuro entre dos vetas de madera. */
function madera() {
  const puntos: number[] = [],
    colores: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  const claro = new T.Color('#f7eee2'),
    oscuro = new T.Color('#604643'),
    tono = new T.Color();
  function rama(p: Seccion[], lados = 9, vueltas = 0.44, brillo = 1) {
    const curva = new T.CatmullRomCurve3(p.map(([x, y, z]) => new T.Vector3(x, y, z)));
    const n = (p.length - 1) * (lados >= 14 ? 6 : 3);
    const anillo = lados + 1;
    curva.arcLengthDivisions = n * 4;
    const { normals, binormals } = curva.computeFrenetFrames(n, false);
    const v = new T.Vector3(),
      semilla = p[0][0] * 3 + p[0][2] * 0.74;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        centro = curva.getPointAt(u);
      const t = curva.getUtoTmapping(u, 0) * (p.length - 1);
      const j = min(p.length - 2, floor(t));
      const r = T.MathUtils.lerp(p[j][3], p[j + 1][3], t - j);
      const inicio = puntos.length / 3,
        a = PI * vueltas * u + 0.185 * sin(u * 9 + semilla) + semilla;
      for (let k = 0; k <= lados; k++) {
        const b = (2 * PI * k) / lados,
          theta = b + a;
        const veta = sin(5 * b + semilla + 0.21 * sin(11 * u)) * 0.56 + 0.274 * cos(3 * b - 0.72) + 0.166 * cos(8 * b + u);
        const veta2 = sin(b * 3 + 13 * u + semilla) * cos(b * 8 + 2 * u + 0.6);
        const radio = r * (1 + 0.221 * veta + 0.132 * cos(3 * b + u * 5) + 0.086 * veta2 + 0.034 * sin(u * 35 + b));
        uv.push(k / lados, 0.014 + u * 0.972);
        v.copy(centro)
          .addScaledVector(normals[i], radio * cos(theta))
          .addScaledVector(binormals[i], 0.892 * radio * sin(theta));
        puntos.push(v.x, v.y, v.z);
        tono.copy(oscuro).lerp(claro, max(0.025, min(1, 0.481 + 0.611 * veta + 0.13 * sin(8 * u + b) + 0.216 * veta2)));
        tono.multiplyScalar(brillo * (0.618 + 0.382 * min(1, max(0, v.y))));
        colores.push(tono.r, tono.g, tono.b);
        if (i && k < lados) {
          const q = inicio + k,
            m = q + 1;
          indices.push(q - anillo, m - anillo, q, m - anillo, m, q);
        }
      }
      if (i === n || i === 0)
        for (let k = 1; k + 1 < lados; k++) {
          if (i) indices.push(inicio, inicio + k, inicio + k + 1);
          else indices.push(inicio, inicio + k + 1, inicio + k);
        }
    }
  }
  function cerrar() {
    const geo = new T.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
    geo.computeVertexNormals();
    return geo;
  }
  return { rama, cerrar };
}

export function tronco() {
  const { rama, cerrar } = madera();
  // Fuste grueso con el codo hacia poniente y la punta hincada en el suelo.
  rama(
    [
      [2.327, -0.121, -0.118, 0.666],
      [2.015, 0.562, -0.08, 0.575],
      [1.876, 1.479, -0.17, 0.54],
      [1.837, 2.218, -0.285, 0.406],
      [1.357, 2.811, -0.364, 0.363],
      [0.92, 2.941, -0.255, 0.345],
      [0.136, 2.749, -0.29, 0.336],
      [-0.956, 2.635, -0.117, 0.295],
      [-1.479, 2.241, -0.102, 0.182],
      [-1.734, 1.262, 0.124, 0.16],
      [-2.506, 0.439, 0.336, 0.109],
      [-3.091, 0.272, 0.542, 0.062],
      [-3.542, -0.08, 0.516, 0.014],
    ],
    26,
    1.363,
  );
  // El arco más bajo se abre al sur y deja una cuña de cielo entre las ramas.
  rama(
    [
      [1.879, 0.943, -0.148, 0.309],
      [1.53, 1.507, 0.37, 0.325],
      [0.942, 1.73, 0.503, 0.261],
      [0.18, 1.649, 0.61, 0.233],
      [-0.514, 1.463, 0.787, 0.197],
      [-0.934, 1.157, 0.887, 0.171],
      [-1.223, 0.92, 1.011, 0.124],
      [-1.695, 0.847, 1.209, 0.101],
      [-2.2, 0.394, 1.497, 0.07],
      [-3.061, 0.132, 1.532, 0.035],
      [-3.275, -0.07, 1.63, 0.012],
    ],
    18,
    0.835,
    1.126,
  );
  rama(
    [
      [2.167, 0.192, -0.027, 0.276],
      [2.14, 1.171, 0.317, 0.259],
      [2.002, 2.031, 0.343, 0.234],
      [1.537, 2.502, 0.274, 0.197],
      [0.804, 2.432, 0.384, 0.19],
      [0.188, 2.39, 0.38, 0.153],
      [-0.405, 2.742, 0.73, 0.147],
      [-1.339, 2.471, 0.95, 0.115],
      [-2.198, 1.702, 1.165, 0.019],
    ],
    16,
    1.174,
    1.115,
  );
  rama(
    [
      [1.904, 1.623, -0.25, 0.285],
      [2.027, 2.445, -0.512, 0.204],
      [1.825, 2.931, -0.488, 0.128],
      [1.159, 2.861, 0.157, 0.157],
      [0.414, 3.126, 0.196, 0.127],
      [0.265, 3.397, 0.092, 0.127],
      [-0.151, 3.536, 0, 0.112],
      [-0.712, 3.39, 0.038, 0.057],
      [-1.16, 3.039, 0.213, 0.019],
    ],
    14,
    0.741,
  );
  rama(
    [
      [1.935, 0.616, -0.308, 0.337],
      [1.751, 1.377, -0.648, 0.284],
      [1.265, 2.054, -0.946, 0.237],
      [0.731, 2.811, -1.167, 0.191],
      [-0.16, 2.94, -1.014, 0.175],
      [-0.389, 2.687, -1.314, 0.125],
      [-1.427, 2.225, -1.856, 0.109],
      [-2.49, 0.231, -2.062, 0.019],
    ],
    15,
    -1.19,
    0.836,
  );
  rama(
    [
      [1.83, 1.824, -0.144, 0.185],
      [1.274, 2.115, -0.32, 0.161],
      [0.677, 2.002, -0.658, 0.128],
      [0.207, 1.845, -1.022, 0.114],
      [-0.645, 1.71, -1.345, 0.128],
      [-1.348, 0.765, -1.087, 0.097],
      [-2.364, -0.07, -1.125, 0.018],
    ],
    12,
    0.547,
    0.77,
  );
  // Nervios claros sobre la cara desgarrada y ramas finas que asoman por el follaje.
  rama(
    [
      [1.354, 1.525, 0.484, 0.085],
      [1.119, 1.989, 0.539, 0.054],
      [0.946, 2.358, 0.387, 0.086],
      [0.556, 2.651, 0.324, 0.069],
      [0.237, 2.828, 0.378, 0.051],
      [-0.582, 2.871, 0.74, 0.012],
    ],
    9,
    0.31,
  );
  rama([
    [0.651, 2.609, 0.374, 0.114],
    [0.302, 2.963, 0.417, 0.093],
    [-0.145, 3.026, 0.689, 0.077],
    [-0.739, 3.063, 1.241, 0.074],
    [-1.181, 2.712, 1.591, 0.049],
    [-1.305, 2.142, 1.72, 0.013],
  ]);
  rama(
    [
      [-0.963, 2.356, 0.763, 0.103],
      [-1.41, 2.399, 1.23, 0.097],
      [-1.533, 1.86, 1.644, 0.087],
      [-1.984, 1.619, 1.966, 0.069],
      [-2.167, 0.982, 2.034, 0.058],
      [-2.87, 0.589, 2.194, 0.047],
      [-3.45, 0.633, 2.08, 0.007],
    ],
    9,
    -0.6,
  );
  rama(
    [
      [-1.521, 1.867, 1.643, 0.067],
      [-1.405, 1.596, 1.805, 0.048],
      [-1.689, 1.371, 2.124, 0.037],
      [-1.772, 1.54, 2.351, 0.026],
      [-1.94, 1.45, 2.505, 0.006],
    ],
    7,
  );
  rama(
    [
      [-1.634, 0.835, 1.207, 0.065],
      [-1.933, 0.934, 1.639, 0.052],
      [-2.128, 0.544, 2.038, 0.036],
      [-2.519, 0.33, 1.859, 0.02],
      [-3.552, 0.176, 2.616, 0.01],
    ],
    8,
  );
  for (let i = 0; i < 7; i++) {
    const a = -1.38 + i * 0.514,
      s = sin(a),
      c = cos(a);
    rama(
      [
        [1.876, 0.782, -0.098, 0.177],
        [2.197 + 0.177 * c, 0.376, 0.425 * s, 0.201],
        [2.233 + 0.63 * c, 0.12, 0.87 * s, 0.134],
        [2.242 + 1.065 * c, 0.077, 1.27 * s, 0.091],
        [2.305 + 1.242 * c - 0.171 * s, 0.025, 1.741 * s, 0.054],
        [2.1 + 1.498 * c - 0.433 * s, -0.073, 1.968 * s, 0.013],
      ],
      10,
      0.4 + i * 0.06,
      0.974,
    );
  }
  return cerrar();
}

function segundoTronco() {
  const { rama, cerrar } = madera();
  rama(
    [
      [1.892, -0.247, -0.523, 0.557],
      [1.658, 0.277, -0.801, 0.455],
      [1.35, 0.544, -0.927, 0.29],
      [1.117, 0.947, -1.018, 0.111],
      [1.036, 1.103, -1.071, 0.032],
    ],
    18,
    -0.34,
    0.83,
  );
  rama(
    [
      [1.606, 0.286, -0.878, 0.262],
      [1.401, 0.52, -1.121, 0.21],
      [1.01, 0.722, -1.128, 0.162],
      [0.986, 0.85, -1.212, 0.074],
    ],
    13,
    0.246,
  );
  rama(
    [
      [1.378, 0.526, -0.769, 0.177],
      [1.262, 0.834, -0.811, 0.094],
      [1.278, 1.172, -0.807, 0.022],
    ],
    10,
    -0.27,
  );
  rama(
    [
      [1.45, 0.277, -0.807, 0.201],
      [1.216, 0.094, -1.095, 0.138],
      [0.73, 0.062, -1.327, 0.07],
      [0.594, -0.042, -1.639, 0.016],
    ],
    9,
  );
  return cerrar();
}

function derecha() {
  const { rama, cerrar } = madera();
  rama(
    [
      [0, -0.243, 0, 0.472],
      [0.118, 0.723, 0.267, 0.296],
      [-0.103, 1.712, 0.006, 0.264],
      [0.201, 2.788, -0.1, 0.217],
      [0.079, 3.575, 0.264, 0.137],
      [-0.509, 4.117, -0.014, 0.06],
      [-0.624, 4.554, -0.094, 0.019],
    ],
    16,
    0.927,
    0.777,
  );
  for (let i = 0; i < 8; i++) {
    const h = 1.28 + 0.228 * i,
      b = 2.4 * i,
      x = sin(b),
      z = cos(b);
    rama(
      [
        [0, h, 0.08, 0.134],
        [0.52 * x, h + 0.424, z * 0.486, 0.113],
        [x * 1.117, h + 0.78, z * 1.146, 0.074],
        [1.5 * x, h + 1.424, z * 1.42, 0.022],
      ],
      9,
      -0.35,
      0.77,
    );
  }
  return cerrar();
}

/** Nubes de ramillas en abanico. Las masas se agrupan por nivel de
 * exposición para poder mecer solo los extremos sin mover el tronco. */
function follaje(azar: () => number, abrigo: boolean) {
  const base: T.BufferGeometry[] = [],
    puntas: T.BufferGeometry[] = [];
  const bola = new T.IcosahedronGeometry(1, 0);
  const verdes = ['#1b4438', '#2f5937', '#3a723d', '#518242', '#73943c', '#94a947', '#b2bc5e'];
  function parte(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    d: number,
    inclinacion: number,
    color: string,
    punta: boolean,
  ) {
    const g = bola
      .clone()
      .scale(r, h, d)
      .rotateY(azar() * 0.725 - 0.36)
      .rotateZ(inclinacion)
      .translate(x, y, z);
    const c = new T.Color(color);
    const p = g.attributes.position;
    const col = new T.Float32BufferAttribute(new Float32Array(p.count * 3), 3);
    for (let i = 0; i < p.count; i++) {
      const f = T.MathUtils.clamp(0.79 + (0.24 * (p.getY(i) - y)) / h, 0.5, 1.124);
      col.setXYZ(i, f * c.r, f * c.g, f * c.b);
    }
    g.setAttribute('color', col);
    (punta ? puntas : base).push(g);
  }
  function cogollo(x: number, y: number, z: number, r: number, nivel: number) {
    const a = abrigo ? 0.127 : 0.491;
    parte(x, y, z, r * 1.23, r * 0.852, r * 0.981, a, verdes[nivel], false);
    for (let j = 0; j < 12; j++) {
      const q = azar() * PI * 2,
        s = sin(q),
        c = cos(q);
      const f = azar() * 2 - 1;
      const radio = Math.sqrt(1 - f * f) * r;
      const b = x + 1.02 * c * radio - 0.16 * r;
      const u = y + (0.627 * f + 0.28) * r + c * radio * sin(a) * 0.5;
      const v = z + s * radio;
      const e = (0.23 + azar() * 0.392) * r;
      const tono = min(verdes.length - 1, max(0, nivel + floor(0.8 + 1.53 * f + 1.385 * azar())));
      parte(b, u, v, e * 1.219, e * 0.655, e * 0.874, a + azar() * 0.583 - 0.24, verdes[tono], false);
      for (let i = 0; i < 3; i++) {
        const px = b + e * (0.6 - azar() * 1.31),
          py = u + e * (azar() * 0.67 - 0.19),
          pz = v + e * (s * 0.47 + azar() * 0.713 - 0.356);
        const l = e * (0.282 + azar() * 0.317);
        parte(
          px,
          py,
          pz,
          1.46 * l,
          0.412 * l,
          0.57 * l,
          a - 0.26 + azar() * 0.758,
          verdes[min(6, tono + (i ? 0 : 1))],
          true,
        );
        if (azar() < 0.107) parte(px - 0.141 * l, py - 0.107 * l, pz + 0.612 * l, 0.051, 0.056, 0.055, 0, '#ad4e25', true);
      }
    }
  }
  if (abrigo) {
    for (let i = 0; i < 10; i++) {
      const b = i * PI * 0.264,
        r = 1.41 - 0.074 * i;
      cogollo(r * sin(b) - 0.29, 2.61 + i * 0.233, r * cos(b), 0.925 - 0.018 * i, 1 + floor(i * 0.32));
    }
    cogollo(-0.371, 4.916, 0.103, 0.773, 3);
  } else {
    // Dejar libre la ventana bajo las dos ramas que caen hacia el sur.
    for (const [x, y, z, r, c] of [
      [-3.423, 0.582, -0.2, 0.696, 1],
      [-3.072, 1.12, -1.097, 0.792, 1],
      [-3.616, 0.472, 1.023, 0.631, 1],
      [-2.397, 1.06, 1.051, 0.863, 1],
      [-2.92, 1.542, -0.16, 0.975, 2],
      [-2.016, 1.617, -1.844, 0.815, 1],
      [-2.297, 1.816, 1.47, 0.784, 1],
      [-2.15, 2.364, 0.44, 0.933, 2],
      [-1.758, 2.219, -0.899, 1.065, 2],
      [-1.4, 2.702, -1.68, 0.701, 2],
      [-1.003, 2.954, 0.772, 0.649, 3],
      [-0.941, 3.183, -0.257, 0.634, 3],
      [-0.14, 3.22, -0.95, 0.685, 3],
      [-1.781, 2.618, 1.21, 0.652, 2],
      [-2.937, 0.912, 1.896, 0.519, 1],
      [-2.84, 0.889, -1.948, 0.582, 1],
      [-0.296, 2.191, -1.722, 0.914, 1],
      [-0.872, 1.502, -1.436, 0.751, 1],
    ])
      cogollo(x, y, z, r, c);
  }
  bola.dispose();
  return [base, puntas].map(l => {
    const g = mergeGeometries(l);
    l.forEach(q => q.dispose());
    return g;
  });
}

export function plantar(o: Obras, abrigo = false) {
  const pie = new T.Group();
  pie.position.set(abrigo ? 18.436 : 0, ALTO, abrigo ? -5.27 : 0);
  pie.rotation.y = abrigo ? 0.386 : 0.767;
  o.t.escena.add(pie);
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.954 });
  const corteza = material.clone();
  corteza.map = grietas();
  function hito(g: T.BufferGeometry, nombre: string, ramas = false) {
    const m = new T.Mesh(g, ramas ? corteza : material);
    m.castShadow = m.receiveShadow = true;
    m.name = nombre;
    pie.add(m);
    o.marcar(nombre, m);
    return m;
  }
  const nombre = abrigo ? SABINAR.abrigo.nombre : SABINAR.sabina.nombre;
  hito(abrigo ? derecha() : tronco(), nombre, true);
  if (!abrigo) hito(segundoTronco(), SABINAR.tocon.nombre, true);
  const [centro, brotes] = follaje(o.t.azar, abrigo);
  hito(centro, nombre);
  const hojas = hito(brotes, nombre);
  hojas.castShadow = false;
  return (t: number, reducir: boolean) => {
    const fase = t + (abrigo ? 1.732 : 0);
    const fuerza = reducir ? 0 : abrigo ? 0.016 : 0.044;
    const vaiven = 0.43 * sin(5.263 * fase) + 0.227 * sin(1.34 * fase) + 0.11 * sin(10.667 * fase);
    hojas.position.x = -fuerza * (0.19 + vaiven);
    hojas.position.y = fuerza * 0.41 * sin(4.726 * fase + 0.413);
    hojas.rotation.z = fuerza * (0.12 * sin(2.694 * fase) + 0.174 * vaiven);
  };
}

/** Ranuras largas a lo largo de la fibra, con un borde más claro.
 * El dibujo no depende de la posición del árbol ni del orden de carga. */
function grietas() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const p = c.getContext('2d')!;
  p.fillStyle = '#fffcf6';
  p.fillRect(0, 0, 256, 512);
  let n = 53;
  const azar = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 136; i++) {
    const x = azar() * 256,
      y = azar() * 718 - 228,
      h = 38 + azar() * 307,
      w = i % 5 ? 0.28 + azar() * 1.14 : 1.86 + azar() * 1.83;
    const paso = (u: number) => x + 5.8 * sin(u * 4 + i) + 2.19 * cos(u * 9 + i * 0.617) + 0.52 * cos(u * 41 + i * 0.113);
    for (const dx of [-256, 0, 256]) {
      if (x + dx < -12 || x + dx > 268) continue;
      p.fillStyle = i % 4 ? '#461f1d8c' : '#5b3325c7';
      p.beginPath();
      p.moveTo(paso(0) + dx, y);
      for (let k = 1; k <= 32; k++) {
        const u = k / 32;
        p.lineTo(paso(u) + dx, y + u * h);
      }
      for (let k = 32; k >= 0; k--) {
        const u = k / 32;
        p.lineTo(paso(u) + dx + w * sin(PI * u) * (0.81 + 0.24 * sin(u * 27)), y + u * h);
      }
      p.fill();
    }
  }
  const mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}
