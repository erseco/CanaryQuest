import * as T from 'three';
import { nadar, type Especie } from '../sistemas/Fotosub';
import { tallerDePiezas } from './piezas';

// Cada sección define el centro de la espina, la altura y el grosor.
// El hocico apunta a +X. El eje flexible termina en el pedúnculo.
type Seccion = [x: number, centro: number, alto: number, ancho: number];
const cuerpos: Record<Especie, Seccion[]> = {
  mero: [
    [-0.77, -0.024, 0.076, 0.038], [-0.64, -0.013, 0.112, 0.069],
    [-0.47, 0.008, 0.17, 0.117], [-0.238, 0.017, 0.277, 0.195],
    [0.049, 0.018, 0.342, 0.233], [0.35, 0.021, 0.356, 0.248],
    [0.594, 0.014, 0.321, 0.245], [0.72, -0.014, 0.268, 0.215],
    [0.827, -0.039, 0.183, 0.182], [0.916, -0.048, 0.097, 0.14],
    [0.945, -0.061, 0.034, 0.016],
  ],
  pejeverde: [
    [-0.827, 0, 0.068, 0.023], [-0.684, 0.002, 0.082, 0.039],
    [-0.416, 0.015, 0.129, 0.069], [-0.136, 0.026, 0.188, 0.098],
    [0.231, 0.023, 0.21, 0.119], [0.496, 0.017, 0.202, 0.113],
    [0.677, -0.002, 0.155, 0.087], [0.818, -0.03, 0.102, 0.062],
    [0.969, -0.07, 0.041, 0.037], [0.989, -0.076, 0.009, 0.013],
  ],
  angelote: [
    [-0.915, 0.016, 0.023, 0.016], [-0.713, 0.003, 0.058, 0.043],
    [-0.38, -0.021, 0.065, 0.085], [-0.074, -0.018, 0.081, 0.127],
    [0.236, 0, 0.103, 0.189], [0.551, 0.006, 0.114, 0.228],
    [0.72, -0.002, 0.095, 0.244], [0.894, -0.022, 0.072, 0.21],
    [0.967, -0.039, 0.044, 0.149], [0.994, -0.047, 0.012, 0.041],
  ],
};
const escala = { mero: 1.233, pejeverde: 0.596, angelote: 1.679 };
const { sin, cos, PI } = Math;
const batido: Record<Especie, [frecuencia: number, fuerza: number]> = {
  pejeverde: [10.3, 0.191], mero: [5.4, 0.155], angelote: [1, 0.005],
};

function piel(especie: Especie, x: number, y: number, z: number) {
  const onda = (sin(31 * x + 7 * y + sin(53 * y)) * cos(37 * y - 11 * x + 21 * z));
  if (especie === 'angelote') {
    const mancha = sin(x * 59 + z * 33) * cos(24 * x - z * 51);
    return new T.Color(y < -0.05 ? '#d9c8a9' : mancha > 0.44 ? '#715849' : mancha < -0.67 ? '#e5c998' : '#bfa17e');
  }
  if (especie === 'mero') {
    const dorso = new T.Color('#894d32').lerp(new T.Color('#523743'), T.MathUtils.smoothstep(y, 0, 0.34));
    const bajo = dorso.lerp(new T.Color('#ffc36d'), T.MathUtils.smoothstep(-y, 0.03, 0.317));
    return bajo.lerp(new T.Color('#ffd37a'), T.MathUtils.smoothstep(onda, 0.314, 0.719));
  }
  const u = x + sin(y * 16) * 0.016;
  if (x > 0.499) return new T.Color(sin(53 * y - x * 22 + 1.9 * sin(x * 23)) > 0 ? '#37cdf3' : '#d86555');
  if (u > 0.266 && u < 0.47) return new T.Color(u > 0.323 && u < 0.413 ? '#ff8b38' : '#2469c6');
  if (y < -0.077) return new T.Color('#ffdc71');
  return new T.Color(y > 0.11 ? '#167f76' : '#3ee495').lerp(new T.Color('#15a8bb'), 0.35 + onda * 0.27);
}

/** Se interpola el perfil por tramos cortos. La normal cambia con la
 * curvatura para que la luz siga al pez cuando da el golpe de cola. */
function tronco(grupo: T.Group, especie: Especie) {
  const perfil = cuerpos[especie];
  const vertices: number[] = [], indices: number[] = [], colores: number[] = [];
  const n = 24, k = especie === 'pejeverde' ? 8 : 6;
  for (let i = 0; i <= k * (perfil.length - 1); i++) {
    const m = Math.min(Math.floor(i / k), perfil.length - 2);
    const [x, c, ry, rz] = perfil[m].map((p, j) => T.MathUtils.lerp(p, perfil[m + 1][j], i / k - m));
    for (let j = 0; j < n; j++) {
      const a = j * 2 * PI / n;
      const y = c + ry * cos(a), z = rz * sin(a);
      const color = piel(especie, x, y, z);
      vertices.push(x, y, z);
      colores.push(color.r, color.g, color.b);
      if (i) {
        const u = (i - 1) * n + j, v = (i - 1) * n + (j + 1) % n;
        indices.push(u, v, u + n, u + n, v, v + n);
      }
    }
  }
  const fin = vertices.length / 3 - n;
  for (let j = 1; j < n - 1; j++)
    indices.push(0, j + 1, j, fin, fin + j, fin + j + 1);
  const g = new T.BufferGeometry();
  const posicion = new T.Float32BufferAttribute(vertices, 3);
  posicion.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', posicion);
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.boundingSphere = new T.Sphere(new T.Vector3(), 1.16);
  grupo.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.59 })));
  const normales = g.attributes.normal;
  const inicial = normales.array.slice();
  const punta = perfil[0][0];
  return (fase: number, fuerza: number, cola: T.Group) => {
    for (let i = 0; i < posicion.count; i += n) {
      const x = vertices[i * 3];
      if (x >= 0.101) break;
      const u = (0.101 - x) / (0.101 - punta);
      const a = fase - u * 2.24;
      const z = fuerza * u * u * sin(a);
      const derivada = fuerza * u * (2 * sin(a) - 2.24 * u * cos(a)) / (0.101 - punta);
      const giro = Math.atan(derivada), s = sin(giro), c = cos(giro);
      if (!i) {
        cola.position.set(x, perfil[0][1], z);
        cola.rotation.y = giro;
      }
      for (let h = i; h < i + n; h++) {
        const j = h * 3;
        posicion.setXYZ(h, x + vertices[j + 2] * s, vertices[j + 1], z + vertices[j + 2] * c);
        normales.setXYZ(h, inicial[j] * c + inicial[j + 2] * s, inicial[j + 1], inicial[j + 2] * c - inicial[j] * s);
      }
    }
    posicion.needsUpdate = normales.needsUpdate = true;
  };
}

type Vertice = [number, number, number];

/** Radios que parten del mismo punto de inserción. El borde fino recorta
 * cada aleta sobre el agua y hace legible la orientación al girar. */
function aleta(grupo: T.Group, base: Vertice, radios: Vertice[], color: string, borde: string) {
  const pos: number[] = [], rgb: number[] = [];
  const medio = new T.Color(color), filo = new T.Color(borde);
  const origen = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  function punto(p: T.Vector3, c: T.Color) {
    pos.push(p.x, p.y, p.z);
    rgb.push(c.r, c.g, c.b);
  }
  for (let i = 1; i < radios.length; i++) {
    a.set(...radios[i - 1]);
    b.set(...radios[i]);
    const tono = medio.clone().multiplyScalar(i % 2 ? 0.83 : 1.12);
    const u = a.clone().multiplyScalar(0.878), v = b.clone().multiplyScalar(0.878);
    punto(origen, medio); punto(u, tono); punto(v, tono);
    punto(u, tono); punto(a, filo); punto(b, filo);
    punto(u, tono); punto(b, filo); punto(v, tono);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.71 }));
  mesh.position.set(...base);
  grupo.add(mesh);
  return mesh;
}

function meroOPejeverde(grupo: T.Group, cola: T.Group, mero: boolean) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const dorso = mero ? '#763f33' : '#007f81', raya = mero ? '#ffc06a' : '#70e9fe';
  const base = mero ? '#b76233' : '#ef653d';
  const extremo: Vertice[] = [];
  for (let i = -7; i <= 7; i++) {
    const f = i / 7, y = f * (mero ? 0.247 : 0.253);
    const x = mero ? -0.31 + 0.143 * f * f : -0.104 - 0.163 * f ** 4;
    extremo.push([x, y, 0]);
  }
  aleta(cola, [0.048, 0, 0], extremo, dorso, mero ? '#fff1be' : '#34e2ed');
  const dorsal: Vertice[] = [[-0.58, 0.062, 0]];
  for (let i = 0; i <= 15; i++) {
    const f = i / 15;
    const h = (mero ? 0.141 : 0.077) * Math.sin(2.46 * f);
    dorsal.push([f - 0.58, (mero ? 0.259 : 0.149) + h + (i % 2 ? 0.016 : 0), 0]);
  }
  dorsal.push([0.42, 0.041, 0]);
  const cresta = aleta(grupo, [0.04, mero ? 0.067 : 0.035, 0], dorsal, dorso, raya);
  const velo = cresta.geometry.attributes.position;
  const especie = mero ? 'mero' : 'pejeverde';
  const largo = 0.101 - cuerpos[especie][0][0];
  const [frecuencia, fuerza] = batido[especie];
  const aletas: T.Mesh[] = [];
  for (const lado of [-1, 1]) {
    const x = mero ? 0.689 : 0.714, y = mero ? 0.093 : 0.043, z = lado * (mero ? 0.215 : 0.091);
    const diametro = mero ? 0.151 : 0.119;
    pieza('#152932', x, y, z, diametro, diametro, 0.061, redondo);
    pieza('#ffce52', x + 0.011, y, z + lado * 0.018, diametro * 0.821, diametro * 0.812, 0.061, redondo);
    pieza('#142032', x + 0.025, y + 0.002, z + lado * 0.038, diametro * 0.51, diametro * 0.54, 0.052, redondo);
    pieza('#fffcee', x + 0.043, y + 0.024, z + lado * 0.058, 0.026, 0.027, 0.026, bola);
    if (mero) {
      pieza('#683e32', 0.383, 0.014, lado * 0.208, 0.184, 0.444, 0.105, redondo, 0, 0, 0.213);
      pieza('#cb7440', 0.427, 0, lado * 0.217, 0.193, 0.471, 0.116, redondo, 0, 0, 0.217);
      pieza('#774633', 0.702, 0.153, lado * 0.183, 0.236, 0.088, 0.075, redondo, 0, 0, -0.365);
      for (let i = 0; i < 6; i++)
        pieza('#ffbf5b', 0.364 + (i % 3) * 0.083, 0.091 - i * 0.039, lado * 0.272, 0.045, 0.025, 0.015, bola);
    } else {
      for (let i = 0; i < 3; i++)
        pieza('#1bbefa', 0.557 + 0.089 * i, -0.026 - i * 0.026, lado * (0.111 - i * 0.012),
          0.086, 0.027, 0.013, bola, 0, 0, -0.381);
    }
    const l = mero ? 1 : 0.622;
    aletas.push(aleta(grupo, [0.297, -0.037, lado * (mero ? 0.209 : 0.099)],
      [[-0.159 * l, 0.073 * l, lado * 0.075], [-0.413 * l, 0.014, lado * 0.18],
        [-0.454 * l, -0.056, lado * 0.187], [-0.42 * l, -0.129 * l, lado * 0.157],
        [-0.293 * l, -0.191 * l, lado * 0.121], [-0.108 * l, -0.136 * l, lado * 0.054]], base, raya));
  }
  if (mero) {
    pieza('#4b2824', 0.861, -0.076, 0, 0.219, 0.086, 0.334, redondo, 0, 0, 0.34);
    pieza('#dc8642', 0.861, -0.037, 0, 0.205, 0.066, 0.372, redondo, 0, 0, 0.34);
  } else pieza('#ff9358', 0.969, -0.056, 0, 0.071, 0.036, 0.088, redondo);
  reunir(grupo, false);
  const boca = new T.Group();
  boca.position.set(mero ? 0.716 : 0.904, mero ? -0.148 : -0.096, 0);
  pieza(mero ? '#dfa24f' : '#ff9960', mero ? 0.119 : 0.044, 0, 0, mero ? 0.397 : 0.108,
    mero ? 0.125 : 0.036, mero ? 0.353 : 0.103, redondo, 0, 0, 0.29);
  reunir(boca, false);
  redondo.dispose();
  grupo.add(boca);
  return (t: number) => {
    for (let j = 0; j < velo.count; j++) {
      const u = Math.max(0, 0.061 - velo.getX(j)) / largo;
      velo.setZ(j, fuerza * u * u * sin(t * frecuencia - u * 2.24));
    }
    velo.needsUpdate = true;
    boca.rotation.z = 0.096 * sin(t * 3.3) - 0.023;
    for (let i = 0; i < 2; i++) {
      aletas[i].rotation.y = (i ? 1 : -1) * (0.226 + 0.316 * sin(t * (mero ? 5 : 8) + i * 0.37));
      aletas[i].rotation.z = 0.189 * cos(t * 5 + i * 0.37);
    }
  };
}

/** Tiburón aplanado. Ojos y espiráculos en el dorso, pectorales
 * extendidas a ras de arena y dos dorsales muy atrás, sobre la cola. */
function angelote(grupo: T.Group, cola: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const arena = '#bb946f', ocre = '#856048', crema = '#f5d399';
  const pliegues: T.Mesh[] = [];
  for (const lado of [-1, 1]) {
    const l = lado;
    pliegues.push(aleta(grupo, [0.451, 0.008, l * 0.158], [
      [0.184, 0.001, l * 0.045], [0.071, 0.021, l * 0.174], [-0.064, 0.034, l * 0.296],
      [-0.242, 0.023, l * 0.416], [-0.407, -0.003, l * 0.458], [-0.494, -0.027, l * 0.431],
      [-0.449, -0.061, l * 0.31], [-0.428, -0.079, l * 0.14], [-0.354, -0.065, l * -0.07],
    ], arena, crema));
    aleta(grupo, [-0.045, -0.015, l * 0.067], [
      [0.179, 0.004, l * 0.022], [0.094, -0.02, l * 0.186], [-0.128, -0.04, l * 0.273],
      [-0.261, -0.05, l * 0.217], [-0.157, -0.062, l * -0.014],
    ], arena, crema);
    pieza(ocre, 0.717, 0.07, l * 0.12, 0.127, 0.073, 0.084, bola);
    pieza('#f3c762', 0.735, 0.094, l * 0.119, 0.092, 0.049, 0.064, bola);
    pieza('#1e2732', 0.75, 0.11, l * 0.121, 0.061, 0.03, 0.043, bola);
    pieza('#fffbdf', 0.764, 0.124, l * 0.122, 0.018, 0.012, 0.023, bola);
    pieza('#463636', 0.608, 0.094, l * 0.114, 0.069, 0.019, 0.043, bola);
    pieza('#f1cca1', 0.976, -0.046, l * 0.128, 0.124, 0.027, 0.018, bola, 0, l * -0.44);
    for (let i = 0; i < 6; i++)
      pieza(i % 2 ? crema : ocre, 0.254 + i * 0.058, 0.063 + i * 0.001, l * 0.162,
        0.038, 0.018, 0.033, bola);
  }
  for (const x of [-0.328, -0.622])
    aleta(grupo, [x, 0, 0], [[0.119, 0.019, 0], [0.05, 0.09, 0], [-0.065, 0.18, 0], [-0.095, 0.16, 0],
      [-0.07, 0.096, 0], [-0.107, 0.027, 0]], ocre, crema);
  aleta(cola, [0.087, 0, 0], [[0, 0.023, 0], [-0.089, 0.109, 0], [-0.17, 0.143, 0],
    [-0.141, 0.022, 0], [-0.211, -0.086, 0], [-0.139, -0.115, 0], [-0.043, -0.052, 0]], ocre, crema);
  reunir(grupo, false);
  return (t: number) => {
    const subir = 0.031 * sin(t * 2.98);
    pliegues[0].rotation.x = subir;
    pliegues[1].rotation.x = -subir;
  };
}

export function pezDeLaBocana(especie: Especie) {
  const grupo = new T.Group(), cola = new T.Group();
  grupo.name = especie;
  grupo.scale.setScalar(escala[especie]);
  grupo.add(cola);
  const flexionar = tronco(grupo, especie);
  const mover = especie === 'angelote' ? angelote(grupo, cola) : meroOPejeverde(grupo, cola, especie === 'mero');
  const [frecuencia, fuerza] = batido[especie];
  let ultimo = -1;
  return { grupo, actualizar(t: number) {
    if (t === ultimo) return;
    ultimo = t;
    const { x, y, z, giro, cabeceo } = nadar(especie, t);
    grupo.position.set(x, y, z);
    grupo.rotation.set(0, giro, cabeceo, 'YXZ');
    flexionar(t * frecuencia, fuerza, cola);
    mover(t);
  } };
}
