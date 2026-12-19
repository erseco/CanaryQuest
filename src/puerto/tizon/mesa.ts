import * as T from 'three';
import { DIBUJOS, type Grabado } from '../../sistemas/Tizon';
import { tallerDePiezas } from '../piezas';
const { sin, cos, PI, max, min } = Math;
const dorado = '#d39231',
  miel = '#ffdb76',
  borde = '#4f3026',
  roble = '#905032',
  tinta = '#204946';

/** Mesa del centro con cantos de latón, tablillas, lápices y los tres
 * huecos del cuaderno. Una sola malla para las piezas fijas. */
export function banco() {
  const base = new T.Group();
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 20);
  for (let i = 0; i < 32; i++) {
    const x = (i - 15.5) * 0.951;
    p(['#4d2924', '#5b3024', '#59312b', '#623828', '#52332a'][i % 5], x, -0.614, 0, 0.941, 0.156, 31);
    for (let j = 0; j < 14; j++) {
      const largo = 0.912 + 1.827 * sin(i + 3 * j) ** 2;
      p(
        j % 2 ? '#704434' : '#452725',
        x + 0.37 * sin(i * 3 + j),
        -0.534,
        (j - 7) * 2.093 + 0.63 * cos(i),
        0.012,
        0.003,
        largo,
        cubo,
        0,
        0.021 * sin(i + j),
      );
    }
  }
  // Paño oscuro con pespunte. El borde delimita la mesa incluso cuando
  // en un teléfono solo se ven la caja y los extremos de los útiles.
  p('#1c423e', 0, -0.529, 0, 11.96, 0.012, 7.562);
  p('#285854', 0, -0.521, 0, 11.85, 0.011, 7.445);
  for (const l of [-1, 1]) {
    for (let i = 0; i < 70; i++) p('#b59b68', (i - 34.5) * 0.165, -0.51, 3.602 * l, 0.099, 0.005, 0.019);
    for (let i = 0; i < 43; i++) p('#b59b68', 5.785 * l, -0.51, (i - 21) * 0.165, 0.019, 0.005, 0.099);
  }
  // Caja de madera con las esquinas de bronce. Canal para la lámpara.
  for (const [color, y, w, h, d] of [
    [borde, -0.412, 6.53, 0.237, 4.994],
    ['#bc7031', -0.284, 6.574, 0.052, 5.048],
    ['#6f3a29', -0.207, 6.453, 0.108, 4.941],
    [dorado, -0.139, 6.39, 0.054, 4.856],
    [tinta, -0.093, 6.257, 0.082, 4.699],
  ] as const) {
    p(color, 0, y, 0, w, h, d);
  }
  for (const s of [-1, 1]) {
    p(roble, 0, -0.051, s * 2.322, 6.377, 0.094, 0.185);
    p(roble, s * 3.072, -0.042, 0, 0.171, 0.112, 4.581);
    p('#f3b84d', 0, 0.006, s * 2.257, 6.251, 0.024, 0.044);
    p('#f3b84d', s * 3.019, 0.011, 0, 0.041, 0.028, 4.477);
    for (const a of [-1, 1]) {
      const x = 3.092 * s,
        z = 2.31 * a;
      p(dorado, x, -0.103, z, 0.413, 0.303, 0.366);
      p('#ffdd7d', x, 0.067, z, 0.151, 0.078, 0.151, disco);
      p(borde, x, 0.11, z, 0.097, 0.012, 0.016, cubo, 0, 1.035 * a);
      for (let i = 0; i < 4; i++) p(miel, x - s * (0.326 + i * 0.081), 0.017, z, 0.026, 0.016, 0.093, cubo, 0, 0.341 * s * a);
    }
  }
  // El cuaderno de campo y una pequeña colección de piedras junto al marco.
  for (let i = 0; i < 2; i++) {
    const x = -4.637 + 0.224 * i,
      z = 0.754 + i * 0.577,
      giro = -0.144 + 0.42 * i;
    p(i ? tinta : '#a34f31', x, -0.479, z, 1.693, 0.072, 2.388, cubo, 0, giro);
    p('#eac785', x, -0.393, z, 1.628, 0.138, 2.291, cubo, 0, giro);
    p(i ? '#2a645c' : '#d18b50', x, -0.298, z, 1.69, 0.062, 2.369, cubo, 0, giro);
  }
  const caja = new T.Group();
  reunir(base);
  p('#eee2a3', 0, 0, 0, 1.286, 0.021, 0.736);
  p('#287d78', 0, 0.015, 0, 1.18, 0.018, 0.631);
  for (let i = 0; i < 3; i++) p(miel, (i - 1) * 0.31, 0.048, 0, 0.176, 0.037, 0.179, cubo, 0, PI / 4);
  reunir(caja);
  caja.rotation.y = 0.276;
  caja.position.set(-4.42, -0.237, 1.327);
  base.add(caja);
  for (let i = 0; i < 3; i++) {
    const x = 4.107 + 0.277 * i,
      z = 0.368 + 0.442 * cos(i);
    const vara = new T.Group();
    p(i === 0 ? '#c9542d' : i === 1 ? '#e1a945' : '#157971', 0, 0, 0, 0.128, 3.126, 0.128, disco);
    p('#dfb077', 0, 1.652, 0, 0.087, 0.216, 0.087, disco);
    p('#2d2b37', 0, 1.79, 0, 0.044, 0.113, 0.044, disco);
    p('#bfc9be', 0, -1.466, 0, 0.153, 0.197, 0.153, disco);
    reunir(vara);
    vara.position.set(x, -0.439, z);
    vara.rotation.set(PI / 2, -0.146 + 0.088 * i, 0);
    base.add(vara);
  }
  for (let i = 0; i < 9; i++) {
    const x = -4.35 + 0.451 * cos(i * 2.39),
      z = -1.477 + 0.472 * sin(i * 2.39);
    p(['#b26446', '#a4835d', '#6d5753'][i % 3], x, -0.391, z, 0.431, 0.273, 0.337, bola, 0.625, i, 0.251);
  }
  for (let i = 0; i < 4; i++) {
    p('#f0d7a2', 1.944 + i * 0.046, -0.52 + 0.036 * i, -3.657 - 0.037 * i, 2.443, 0.036, 1.649, cubo, 0, 0.092 * i);
  }
  for (let i = 0; i < 6; i++)
    p('#9d6d50', 1.583 + 0.103 * i, -0.387, -3.369 - 0.117 * i, 1.287 + 0.22 * cos(i), 0.02, 0.024, cubo, 0, 0.281);
  reunir(base);
  disco.dispose();
  return base;
}

/** Rebajar el propio tablero. El brillo de la madera y la veta quedan
 * en la malla, los arabescos y las hendiduras cambian con la dirección del foco. */
export function plancha(m: Grabado) {
  const vertices: number[] = [],
    colores: number[] = [],
    indices: number[] = [];
  const nx = 126,
    nz = 94;
  const color = new T.Color(DIBUJOS.indexOf(m) === 0 ? '#785849' : DIBUJOS.indexOf(m) === 1 ? '#69505a' : '#5e5256');
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * 5.967,
        z = (j / nz - 0.5) * 4.382;
      let d = 0.122;
      for (const [a, b] of m.surcos) {
        const [u, v] = m.puntos[a],
          [p, q] = m.puntos[b];
        const dx = x - min(max(u, p), max(x, min(u, p))),
          dz = z - min(max(v, q), max(z, min(v, q)));
        d = min(d, Math.hypot(dx, dz));
      }
      const ranura = 0.5 + 0.5 * cos((d / 0.122) * PI);
      const veta = sin(x * 21 + z * 2.18 + sin(7 * z)) + cos(z * 18.77 - x * 4) + 0.617 * sin(i * j * 3.235);
      const bisel = 1 - min(1, min(i, j, nx - i, nz - j) / 2);
      vertices.push(x, 0.037 + 0.006 * veta - 0.065 * ranura - 0.067 * bisel, z);
      const k = 1.031 + 0.072 * veta - 0.532 * ranura + 0.108 * cos(x * 3.2 + z * 0.401);
      colores.push(color.r * k, color.g * k, color.b * k);
      if (i < nx && j < nz) {
        const u = j * (nx + 1) + i;
        indices.push(u, u + nx + 1, u + 1, u + nx + 1, u + nx + 2, u + 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const superficie = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.898 }));
  superficie.receiveShadow = true;
  return superficie;
}

export function luzDeBrazo() {
  const grupo = new T.Group(),
    tulipa = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const eje = new T.CylinderGeometry(0.5, 0.5, 1, 20),
    pantalla = new T.CylinderGeometry(0.135, 0.273, 0.379, 24);
  p('#79522c', 0, -0.254, 0, 0.558, 0.566, 0.558, eje);
  p('#d69736', 0, 0.05, 0, 0.513, 0.134, 0.507, eje);
  p('#344146', 0, 0.274, 0, 0.127, 0.507, 0.123, eje);
  p(miel, 0, 0.476, 0, 0.236, 0.153, 0.255, eje);
  reunir(grupo);
  p('#d9862f', 0, 0, 0, 1, 1, 1, pantalla);
  p('#693729', 0, 0.211, 0, 0.233, 0.108, 0.233, eje);
  p('#ffdb70', 0, -0.19, 0, 0.578, 0.045, 0.578, eje);
  reunir(tulipa);
  const lente = new T.Mesh(new T.CylinderGeometry(0.235, 0.235, 0.061, 24), new T.MeshBasicMaterial({ color: '#fff8b6' }));
  lente.position.y = -0.209;
  tulipa.add(lente);
  tulipa.position.set(0, 0.521, 0.098);
  tulipa.rotation.x = -1.234;
  grupo.add(tulipa);
  eje.dispose();
  pantalla.dispose();
  return grupo;
}
