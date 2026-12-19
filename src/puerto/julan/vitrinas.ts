import * as T from 'three';
import { posicionMuestra, surco } from '../../sistemas/Exposicion';
import { tallerDePiezas } from '../piezas';

const { sin, cos, PI } = Math;
const piedras = ['#7b6256', '#8c7366', '#564747', '#9c7d68', '#64544f', '#65575a'];
const hojas = ['#5b7038', '#869239', '#8a9e3e', '#9bab41'];
const laton = '#e0a14d';

/** Piezas pintadas sobre tres discos de madera que se pueden acercar al borde. */
function paisajeMiniatura(indice: number, g: T.Group, espuma: T.Group) {
  const { pieza, reunir, bola, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 32);
  const cono = new T.CylinderGeometry(0.08, 0.51, 1, 10);
  pieza('#b28354', 0, 0.024, 0, 1.116, 0.046, 1.116, disco);
  pieza('#e1b46c', 0, 0.051, 0, 1.093, 0.025, 1.093, disco);
  function piedra(i: number, x: number, y: number, z: number, r: number) {
    pieza(piedras[i % piedras.length], x, y, z, 1.23 * r, 0.764 * r, r, bola, i * 0.026, i * 0.32, i * 0.243);
  }
  function mato(x: number, z: number) {
    for (let i = 0; i < 6; i++)
      pieza(
        hojas[i % 4],
        x + 0.045 * sin(i),
        0.091,
        z + 0.043 * cos(i),
        0.047,
        0.139,
        0.043,
        bola,
        0.46 * cos(i),
        0,
        -0.52 * sin(i),
      );
  }
  for (let i = 0; i < 16; i++) {
    const a = i * 0.422;
    if (indice === 0 && cos(a) > 0.046) continue;
    piedra(i, 0.472 * sin(a), 0.067, 0.469 * cos(a), 0.064 + 0.021 * sin(a));
  }
  if (indice === 0) {
    const agua = new T.CylinderGeometry(0.5, 0.5, 1, 24, 1, false, -PI / 2, PI);
    pieza('#217d80', 0, 0.078, 0, 1.074, 0.042, 1.074, agua);
    const ola = tallerDePiezas();
    for (let j = 0; j < 21; j++) {
      const a = 2.399 * j,
        r = 0.32 + 0.114 * sin(j);
      ola.pieza(
        j % 3 ? '#8fdfbf' : '#f1f0c2',
        sin(a) * r,
        0.102 + (j % 3) * 0.001,
        0.051 + Math.abs(cos(a)) * r,
        0.116,
        0.005,
        0.012,
        cubo,
        0,
        0.473 * cos(j),
      );
    }
    ola.reunir(espuma, false);
    g.add(espuma);
    for (let i = 0; i < 11; i++) piedra(i, -0.44 + i * 0.087, 0.077, 0.007 + 0.042 * sin(i * 0.874), 0.092);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39,
        r = 0.28 * Math.sqrt(i / 26),
        x = 0.072 + sin(a) * r,
        z = -0.204 + cos(a) * r * 0.529;
      const h = 0.085 + 0.088 * (1 - r / 0.285);
      pieza(i % 3 ? '#fff3c4' : '#efa56f', x, h, z, 0.112, 0.101, 0.102, cono, 0.374 * sin(i), a, 0.374 * cos(i));
      pieza('#bf7150', x, h + 0.012, z, 0.109, 0.016, 0.105, disco, 0.37 * sin(i), a, 0.37 * cos(i));
    }
    mato(-0.302, -0.233);
    agua.dispose();
  } else if (indice === 1) {
    pieza('#e9c48d', 0, 0.069, 0, 0.744, 0.021, 0.744, disco);
    for (let j = 0; j < 2; j++)
      for (let i = 2; i < 19; i++) {
        const a = (i * PI) / 10 + 0.113 * j;
        const r = 0.33 + 0.014 * sin(i);
        pieza(
          piedras[(i + 3 * j) % 6],
          r * sin(a),
          0.104 + 0.068 * j,
          r * cos(a),
          0.122,
          0.094,
          0.133,
          bola,
          0.13,
          a,
          0.243 * sin(i),
        );
      }
    for (const a of [-1.273, 0.714, 2.1]) mato(0.431 * sin(a), 0.451 * cos(a));
  } else {
    const arbol = (x: number, z: number, h: number) => {
      pieza('#683e29', x, 0.075 + h * 0.41, z, 0.052, 0.77 * h, 0.048, disco);
      for (let i = 0; i < 9; i++) {
        const a = 2.4 * i,
          r = 0.109 - 0.011 * i;
        pieza(
          hojas[Math.floor(i / 3)],
          x + r * sin(a),
          0.071 + h * (0.611 + 0.048 * i),
          z + r * cos(a),
          0.196 - 0.007 * i,
          h * 0.264,
          0.197 - 0.005 * i,
          bola,
          0.182,
          a,
          0.322 * sin(i),
        );
      }
    };
    arbol(-0.297, -0.21, 0.484);
    arbol(-0.351, 0.026, 0.356);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 17; i++) {
        const a = ((i + 0.554 * (j % 2)) * PI * 2) / 17;
        if (j !== 3 && cos(a) > 0.85) continue;
        const r = 0.223 - 0.009 * j;
        pieza(
          piedras[(i + j) % 6],
          0.133 + r * sin(a),
          0.093 + 0.056 * j,
          -0.076 + r * cos(a),
          0.083,
          0.062,
          0.079,
          cubo,
          0.026 * sin(i),
          a,
        );
      }
    pieza('#6d5041', 0.135, 0.3, -0.081, 0.412, 0.035, 0.416, disco);
    for (let i = 0; i < 7; i++) piedra(i, 0.166 + 0.097 * sin(i * 0.411), 0.072, 0.128 + 0.047 * i, 0.047);
    mato(-0.202, 0.242);
    mato(0.394, 0.067);
  }
  reunir(g);
  disco.dispose();
  cono.dispose();
}

function grabado(i: number, g: T.Group) {
  const { pieza, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  pieza(laton, 0, 0.03, 0, 1.121, 0.064, 1.121, disco);
  pieza('#462e30', 0, 0.068, 0, 1.083, 0.036, 1.083, disco);
  pieza('#584441', 0, 0.102, 0, 0.731, 0.079, 0.619);
  reunir(g);
  disco.dispose();
  const n = 55,
    vertices: number[] = [],
    tintes: number[] = [],
    triangulos: number[] = [];
  const tono = new T.Color('#79696a');
  for (let b = 0; b <= n; b++)
    for (let a = 0; a <= n; a++) {
      const u = (2 * a) / n - 1,
        v = (2 * b) / n - 1;
      const x = 0.448 * u * (1 - 0.116 * v ** 6) + 0.006 * sin(v * 13);
      const z = 0.387 * v * (1 - 0.142 * u ** 6) + 0.009 * sin(u * 11);
      const d = surco(i, x, z);
      const veta = 0.226 * sin(11 * u + v * 6) + 0.274 * cos(v * 19 - u * 8) + 0.203 * sin(u * 24 - v * 37);
      const borde = Math.max(Math.abs(u), Math.abs(v)) ** 11;
      vertices.push(x, 0.221 + 0.016 * veta - 0.093 * borde - d, z);
      const k = 1.19 + 0.316 * veta - 10.722 * d - 0.3 * borde;
      tintes.push(tono.r * k, tono.g * k, tono.b * k);
      if (a < n && b < n) {
        const j = a + b * (n + 1);
        triangulos.push(j, j + n + 1, j + 1, j + n + 1, j + n + 2, j + 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  geo.setIndex(triangulos);
  geo.computeVertexNormals();
  const piedra = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.962, side: T.DoubleSide }));
  piedra.castShadow = piedra.receiveShadow = true;
  g.add(piedra);
}

export function vitrina(abajo: boolean) {
  const raiz = new T.Group();
  const torno = new T.Group();
  raiz.add(torno);
  const { pieza, reunir } = tallerDePiezas();
  const aro = new T.CylinderGeometry(0.5, 0.5, 1, 64);
  pieza('#35242c', 0, -0.076, 0, 2.685, 0.159, 2.685, aro);
  pieza(laton, 0, -0.033, 0, 2.69, 0.041, 2.69, aro);
  pieza('#916143', 0, 0.014, 0, 2.637, 0.044, 2.637, aro);
  for (let i = 0; i < 36; i++) {
    const a = (i * PI) / 18;
    pieza(
      i % 12 ? '#915b32' : '#f3d685',
      1.281 * sin(a),
      0.047,
      1.281 * cos(a),
      0.044,
      0.026,
      i % 12 ? 0.053 : 0.151,
      undefined,
      0,
      a,
    );
  }
  reunir(torno);
  aro.dispose();
  const escenas: T.Group[] = [];
  const espuma = new T.Group();
  for (let i = 0; i < 3; i++) {
    const escena = new T.Group(),
      p = posicionMuestra(i, 0);
    escena.position.set(p.x, 0.049, p.z);
    escena.rotation.y = p.giro;
    if (abajo) grabado(i, escena);
    else paisajeMiniatura(i, escena, espuma);
    torno.add(escena);
    escenas.push(escena);
  }
  return { raiz, torno, escenas, espuma };
}
