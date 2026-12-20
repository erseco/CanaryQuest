import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { pintarOceano } from '../horizonte';
import { ALTO, orilla } from '../sitios/estaca-plano';
import { ESTACA as t, PASEO_ESTACA as s } from '../../data/dialogos';
import { cinta } from './muelles';
const { sin, cos, min, max, hypot, PI, atan2 } = Math;
const { lerp } = T.MathUtils;

export function horizonteEstaca() {
  const b = document.createElement('canvas');
  b.width = 1536;
  b.height = 448;
  const c = b.getContext('2d')!;
  pintarOceano(c);
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    c.moveTo(6, 352);
    for (let k = 0; k < 120; k++) {
      const u = k / 119;
      const h =
        (148 - 32 * i + 36 * cos(9 * u + i) + 19 * sin(26 * u) + 7 * sin(97 * u + 3 * i)) * sin(PI * u) ** 0.49;
      c.lineTo(6 + u * 1524, 352 - h);
    }
    c.lineTo(1530, 352);
    c.fillStyle = i ? '#8a7883' : '#ab9aab';
    c.fill();
  }
  for (const [x, y, w] of [
    [121, 248, 172],
    [546, 162, 315],
    [921, 186, 192],
    [1295, 245, 181],
  ]) {
    c.fillStyle = '#ffefdac9';
    c.beginPath();
    c.moveTo(x, y);
    for (let j = 0; j < 21; j++)
      c.lineTo(x + (w * j) / 20, y - (13 + 6 * sin(4 * j) + cos(j) * 4) * sin((j * PI) / 20));
    c.fill();
  }
  const mapa = new T.CanvasTexture(b);
  mapa.colorSpace = T.SRGBColorSpace;
  return mapa;
}

function monte(o: Obras, m: Muros) {
  const {
    t: {
      pieza,
      azar,
      formas: { esfera },
    },
  } = o;
  const v: number[] = [],
    indices: number[] = [],
    colores: number[] = [];
  const estratos = [
    '#594644',
    '#786054',
    '#624e47',
    '#81584b',
    '#ad7152',
    '#73493b',
    '#84614f',
    '#604446',
    '#906953',
    '#ad7e54',
    '#846350',
    '#794e3f',
    '#684d4b',
    '#987452',
    '#997858',
    '#77634f',
  ];
  const perfil = [
    -2.75, 0.081, 0.357, 1.975, 3.349, 4.718, 5.673, 7.592, 8.243, 10.43, 11.114, 13.946, 16.573, 17.425, 20.44,
    24.637,
  ];
  // El pie del risco deja sitio a la franja diagonal del barrio.
  const orla = [
    [-38, 64],
    [-34, 54],
    [-33, 45],
    [-28.13, 36],
    [-28.431, 20],
    [-28.18, 12],
    [-25.922, 6],
    [-20.32, -1.98],
    [-15.46, -8.739],
    [-11.217, -14.53],
    [-10.563, -23.184],
    [-7.104, -26.05],
    [-1.42, -27.1],
    [12.156, -26.185],
    [20.71, -27.232],
    [25.74, -22.87],
    [28.67, -22.449],
    [31.142, -26.425],
    [39.44, -30.065],
    [46.457, -39.424],
    [60.12, -61.34],
  ];
  const pt = (i: number, u: number) => lerp(orla[i][0], orla[i + 1][0], u);
  const pz = (i: number, u: number) => lerp(orla[i][1], orla[i + 1][1], u);
  let linea = 0;
  const perfilRisco = (x: number, z: number, dx: number, dz: number) => {
    const n = perfil.length;
    const razon = 0.68 + 0.096 * sin(linea * 0.27) + 0.14 * cos(0.48 * linea) + 0.071 * azar();
    const a = 0.192 * sin(0.234 * x - 0.152 * z) + 0.128 * cos(0.28 * z) + 0.856;
    for (let j = 0; j < n; j++) {
      const g = j / (n - 1),
        hueco = j === 5 || j === 9 || j === 12;
      const h = perfil[j],
        f = j < 2 ? 0 : max(0.421, h * razon + (hueco ? -0.33 : 0.5) + azar() * 0.45);
      const px = x + dx * f,
        pz = z + dz * f;
      const cota =
        j < 2 ? h : h * (1 + (a - 1) * g) + (0.582 * sin(linea * 0.681) + azar() * 0.47 - 0.149) * min(1, g * 3);
      const arco = T.MathUtils.smoothstep(max(-21.8 - px, -25.1 - pz, pz + 14.76), 0, 3.8);
      const y = min(cota, ALTO * T.MathUtils.clamp((-px - 5.61) / 8.163, 0, 1) - 0.362 + arco * 22.39);
      const color = new T.Color(estratos[j]).multiplyScalar(0.69 + azar() * 0.457);
      if (j > 2 && azar() < 0.089) color.lerp(new T.Color('#9c9252'), 0.45);
      v.push(px, y, pz);
      colores.push(color.r, color.g, color.b);
      const b = v.length / 3 - 1;
      if (linea && j) indices.push(b - n - 1, b - 1, b, b - n - 1, b, b - n);
      if (j > 1 && j < 13 && azar() < 0.183 && arco > 0.23) {
        const r = 0.079 + 0.368 * azar();
        pieza(
          esfera,
          ['#80823b', '#aa913d', '#88a254', '#605f37'][j % 4],
          px,
          y + r * 0.136,
          pz,
          r * 1.49,
          r,
          r * 1.18,
          0.762,
          linea,
          0.605,
        );
      }
    }
    linea++;
  };
  for (let i = 0; i < orla.length - 1; i++) {
    const n = Math.ceil(hypot(pt(i, 0) - pt(i, 1), pz(i, 0) - pz(i, 1)) / 0.995);
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const f = T.MathUtils.smoothstep(i + u, 7, 13);
      perfilRisco(pt(i, u), pz(i, u), -1 + f, -f);
    }
  }
  // El océano se extiende por debajo de toda la isla. Al apartar el
  // risco para ver al viajero, debe quedar la ladera detrás de las casas.
  // El borde oriental sigue la curva de la carretera hasta el Varadero.
  const ancho = 12;
  for (let i = 0; i < 57; i++) {
    const z = -63 + 1.93 * i;
    const borde = z <= -28 ? 23.105 : z <= -25 ? -2.401 : z < -14.31 ? -6.575 : orilla(z) - 3.771;
    for (let j = 0; j < ancho; j++) {
      const x = j === 0 ? borde : lerp(borde - 2.481, -78.552, (j - 1) / (ancho - 2));
      const d = max(0, -z - 27.527, orilla(max(z, -15)) - 5.13 - x);
      const h = min(9.428, d * 0.359);
      const y = min(h, -z > 23.169 ? ALTO + 4.32 : alturaFondo(x, z)) - 0.392 + 0.112 * cos(x * 2.7 + z);
      const color = new T.Color(estratos[(j + i * 3) % estratos.length]).multiplyScalar(0.671 + 0.108 * cos(i + j));
      v.push(x, y, z);
      colores.push(color.r, color.g, color.b);
      const b = v.length / 3 - 1;
      if (j && i) indices.push(b - ancho - 1, b - 1, b, b - ancho - 1, b, b - ancho);
    }
  }
  function alturaFondo(x: number, z: number) {
    return z < -16.13 ? ALTO * T.MathUtils.clamp((-x - 5.61) / 8.163, 0, 1) : 5.13;
  }
  const g = new T.BufferGeometry();
  for (const [nombre, datos] of [
    ['position', v],
    ['color', colores],
  ] as const)
    g.setAttribute(nombre, new T.Float32BufferAttribute(datos, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.963,
    flatShading: true,
  });
  const risco = new T.Mesh(g, material);
  risco.castShadow = risco.receiveShadow = true;
  o.t.escena.add(risco);
  o.recortables.push(material);
  // El muro alto lleva dos horquillas. Las marcas blancas del pretil se
  // interrumpen al pasar por el trozo curvo encima de las casas.
  const vuelta = [
    [-33.51, 46, 3.707],
    [-30.751, 28, 5.139],
    [-31.363, 13, 6.311],
    [-28.327, 5, 7.416],
    [-23.757, -4.76, 8.341],
    [-23.412, -14.481, 9.725],
    [-23.714, -17.612, 10.314],
    [-25.361, -18.48, 10.656],
    [-27.161, -17.347, 11.12],
    [-28.337, -11.346, 12.331],
    [-31.78, -1.439, 13.814],
    [-38.541, 9.474, 15.77],
  ];
  for (let i = 1; i < vuelta.length; i++) {
    const [x, z, y] = vuelta[i - 1],
      [a, b, h] = vuelta[i],
      w = hypot(a - x, b - z);
    m.muro([x, y, z], [a, h, b], 0.16, 1.924, false, i < 7 ? 5.85 : 3.85);
    for (const [color, k, alto] of [
      ['#676061', 0.163, 0.09],
      ['#f5e2c6', 0.318, 0.245],
    ] as const) {
      pieza(
        o.t.formas.caja,
        color,
        (x + a) / 2 + (k > 0.22 ? 0.655 : 0),
        (y + h) / 2 + k,
        (z + b) / 2,
        w + 0.318,
        alto,
        k > 0.22 ? 0.164 : 1.923,
        0,
        -atan2(b - z, a - x),
        atan2(h - y, w),
      );
    }
  }
}
function casas(o: Obras, m: Muros) {
  const {
    cal,
    bloque,
    t: {
      pieza,
      formas: { esfera },
      azar,
    },
  } = o;
  function casa(x: number, y: number, z: number, w: number, d: number, n: number, lateral = false, teja = false) {
    const tono = ['#f5eada', '#d8e6e3', '#e6c8a9', '#f2dbc5', '#fffbec'][Math.floor(azar() * 5)];
    const alto = n * 1.657;
    m.muro([x - w * 0.5 - 0.294, y - 0.13, z], [x + w * 0.5 + 0.294, y - 0.13, z], 0.086, d + 0.724, false, y + 0.64);
    cal(x, y + alto / 2, z, w, alto, d, tono);
    function parte(dx: number, h: number, dz: number, a: number, b: number, c: number, color: string) {
      if (lateral) bloque(color, x + w / 2 + dz, y + h, z - dx, c, b, a);
      else bloque(color, x + dx, y + h, z + d / 2 + dz, a, b, c);
    }
    const frente = lateral ? d : w;
    for (let i = 0; i < n; i++) {
      const h = i * 1.657;
      for (let j = 0; j < 3; j++) {
        const a = frente * (j - 1) * 0.309;
        parte(a, h + (j === 0 ? 0.655 : 0.918), 0.035, 0.662, j === 0 ? 1.31 : 0.725, 0.076, '#516c76');
        parte(a - 0.223, h + 0.914, 0.065, 0.132, 0.784, 0.074, '#547f80');
        parte(a + 0.221, h + 0.914, 0.065, 0.132, 0.784, 0.074, '#709090');
        parte(a, h + 0.909, 0.079, 0.031, 0.75, 0.029, '#f8f2d9');
        parte(a, h + 1.317, 0.091, 0.811, 0.075, 0.121, '#faf1e3');
      }
      if (!i) continue;
      parte(0, h, 0.266, frente + 0.173, 0.131, 0.817, '#fbedd5');
      parte(0, h + 0.533, 0.624, frente + 0.141, 0.05, 0.077, '#faf3e6');
      for (let j = 0; j <= 15; j++) parte(frente * (j / 15 - 0.5), h + 0.292, 0.607, 0.035, 0.53, 0.04, '#f5ecde');
      for (const a of [-0.403, 0.398]) {
        parte(a * frente, h + 0.182, 0.449, 0.294, 0.259, 0.275, '#c45a36');
        pieza(
          esfera,
          '#68913c',
          x + (lateral ? w / 2 + 0.429 : a * frente),
          y + h + 0.343,
          z + (lateral ? -a * frente : d / 2 + 0.437),
          0.24,
          0.19,
          0.272,
        );
      }
    }
    cal(x, y + alto + 0.038, z, w + 0.219, 0.144, d + 0.254);
    if (teja) o.tejado(x, y + alto + 0.182, z, w + 0.417, d + 0.492, 0.731, true);
    else {
      cal(x, y + alto + 0.162, z + d * 0.5, w + 0.108, 0.294, 0.108);
      cal(x + w * 0.5, y + alto + 0.162, z, 0.112, 0.294, d + 0.092);
      bloque('#b8b2a1', x - 0.39, y + alto + 0.414, z, 0.699, 0.701, 0.783);
    }
  }
  for (const [x, z, y, w, d, n] of [
    [-30.86, 23, 4.2, 3.519, 4.115, 2],
    [-29.84, 8.81, 3.487, 3.224, 4.62, 1],
    [-25.72, 1.777, 3.772, 4.102, 4.577, 2],
    [-22.182, -2.323, 4.418, 3.554, 3.361, 1],
    [-17.332, -9.314, 1.778, 3.47, 3.041, 2],
    [-14, -13.7, 1.617, 3.728, 2.947, 1],
  ]) {
    casa(x, y, z, w, d, n, true, x === -25.72);
  }
  casa(-16.94, 3.927, -25.249, 4.252, 3.135, 2, false, true);
  casa(-10.526, 5.155, -25.973, 4.159, 3.298, 1);
  casa(-4.113, 5.514, -30.412, 3.438, 2.615, 2);
  casa(17.335, 4.365, -29.276, 4.581, 3.962, 2);
  casa(24.637, 5.36, -26.334, 3.415, 3.848, 1);
}

function subida(o: Obras, m: Muros) {
  const {
    bloque,
    rotulo,
    t: {
      formas: { caja, esfera },
      pieza,
      azar,
    },
  } = o;
  const madera = '#854628',
    cresta = '#be7848';
  const nombre = t.subida.nombre;
  const altura = (x: number) => ALTO * T.MathUtils.clamp((-x - 5.61) / 8.163, 0, 1);
  // Macizo continuo por debajo de las losas, con el mismo ángulo que el suelo.
  const y = atan2(-ALTO, 8.163),
    w = hypot(8.163, ALTO);
  pieza(caja, '#c3986f', -9.6915 + sin(y) * 0.103, ALTO * 0.5 - cos(y) * 0.103, -19.256, w, 0.206, 2.919, 0, 0, y);
  for (let i = 0; i < 20; i++) {
    const x = -5.815 - i * 0.40815;
    pieza(caja, '#956f52', x, altura(x) + 0.006, -19.256, 0.026, 0.014, 2.775, 0, 0, y);
  }
  for (const z of [-20.721, -17.847]) {
    m.muro([-13.773, ALTO - 0.084, z], [-5.61, -0.084, z], 0.081, 0.247, false, 4.051);
    for (let i = 0; i < 9; i++) {
      const x = -5.61 - i * (8.163 / 8);
      bloque(madera, x, altura(x) + 0.476, z, 0.105, 1.072, 0.125);
    }
    for (const h of [0.427, 0.951])
      pieza(caja, h > 0.5 ? cresta : madera, -9.6915, ALTO / 2 + h, z, w + 0.14, 0.108, 0.107, 0, 0, y);
  }
  bloque('#cfaa74', -16.971, ALTO - 0.279, -19.744, 6.45, 0.558, 6.776);
  m.muro([-20.094, ALTO - 0.109, -16.545], [-13.663, ALTO - 0.109, -16.545], 0.143, 0.365, false, 5.204);
  for (let i = 0; i < 7; i++) bloque(madera, -19.915 + i, ALTO + 0.454, -16.41, 0.125, 0.902, 0.135);
  for (const h of [0.41, 0.853]) bloque(cresta, -16.92, ALTO + h, -16.41, 6.451, 0.131, 0.149);
  o.tocar(nombre, madera, -16.953, ALTO + 1.184, -16.333, 2.036, 0.702, 0.136);
  rotulo(nombre, s.calle, -16.962, ALTO + 1.184, -16.408, 1.963, 0.518, '#fce5b5', '#76482d', PI);
  for (const d of [-1, 1]) {
    const x = d < 0 ? -18.813 : -14.414;
    bloque(madera, x, ALTO + 0.937, -23.049, 0.139, 1.921, 0.134);
    rotulo(nombre, d < 0 ? s.cota : s.ramal, x, ALTO + 1.776, -22.961, 2.415, 0.486, '#fff2c8', '#80462c');
    bloque(madera, x, ALTO + 1.767, -23.06, 2.498, 0.566, 0.117);
    for (let i = 0; i < 11; i++) {
      const a = (2 * PI * i) / 11;
      pieza(
        esfera,
        i % 3 === 0 ? '#88963a' : '#5c7935',
        x + d * 2.162 + azar() * 0.713 * cos(a),
        ALTO + 0.217,
        -22.799 + 0.491 * sin(a),
        0.427,
        0.486,
        0.417,
        0.327,
        i,
      );
    }
  }
  for (const z of [-21.383, -19.897, -18.116]) {
    const x = -20.872;
    pieza(esfera, '#9b7958', x, ALTO - 0.339, z, 1.16, 0.948, 1.158, 0.315, z);
    for (let i = 0; i < 9; i++)
      pieza(
        o.t.formas.piramide,
        '#657940',
        x + cos(i) * 0.346,
        ALTO + 0.659,
        z + sin(i) * 0.348,
        0.187,
        0.454 + azar() * 0.88,
        0.176,
        sin(i),
        0,
        -cos(i),
      );
  }
  cinta(o, '#73422a', -3.154, -18.983, -5.389, -18.983, 2.318, 0.086, 0.516);
  bloque(madera, -4.317, 1.205, -19.023, 0.124, 2.409, 0.125);
  rotulo(nombre, s.calle, -4.275, 2.318, -18.922, 2.126, 0.429, '#ffffdc', '#79522a');
  // Relleno por debajo del barrio, a espaldas de la avenida.
  bloque('#785e4a', -8.99, -1.227, -20.873, 5.803, 2.322, 12.143);
  bloque('#765944', -18.397, 0.921, -20.817, 9.245, 4.472, 8.917);
  bloque('#886448', -18.8, 2.258, -24.137, 11.116, 2.026, 2.315);
  for (let i = 0; i <= 11; i++) {
    const x = -19.832 + i * 0.524;
    bloque('#bb905f', x, ALTO + 0.003, -19.684, 0.027, 0.009, 6.642);
  }
  for (const z of [-19.645, -18.241, -21.03]) bloque('#be9c6a', -16.971, ALTO + 0.004, z, 6.402, 0.01, 0.03);
  for (let i = 0; i < 42; i++) {
    const z = -14.94 + i * 1.033,
      x = orilla(z) - 5.836;
    pieza(esfera, i % 3 ? '#645242' : '#9a8059', x, -0.741, z, 1.032 + azar() * 0.511, 0.964, 1.684, 0.072, i, 0.104);
  }
}
export function barrio(o: Obras, m: Muros) {
  monte(o, m);
  subida(o, m);
  casas(o, m);
}
