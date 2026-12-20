import * as T from 'three';
import { ESTACION } from '../../data/dialogos';
import { grupo, type TallerSalon } from '../pena/madera';
import { metal, cal, haya, acero, letras } from './cristalera';

const { PI, sin, cos, min } = Math;
const carretera = -1.05,
  agua = -1.733;
const rojo = '#cb4534',
  verde = '#116754';
const esquinas = [-9.648, -7.77];
function explanada(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, unir } = o;
  const suelo = grupo(g);
  p('#8e816e', -0.023, -1.473, -7.331, 23.364, 0.805, 32.335);
  p('#595e64', 1.125, carretera - 0.046, -8.712, 18.781, 0.091, 4.259);
  p('#5d6163', 9.301, carretera - 0.045, -16.282, 4.131, 0.09, 13.886);
  p('#aca692', 0, -0.927, -15.663, 11.603, 0.315, 9.437);
  for (const d of [-1, 1]) {
    p('#998c80', d * 5.116, -0.304, -13.751, 0.763, 4.192, 5.56);
    p('#b8a793', d * 4.477, -0.371, 0.265, 0.753, 1.267, 5.895);
  }
  for (let i = 0; i < 12; i++) {
    p(cal, -7.125 + 1.328 * i, carretera + 0.012, -8.715, 0.679, 0.019, 0.054);
    p(cal, 9.273, carretera + 0.012, -10.521 - i * 1.099, 0.056, 0.02, 0.597);
  }
  for (const z of esquinas)
    for (const d of [-1, 1]) {
      p('#ffdc78', 3.042, carretera + 0.009, z + d * 0.135, 0.627, 0.019, 0.058, cubo, 0, d * 0.511);
      p('#ffdc78', 2.441, carretera + 0.008, z, 1.353, 0.016, 0.111);
    }
  for (let i = 0; i < 9; i++) {
    p('#fbf5d6', 11.52, -0.96, -5.27 - 2.125 * i, 0.183, 0.182, 2.127);
    p(metal, 11.519, -0.962, -5.281 - 2.125 * i, 0.191, 0.19, 0.648);
  }
  for (let j = 0; j < 7; j++) {
    const x = 1.174 + j * 0.803,
      z = -6.282;
    p(verde, x, -0.806, z, 0.109, 0.578, 0.106, cilindro);
    p(cal, x, -0.634, z, 0.118, 0.053, 0.115, cilindro);
    p('#eee3ce', 4.974, carretera + 0.013, -6.875 - j * 0.618, 0.79, 0.026, 0.284);
  }
  p(metal, 6.467, 0.037, -6.384, 0.078, 2.156, 0.084);
  p(verde, 6.457, 1.176, -6.384, 0.105, 0.738, 2.704);
  letras(suelo, ESTACION.coches, 6.394, 1.176, -6.384, 2.577, 0.537, verde, cal, -PI / 2);
  // El acceso al garaje oculta la cola al dejar el muelle.
  p('#998c73', 9.39, -1.741, -27.345, 5.886, 1.344, 9.824);
  p('#595e64', 9.302, carretera - 0.046, -27.582, 4.129, 0.09, 9.027);
  for (const d of [-1, 1]) p(cal, 9.227 + d * 2.381, 0.577, -27.494, 0.541, 3.353, 9.618);
  p(cal, 9.229, 2.462, -27.455, 5.24, 0.553, 9.62);
  p('#23567a', 9.22, 2.47, -22.575, 5.273, 0.329, 0.177);
  p(metal, 9.281, 0.44, -31.44, 4.591, 3.162, 0.778);
  unir(suelo);
}
function coche(o: TallerSalon, g: T.Group, color: string) {
  const { p, cubo, cilindro, unir } = o;
  const c = grupo(g);
  p('#343942', 0, 0.014, 0, 2.961, 0.022, 1.314, cilindro);
  p(color, 0, 0.433, 0, 2.722, 0.534, 1.167);
  p('#204052', -0.074, 0.871, 0, 1.546, 0.468, 1.093);
  p(color, -0.112, 1.118, 0, 1.535, 0.114, 1.117);
  for (const d of [-1, 1]) {
    p('#27556b', -0.062 + d * 0.816, 0.836, 0, 0.054, 0.559, 1.012, cubo, 0, 0, d * 0.464);
    p(color, -0.162, 0.862, d * 0.539, 0.092, 0.464, 0.047);
    p(color, -0.089 + d * 0.777, 0.867, 0, 0.106, 0.423, 1.151, cubo, 0, 0, 0.383 * d);
    p('#ece8cd', 1.361, 0.529, d * 0.391, 0.027, 0.154, 0.236);
    p(rojo, -1.363, 0.478, d * 0.422, 0.031, 0.159, 0.219);
    for (const k of [-1, 1]) {
      p('#292736', k * 0.851, 0.236, d * 0.544, 0.479, 0.203, 0.479, cilindro, PI / 2);
      p(acero, k * 0.851, 0.236, d * 0.654, 0.215, 0.015, 0.215, cilindro, PI / 2);
    }
  }
  p(cal, 1.365, 0.298, 0, 0.028, 0.132, 0.368);
  p(metal, 1.37, 0.514, 0, 0.033, 0.184, 0.396);
  unir(c);
  return c;
}
// El coche sale en dirección al mar y dobla hacia la rampa por su carril.
function colas(o: TallerSalon, g: T.Group) {
  const coches = [
    cal,
    '#da5542',
    '#3b7caa',
    '#ebb04b',
    '#b7c6bb',
    '#649992',
    '#b8c5dd',
    '#c48448',
    '#307695',
    cal,
    '#943638',
    '#819ca4',
  ].map((color, i) => ({
    m: coche(o, g, color),
    carril: i % 2,
    paso: Math.floor(i / 2),
  }));
  return (t: number) => {
    for (const { m, carril, paso } of coches) {
      const r = 1.316 + carril * 1.874;
      const reloj = t * (carril ? 1.179 : 1.518);
      const s = ((reloj + 0.426 * sin(1.75 * reloj) + paso * 6.385 + 4.41 + 4.793 * carril) % 38.31) - 18.422;
      const a = min(PI / 2, Math.max(0, s / r));
      const x = 7.075 + min(0, s) + r * sin(a);
      const z = esquinas[carril] - r * (1 - cos(a)) - Math.max(0, s - PI * 0.5 * r);
      m.position.set(x, carretera, z);
      m.rotation.y = a;
    }
  };
}
function darsena(o: TallerSalon, g: T.Group) {
  const { p, cubo, bola, cilindro, viga, unir, azar } = o;
  const puerto = grupo(g);
  const encendidas = grupo(g);
  const destellos: number[][] = [];
  const reflejos: number[][] = [];
  const linterna = (x: number, y: number, z: number, r: number) => {
    destellos.push([x, y, z, r, r, r]);
    for (let j = 0; j < 12; j++) {
      const ancho = 0.069 + 0.105 * (1 + sin(j * 3.061 + x));
      reflejos.push([x - 0.473 - j * 0.298, z + 0.15 * sin(j * 2.166), ancho, j * 0.929 + z]);
    }
  };
  const mar = new T.Mesh(
    new T.PlaneGeometry(99, 123, 17, 19),
    new T.MeshStandardMaterial({ color: '#1d83a0', roughness: 0.421 }),
  );
  mar.rotation.x = -PI / 2;
  mar.position.set(13, agua, -19);
  puerto.add(mar);
  // Silueta de riscos sobre la playa negra, con casas bajas escalonadas.
  for (let i = 0; i < 30; i++) {
    const z = 23 - 2.167 * i;
    const h = 17 + 4 * cos(0.128 * i) + 10 * azar();
    p(i % 3 ? '#865b48' : '#70473c', 37.565, agua + 1.758, z, 14.139, h, 7.49, bola, azar(), 0.391, 0.47 * azar());
    p('#5d4b44', 31.749, agua - 1.11, z, 7.444, 6.133, 5.871, bola, 0.322, i * 0.217);
    p('#795342', 31.649, -0.344, z, 5.386, 4.421, 2.811);
    if (i % 3 === 0) {
      for (let j = 0; j < 7; j++)
        p(
          j % 2 ? '#627542' : '#566038',
          29.156 + azar() * 1.04,
          1.92 + azar() * 0.254,
          z + azar() * 1.292,
          0.995,
          1.337,
          1.502,
          bola,
          0.37,
          j,
        );
    } else {
      const y = 2.617 + 1.625 * azar();
      p(i % 4 === 0 ? '#d59063' : cal, 31.315, y - 1.202, z, 3.257, 3.658, 2.057);
      if (i % 4) destellos.push([29.603, y + 0.066, z - 0.452, 0.031, 0.522, 0.381]);
      p('#915439', 29.47, y - 0.439, z, 0.521, 0.096, 1.917);
      p('#1d4b52', 29.368, y - 0.264, z, 0.066, 0.235, 1.931);
      p('#286474', 29.64, y - 1.131, z, 0.135, 1.131, 0.513);
      p('#8b6951', 28.929, agua + 0.3, z, 3.117, 2.236, 4.776, bola, 0.263, i);
      if (i % 4 === 2) p('#6c4938', 31.637, y + 1.018, z + 0.623, 0.486, 0.669, 0.416);
      p(i % 2 ? '#b65031' : cal, 31.315, y + 0.696, z, 3.371, 0.178, 2.171);
      for (const d of [-1, 1]) p('#336066', 29.66, y + 0.066, z + d * 0.452, 0.08, 0.546, 0.424);
    }
  }
  for (let i = 0; i < 5; i++) {
    const z = -19.14 + 4.357 * i;
    p(metal, 11.38, 0.398, z, 0.088, 2.918, 0.084);
    p(haya, 11.38, 1.887, z, 0.357, 0.172, 0.319);
    p(cal, 11.38, 1.801, z, 0.309, 0.098, 0.256);
    destellos.push([11.38, 1.81, z, 0.331, 0.156, 0.286]);
  }
  // Contradique y tres pantalanes, a escala de la vista desde los prismáticos.
  p('#928a81', 25.315, agua + 0.453, -18.919, 17.114, 1.458, 1.861);
  for (let i = 0; i < 18; i++)
    p(
      i % 2 ? '#584c47' : '#74716e',
      16.654 + 0.773 * i,
      agua + 0.221,
      -18.054,
      1.351,
      2.082,
      1.479,
      bola,
      azar(),
      i * 0.342,
      0.211,
    );
  for (let k = 0; k < 4; k++) {
    p(
      k % 2 ? cal : rojo,
      17.428,
      agua + 1.574 + 0.582 * k,
      -18.911,
      1.046 - 0.056 * k,
      0.609,
      1.046 - 0.056 * k,
      cilindro,
    );
  }
  p(rojo, 17.428, agua + 3.517, -18.911, 1.317, 0.138, 1.317, cilindro);
  p(rojo, 17.428, agua + 4.061, -18.911, 0.633, 0.128, 0.633, cilindro);
  p('#ba8857', 22.739, agua + 0.157, -9.984, 0.757, 0.257, 14.577);
  for (let k = 0; k < 3; k++) {
    const z = -15.214 + k * 5.166;
    for (let j = 0; j < 23; j++) {
      const x = 22.377 - j * 0.239;
      p(j % 2 ? haya : '#ab5e34', x, agua + 0.176, z, 0.218, 0.193, 0.742);
    }
    for (const x of [17.045, 22.443]) {
      p('#5a4d49', x, agua + 0.357, z, 0.178, 0.942, 0.174, cilindro);
      p('#f5ce83', x, agua + 0.838, z, 0.179, 0.147, 0.179, cilindro);
      linterna(x, agua + 0.863, z, 0.195);
    }
  }
  unir(puerto);
  const barcos: T.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const x = 15.761 + (i % 2) * 4.011,
      z = [-16.621, -13.468, -11.698, -7.726][Math.floor(i / 2)] + (i % 2) * 0.12;
    const barca = grupo(g, x, agua, z);
    const col = ['#4386a8', '#d8543e', '#dba333', '#286d8f'][i % 4];
    p(cal, 0, 0.128, 0, 3.236, 0.85, 1.336, o.taza);
    p(col, 0.01, 0.294, 0, 3.142, 0.521, 1.279, o.taza);
    p('#ffdfaa', 0, 0.472, 0, 2.574, 0.188, 0.95, o.taza);
    p(cal, -0.313, 0.716, 0, 0.897, 0.557, 0.816);
    p('#265678', -0.297, 0.863, 0, 0.941, 0.265, 0.842);
    p(cal, -0.319, 1.077, 0, 1.142, 0.193, 0.959);
    p(col, 0.899, 0.543, 0, 0.106, 0.305, 0.651);
    const alto = i % 2 ? 3.322 : 2.266;
    p(acero, -0.35, alto * 0.5, 0, 0.054, alto, 0.054);
    viga(metal, [-0.35, alto, 0], [1.257, 0.49, 0], 0.023);
    p(col, -0.149, alto - 0.195, 0, 0.39, 0.189, 0.027, cubo, 0.078, -0.119);
    unir(barca);
    barcos.push(barca);
    if (i % 2 === 0) linterna(x - 0.35, agua + alto, z, 0.112);
  }
  linterna(17.426, agua + 3.717, -18.919, 0.244);
  const total = destellos.length + reflejos.length;
  const halos = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({
      color: '#ffc053',
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    total,
  );
  halos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  halos.frustumCulled = false;
  const m = new T.Matrix4();
  for (const [i, [x, y, z, w, h, d]] of destellos.entries())
    halos.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z));
  encendidas.add(halos);
  const crestas = grupo(g, 0, agua + 0.014, 0);
  for (let i = 0; i < 514; i++)
    p(
      i % 6 ? '#5eaeba' : '#ace9dd',
      11.811 + 16.07 * azar(),
      0.005 * azar(),
      2.49 - 33.837 * azar(),
      0.044,
      0.006,
      0.134 + azar() * 0.722,
      cubo,
      0,
      0.338 * azar() - 0.17,
    );
  for (let i = 0; i < 215; i++)
    p(
      i % 5 ? '#469ba8' : '#a0d4c7',
      -15 + 29 * azar(),
      0,
      -23.667 - 23.04 * azar(),
      0.13 + 1.05 * azar(),
      0.008,
      0.044,
    );
  unir(crestas);
  const luz = new T.Mesh(
    new T.CylinderGeometry(0.238, 0.239, 0.458, 9),
    new T.MeshBasicMaterial({ color: '#ffd99a' }),
  );
  luz.position.set(17.428, agua + 3.801, -18.911);
  const brillo = new T.Mesh(
    new T.IcosahedronGeometry(0.841, 1),
    new T.MeshBasicMaterial({
      color: '#ff5539',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  luz.add(brillo);
  puerto.add(luz);
  const dia = new T.Color('#247f98'),
    tarde = new T.Color('#38627a'),
    noche = new T.Color('#112c52');
  return (t: number, hora: number) => {
    mar.material.color
      .copy(dia)
      .lerp(tarde, min(1, hora))
      .lerp(noche, Math.max(0, hora - 1));
    for (const [i, b] of barcos.entries()) {
      b.position.y = agua + 0.071 * sin(t * 2.169 + i * 0.733);
      b.rotation.set(0.089 * cos(t * 1.978 + i), 0.018 + 0.056 * sin(t * 0.915 + i * 2), 0.028 * cos(t * 1.896 + i));
    }
    encendidas.visible = hora > 0.321;
    if (encendidas.visible) {
      halos.material.opacity = T.MathUtils.smoothstep(hora, 0.321, 1.635) * 0.872;
      for (let i = 0; i < reflejos.length; i++) {
        const [x, z, r, a] = reflejos[i],
          brisa = sin(t * 3.274 + a);
        halos.setMatrixAt(
          destellos.length + i,
          m.makeScale(0.092, 0.014, r * (1.283 + 0.711 * brisa)).setPosition(x + 0.113 * brisa, agua + 0.028, z),
        );
      }
      halos.instanceMatrix.needsUpdate = true;
    }
    crestas.position.x = 0.144 * cos(t * 1.487);
    crestas.position.z = 0.347 * sin(t * 1.115);
    brillo.material.opacity = (0.179 + 0.354 * hora) * (0.327 + 0.67 * Math.max(0, cos(t * 3)));
  };
}
export function ventanales(o: TallerSalon, sala: T.Group) {
  const g = grupo(sala);
  explanada(o, g);
  const viajar = colas(o, g);
  const mar = darsena(o, g);
  return {
    mover(t: number, hora: number) {
      viajar(t);
      mar(t, hora);
    },
  };
}
