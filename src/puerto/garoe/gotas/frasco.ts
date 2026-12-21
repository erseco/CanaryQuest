import * as T from 'three';
import { grupo, tallerSalon, type TallerSalon } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import type { Marco } from './camara';
import { fondo } from './fondo';
import { cuerpo } from './gota';
const { sin, cos, min, max, sqrt, PI } = Math;

function arbol(o: TallerSalon) {
  const { p, viga, bola, rama, azar } = o;
  const madera = '#854127',
    marron = '#5c3524',
    liquen = '#91aa51';
  // Tronco inclinado, horqueta y ramillas que sobresalen de la copa.
  const base = [-0.756, -0.295, -0.337],
    cruz = [-1.024, 0.823, -0.357],
    codo = [-0.691, 1.744, -0.391];
  viga(marron, base, cruz, 0.522, 0.435, rama);
  viga(madera, cruz, codo, 0.338, 0.317, rama);
  for (let i = 0; i < 8; i++) {
    const a = 2.417 * i;
    viga(
      marron,
      [-0.786, 0.147, -0.371],
      [base[0] + 0.69 * cos(a), -0.273, base[2] + 0.64 * sin(a)],
      0.166,
      0.164,
      rama,
    );
    const v = i / 8;
    p(liquen, -0.681 - 0.289 * v, -0.014 + v * 0.891, -0.107, 0.097, 0.117, 0.148, bola, i, i * 2.7);
  }
  for (const [x, y, z] of [
    [-2.283, 1.649, 0.1],
    [-1.854, 2.214, -0.366],
    [-1.527, 1.803, -1.147],
    [-0.452, 2.253, 0.504],
    [0.606, 1.841, -0.234],
    [0.658, 2.021, -0.978],
    [-0.62, 2.668, -0.149],
  ]) {
    const pie = y >= 2 ? codo : cruz;
    const medio = [0.347 * pie[0] + x * 0.653, 0.746 * pie[1] + y * 0.254, z * 0.742 - 0.063];
    viga(madera, pie, medio, 0.212, 0.199, rama);
    viga(marron, medio, [x, y, z], 0.146, 0.146, rama);
    for (let j = 0; j < 4; j++) {
      const a = j * 2.37,
        u = x + 0.47 * cos(a),
        v = z + 0.46 * sin(a);
      viga(madera, medio, [u, y - 0.16, v], 0.064, 0.06, rama);
      const verde = ['#346132', '#216237', '#548932', '#42762b'][j];
      p(verde, u, y, v, 1.163, 0.856, 1.132, bola, azar(), a);
      for (let k = 0; k < 8; k++) {
        const c = k * 2.411 + 0.53 * j;
        const h = y + azar() * 0.597 - 0.164;
        p(
          h > y + 0.24 ? '#7ea539' : '#3e8838',
          u + 0.531 * cos(c),
          h,
          v + 0.485 * sin(c),
          0.177,
          0.089,
          0.336,
          bola,
          0.439,
          -c + 1.57,
          azar() - 0.511,
        );
      }
    }
  }
}
const linea = [
  [-0.849, -0.293, 1.151],
  [-0.631, -0.656, 1.167],
  [-0.962, -0.883, 1.178],
  [-0.659, -1.194, 1.176],
  [-0.341, -1.298, 1.172],
  [0.187, -1.354, 1.155],
  [0.689, -1.387, 1.179],
  [1.126, -1.438, 1.178],
  [1.889, -1.487, 1.173],
  [2.152, -1.543, 0.889],
  [2.383, -1.663, 0.11],
];
function barranco(o: TallerSalon) {
  const { p, viga, bola, taza, rama, cilindro, azar } = o;
  const colores = ['#8c5a36', '#a36b47', '#704332', '#674332', '#653c2d'];
  const tierra = (x: number) =>
    -0.296 - 0.078 * x - 0.441 * T.MathUtils.smoothstep(x, 0.531, 1.542) - 0.092 * sin(x * 2.638);
  const nivel = (x: number) => -1.581 - 0.083 * x - 0.044 * cos(3.43 * x);
  // Un corte frontal deja a la vista el suelo antiguo bajo el lapilli.
  for (let i = 0; i < 36; i++) {
    const x = -2.934 + i * 0.137,
      h = tierra(x),
      y = nivel(x);
    const fondo = sqrt(3.211 ** 2 - x * x);
    const largo = fondo + 1.061,
      z = (1.061 - fondo) * 0.5;
    p(colores[i % 5], x, (h + y) * 0.5, z, 0.151, h - y + 0.053, largo);
    p(i % 3 ? '#a4472a' : '#ae4721', x, y - 0.128, z + 0.023, 0.159, 0.315, largo + 0.019);
    p('#57373a', x, (y - 2.817) * 0.5, z, 0.157, y + 2.142, largo);
    p(i % 3 ? '#557331' : '#66852e', x, h + 0.004, z, 0.161, 0.13, largo - 0.011);
    for (let k = 0; k < 13; k++) {
      const a = azar(),
        b = azar();
      const d = 0.053 + 0.148 * b;
      p(colores[k % 5], x, y + 0.051 + (h - y - 0.086) * a, 1.067, d, 0.132, d, bola, 2.31 * k, i);
    }
    if (i % 2 === 0) p('#89a844', x, h + 0.041, 0.919, 0.336, 0.186, 0.344, bola, azar(), i);
  }
  for (let i = 0; i < 94; i++) {
    const a = i * 2.43,
      x = 2.951 * cos(a),
      z = 2.967 * sin(a);
    if (x > 1.63 || z > 1.024) continue;
    const h = 0.483 + azar() * 0.936;
    p(colores[i % 4], x, -0.486, z, 0.633, h * 1.526, 0.834, bola, 0.318, i);
    p('#668b3d', x, -0.468 + h * 0.613, z, 0.572, 0.356, 0.512, bola, azar(), 3.317 * i);
  }
  p('#54312f', 2.172, -2.046, 0, 2.11, 0.693, 2.827, cilindro);
  p('#25899a', 2.193, -1.721, -0.081, 1.989, 0.142, 2.514, taza);
  p('#56d2ce', 2.227, -1.673, -0.149, 1.468, 0.067, 2.023, taza);
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12;
    if (cos(a) < -0.37 || (cos(a) < 0.266 && sin(a) > 0.418)) continue;
    p(
      colores[i % 4],
      2.171 + 0.965 * cos(a),
      -1.706,
      1.277 * sin(a),
      0.426,
      0.41 + azar() * 0.291,
      0.479,
      bola,
      azar(),
      a,
    );
  }
  for (let j = 1; j < linea.length; j++) viga('#139ccc', linea[j - 1], linea[j], 0.067, 0.083, rama);
  for (let i = 0; i < 18; i++) {
    const a = azar() + i * 0.347;
    p('#2e2728', -0.257 + 1.93 * sin(a), -1.819 - 0.123 * azar(), 1.14, 0.11, 0.087, 0.065, bola);
  }
  // Tablas del paso y pasamanos de la alberca.
  for (let i = 0; i < 13; i++)
    p(i % 2 ? '#bc7848' : '#d29256', 0.557, -0.131, -1.728 + i * 0.213, 0.831, 0.146, 0.191);
  for (const x of [0.148, 0.966]) for (const z of [-1.64, 0.681]) p('#6f3524', x, -0.36, z, 0.131, 0.684, 0.122);
  viga('#b5652b', [0.972, 0.269, -1.63], [0.972, 0.269, 0.706], 0.089, 0.084, rama);
  for (let i = 0; i < 4; i++) p('#804025', 0.965, 0.059, -1.626 + i * 0.772, 0.078, 0.515, 0.078);
}

// El brillo se coloca a los lados, sin refracción ni una segunda escena.
function vidrio(g: T.Group) {
  const perfil = [
    [3.432, -2.281],
    [3.611, -2.216],
    [3.714, -2.087],
    [3.754, -1.944],
    [3.754, 2.139],
    [3.619, 2.48],
    [3.317, 2.712],
    [2.448, 3.126],
    [1.566, 3.714],
    [1.421, 3.822],
    [1.417, 4.089],
    [1.51, 4.091],
    [1.513, 4.246],
    [1.436, 4.31],
  ];
  const poner = (tramos: number[][], angulo: number, giro: number, opacidad: number, orden: number) => {
    const m = new T.Mesh(
      new T.LatheGeometry(
        tramos.map(([r, y]) => new T.Vector2(r, y)),
        Math.max(3, Math.ceil(giro * 9)),
        angulo,
        giro,
      ),
      new T.MeshBasicMaterial({
        color: '#d2fcff',
        transparent: true,
        opacity: opacidad,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    m.renderOrder = orden;
    g.add(m);
  };
  poner(perfil, 0, PI * 2, 0.056, 1);
  for (const [a, d] of [
    [-1.189, 0.086],
    [-1.056, 0.036],
    [1.01, 0.026],
    [1.278, 0.121],
  ]) {
    poner([[3.761, a > 0 ? -0.232 : -1.103], ...perfil.slice(4, 8)], a, d, 0.373, 2);
  }
  for (const i of [1, 6, 9, 12]) {
    const [r, y] = perfil[i];
    poner(
      [
        [r + 0.009, y - 0.024],
        [r + 0.009, y + 0.023],
      ],
      0,
      PI * 2,
      0.328,
      2,
    );
  }
}

export function frasco() {
  const o = tallerSalon(false),
    { p, aro, cilindro, bola, azar } = o;
  const escena = new T.Scene(),
    mesa = grupo(escena);
  const telon = fondo(0);
  escena.background = telon;
  const peana = '#75391e',
    luz = '#df9848',
    anillo = '#ffce79',
    verde = '#1a5450';
  p(verde, 0, -2.635, 0, 7.819, 0.478, 7.819, cilindro);
  p(anillo, 0, -2.416, 0, 7.831, 0.124, 7.831, cilindro);
  p(peana, 0, -2.283, 0, 7.584, 0.192, 7.584, cilindro);
  p(luz, 0, -2.309, 0, 7.673, 7.673, 0.623, aro, PI / 2);
  p('#ae7746', 0, 4.276, 0, 2.591, 0.517, 2.591, cilindro);
  p('#d69253', 0, 4.509, 0, 2.998, 0.351, 2.998, cilindro);
  p(anillo, 0, 4.724, 0, 2.847, 0.092, 2.847, cilindro);
  p(verde, 0, 4.76, 0, 2.437, 0.067, 2.437, cilindro);
  for (let i = 0; i < 38; i++) {
    const a = 2.41 * i,
      v = 3.83 + ((0.105 * i) % 0.186);
    p(i % 2 ? anillo : luz, 1.426 * sin(a), v, 1.423 * cos(a), 0.221, 0.133, 0.216, bola, 0.672, a);
  }
  for (let i = 0; i < 28; i++) {
    const a = (i * PI) / 14;
    p(i % 2 ? anillo : peana, 3.897 * sin(a), -2.686, 3.897 * cos(a), 0.211, 0.231, 0.061, bola, 0, a);
  }
  barranco(o);
  arbol(o);
  o.unir(mesa);
  const nube = grupo(mesa, 0, 3.318, -0.343);
  for (let i = 0; i < 19; i++) {
    const a = 2.391 * i;
    p(
      i % 2 ? '#fff0d9' : '#d6f5f4',
      1.222 * sin(a),
      -0.114 + azar() * 0.223,
      0.681 * cos(a),
      1.054,
      0.457 + azar() * 0.461,
      0.783,
      bola,
      azar(),
      a,
    );
  }
  o.unir(nube);
  o.cerrar();
  const cristal = grupo(escena);
  vidrio(cristal);
  const sol = new T.DirectionalLight('#fff0d1', 2.219),
    rebote = new T.DirectionalLight('#d1f6fc', 1.418);
  sol.position.set(-5.677, 7.342, 4.417);
  rebote.position.set(6.751, 1.311, -4.374);
  escena.add(sol, rebote, new T.HemisphereLight('#fff7e8', '#98badc', 1.567));
  const lluvia = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshStandardMaterial({ color: '#86ffff', emissive: '#20a8c9' }),
    94,
  );
  lluvia.frustumCulled = false;
  mesa.add(lluvia);
  const gota = cuerpo();
  gota.scale.setScalar(0.151);
  mesa.add(gota);
  const matriz = new T.Object3D();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
  let cerca = false,
    giro = -0.176,
    tiempo = 0,
    hasta = -1,
    viaje = 0.69,
    quieta = false;
  function avanzar(dt: number, reducido: boolean) {
    if (reducido) {
      hasta = -1;
      return;
    }
    if (tiempo >= hasta) return;
    tiempo += dt;
    viaje = (viaje + dt * 0.356) % 1;
  }
  function llover(reducido: boolean) {
    quieta = reducido;
    if (reducido) {
      viaje = (viaje + 0.152) % 1;
      tiempo += 0.111;
      hasta = -1;
    } else hasta = tiempo + 5.623;
  }
  function presentar(w: number, h: number, m: Marco) {
    const escala = max(1, cerca ? min(m.w / 7.615, m.h / 4.143) : min(m.w / 8.563, m.h / 9.462));
    const y = cerca ? -1.134 : 0.758;
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.position.set(0, y + (cerca ? 6.114 : 8.063), 37);
    camara.lookAt(0, y, 0);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    mesa.rotation.y = giro;
    cristal.visible = !cerca;
    nube.position.x = -0.342 + 0.215 * sin(tiempo * 1.619);
    const u = viaje * (linea.length - 1),
      k = Math.floor(u);
    const a = linea[k],
      b = linea[k + 1];
    gota.position.set(
      a[0] + (b[0] - a[0]) * (u - k),
      a[1] + (b[1] - a[1]) * (u - k),
      a[2] + (b[2] - a[2]) * (u - k) + 0.063,
    );
    const intensidad = quieta ? 0.71 : T.MathUtils.smoothstep(hasta - tiempo, 0, 0.861);
    lluvia.count = Math.round(intensidad * 94);
    for (let i = 0; i < lluvia.count; i++) {
      const f = (i * 0.3734 + tiempo * (0.643 + 0.275 * sin(i * 1.78))) % 1;
      const angulo = 2.39 * i;
      const radio = 1.553 + 0.791 * sin(5.194 * i);
      const x = radio * sin(angulo) - 0.418;
      const z = 0.941 * radio * cos(angulo) - 0.285;
      const largo = x > 1.3 ? 4.78 : 3.328;
      const y = 3.105 - largo * f ** 1.573;
      matriz.position.set(x - 0.087 * sin(f * PI), y, z);
      const d = 0.057 + 0.036 * sin(PI * f);
      matriz.scale.set(d, d * (1.316 + 1.746 * f), d);
      matriz.updateMatrix();
      lluvia.setMatrixAt(i, matriz.matrix);
    }
    lluvia.instanceMatrix.needsUpdate = true;
  }
  return {
    escena,
    camara,
    presentar,
    avanzar,
    llover,
    girar: (a: number) => {
      giro += a;
    },
    acercar: () => {
      cerca = !cerca;
      giro = cerca ? 0.062 : -0.176;
    },
    cerca: () => cerca,
    enMarcha: () => tiempo < hasta,
    cerrar: () => {
      telon.dispose();
      desmontarPiezas(escena);
    },
  };
}
