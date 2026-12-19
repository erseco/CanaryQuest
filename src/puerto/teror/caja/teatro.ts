import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import type { Domingo } from '../../../sistemas/Domingo';

const { PI, sin, cos } = Math;
const lados = [-1, 1];
const cal = ['#f1cb83', '#ffd09b', '#f2a271', '#cc887f'];
const CIELOS = [
  ['#ffe2a4', '#83cbcf', '#4787b4'],
  ['#ffda88', '#eda26a', '#738abe'],
  ['#fee4c4', '#d47e83', '#5d4c93'],
  ['#95719b', '#464b8b', '#171439'],
];

/** El fondo de la tapa se aclara hacia la línea de los tejados. */
function cielo(escena: T.Scene, ronda: number) {
  const [claro, centro, alto] = CIELOS[ronda].map(c => new T.Color(c));
  const tapa = new T.PlaneGeometry(90, 64, 18, 60);
  const puntos = tapa.attributes.position;
  const tonos = [];
  for (let i = 0; i < puntos.count; i++) {
    const h = puntos.getY(i);
    const v = claro
      .clone()
      .lerp(centro, T.MathUtils.smoothstep(h, -1, 3.8))
      .lerp(alto, T.MathUtils.smoothstep(h, 1.9, 8.35));
    tonos.push(v.r, v.g, v.b);
  }
  tapa.setAttribute('color', new T.Float32BufferAttribute(tonos, 3));
  const fondo = new T.Mesh(tapa, new T.MeshBasicMaterial({ vertexColors: true, fog: false }));
  fondo.position.z = -11.34;
  escena.add(fondo);
  escena.background = alto;
  escena.fog = new T.Fog(centro, 25.126, 34.228);
  const noche = ronda === 3;
  const luz = new T.MeshBasicMaterial({ color: noche ? '#fff5cd' : '#fff2a1', fog: false });
  const sol = new T.Mesh(new T.CircleGeometry(noche ? 0.743 : 1.04, 40), luz);
  sol.position.set([-0.164, -4.786, -1.963, 2.392][ronda], noche ? 3.409 : 3.943 - ronda * 0.654, -10.851);
  escena.add(sol);
  if (noche) {
    const fondo = new T.InstancedMesh(new T.CircleGeometry(0.033, 5), luz, 134);
    for (let i = 0; i < 134; i++) {
      const k = 0.487 + 0.882 * (i % 4);
      fondo.setMatrixAt(
        i,
        new T.Matrix4().makeScale(k, k, k).setPosition(15 * sin(2.138 * i), 1.838 + 9.831 * ((i * 0.3743) % 1), -10.763),
      );
    }
    escena.add(fondo);
  }
}

export function paisajeDomingo(escena: T.Scene, j: Domingo) {
  const { ronda } = j;
  const noche = ronda === 3;
  cielo(escena, ronda);
  const b = tallerDePiezas(),
    { pieza: p, cubo, bola, reunir } = b;
  const vidrios = noche ? '#ffcd72' : '#688283';
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  const tejado = new T.ConeGeometry(0.5, 1, 4).rotateY(PI / 4);
  const sombra = new T.Group();
  escena.add(sombra);
  const montes = noche ? ['#293668', '#262850', '#262246'] : ['#68828c', '#56867b', '#496e61'];
  for (let hilera = 0; hilera < 3; hilera++) {
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 5.108 + sin(i + hilera + ronda);
      const h = (0.63 + 0.425 * cos(i + hilera * 3.75 + ronda * 1.35)) * 3.231;
      p(
        montes[hilera],
        x,
        -3.417 - hilera * 0.891,
        -9.491 + hilera * 1.841,
        12.832,
        9.539 + h,
        2.759,
        bola,
        0,
        0.273,
        -0.123,
      );
    }
  }
  reunir(sombra, false);
  const nube = new T.Group();
  escena.add(nube);
  for (let i = 0; i < 6; i++)
    for (let k = -2; k <= 2; k++)
      p(
        noche ? '#626596' : '#fff4c9',
        -13.35 + i * 5.435 + k * 0.551,
        3.733 + sin(i * 4.86 + ronda) * 0.94 - 0.115 * k * k,
        -9.211,
        1.362,
        0.551 - 0.062 * Math.abs(k),
        0.317,
        bola,
      );
  reunir(nube, false);
  // Solo la nube se desliza por detrás del campanario.
  const casas = new T.Group();
  escena.add(casas);
  const cales = [cal[ronda], '#eee1b8', '#d18b62', '#dfb473', '#f6d29e'];
  const maderas = ['#84422c', '#46584d', '#774835'];
  for (let i = -6; i <= 6; i++) {
    const n = i + 6;
    const h = 1.293 + 0.872 * (0.5 + 0.5 * cos(i * 2.9 + ronda));
    const x = i * 2.113,
      z = -4.711 + 0.284 * cos(i * 1.478);
    p(cales[n % 5], x, h * 0.5 - 0.38, z, 2.092, h + 0.769, 1.573);
    p('#a04a31', x, h + 0.242, z, 3.161, 0.503, 2.476, tejado);
    p('#aa5138', x, h, z, 2.251, 0.076, 1.824);
    const c = maderas[n % 3];
    for (const a of [-1, 0, 1]) {
      p(c, x + a * 0.589, h - 0.496, z + 0.817, 0.356, 0.677, 0.095);
      p(vidrios, x + a * 0.589, h - 0.41, z + 0.876, 0.264, 0.321, 0.035);
      p(c, x + a * 0.589, h - 0.41, z + 0.898, 0.031, 0.326, 0.029);
    }
    if ((n + ronda) % 3 === 1) {
      for (let k = -6; k <= 6; k++) p(c, x + 0.127 * k, h - 0.734, z + 0.997, 0.048, 0.431, 0.073);
      p(c, x, h - 0.532, z + 0.997, 1.676, 0.061, 0.123);
      p(c, x, h - 0.945, z + 0.907, 1.746, 0.11, 0.364);
    }
  }
  // Recreación de la Torre Amarilla. Los siete tambores se estrechan
  // desde el hastial hacia el chapitel, a un lado de la espadaña.
  const tx = [-4.348, 4.76, -4.822, 4.492][ronda];
  for (let i = 0; i < 7; i++) {
    const y = 0.632 + i * 0.586,
      d = 1.287 - 0.071 * i;
    p('#d7a045', tx, y, -3.584, d, 0.621, d, cilindro);
    p('#9c6238', tx, y + 0.292, -3.584, d + 0.091, 0.084, d + 0.091, cilindro);
    if (i >= 3)
      for (let k = -1; k <= 1; k++) {
        const a = PI / 8 + (k * PI) / 4;
        p(
          noche ? '#fac04a' : '#5d4140',
          tx + d * 0.465 * sin(a),
          y,
          -3.584 + d * 0.465 * cos(a),
          0.179,
          0.321,
          0.069,
          cubo,
          0,
          a,
        );
      }
  }
  const chapitel = new T.ConeGeometry(0.5, 1, 8);
  p('#b26234', tx, 4.895, -3.584, 0.888, 0.713, 0.888, chapitel);
  chapitel.dispose();
  p('#6a4731', tx, 5.384, -3.584, 0.047, 0.438, 0.057);
  p('#6a4731', tx, 5.424, -3.584, 0.245, 0.051, 0.059);
  const lado = -Math.sign(tx);
  p('#f5deaa', tx + lado * 1.848, 1.574, -4.112, 2.912, 3.132, 1.297);
  for (let i = -2; i <= 2; i++) {
    const h = 3.097 + 0.144 * (2 - Math.abs(i));
    p('#ecc581', tx + lado * 1.848 + i * 0.573, h, -4.112, 0.582, 0.488, 1.316);
    p('#ac6439', tx + lado * 1.848 + i * 0.573, h + 0.257, -4.112, 0.599, 0.081, 1.379);
  }
  for (const s of lados) {
    const u = tx + lado * 1.848 + s * 0.964;
    p('#b09660', u, 1.61, -3.379, 0.163, 3.324, 0.168);
    p('#fbe8b6', u, 2.397, -3.318, 0.223, 0.88, 0.198);
  }
  p(vidrios, tx + lado * 1.848, 2.714, -3.419, 0.583, 0.142, 0.583, cilindro, PI / 2);

  for (let i = 0; i < 34; i++) {
    const x = -14.876 + i * 0.918;
    if (i % 4 === 3) continue;
    const h = 1.041 + 0.76 * cos(2.161 * i);
    if (h > 0.882) p('#745039', x, h * 0.423, -2.945, 0.118, h, 0.121, cilindro);
    const c = noche ? '#19434b' : i % 2 ? '#467553' : '#547949';
    p(c, x, h, -2.994, 1.67, 1.393, 1.287, bola, 0.3, i * 0.84);
    for (let k = 0; k < 4; k++)
      p(
        noche ? '#245a69' : i % 3 ? '#698e53' : '#83a056',
        x + cos(k * 3.661) * 0.437,
        h + 0.242 + 0.271 * sin(k),
        -2.774,
        0.812,
        0.611,
        0.748,
        bola,
      );
  }
  p('#485b4a', 0, -2.35, -3.017, 58, 4.737, 4.979);
  // Tras el carril, un murete de piedra seca con geranios.
  for (let i = 0; i < 42; i++) {
    const x = (i - 20.5) * 0.505;
    p(i % 2 ? '#77574a' : '#856759', x, 0.26, -2.16, 0.5, 0.521, 0.18);
    p('#d3a27a', x, 0.537, -2.164, 0.493, 0.081, 0.217);
    if (i % 3 === 0) continue;
    for (let k = 0; k < 4; k++) {
      const u = x + 0.221 * sin(2.3 * k);
      const h = 0.663 + 0.257 * cos(i * 2.7 + k * 1.29);
      p('#4c8750', u, h - 0.051, -2.033, 0.274, 0.344, 0.273, bola);
      p(k % 2 ? '#e6534c' : '#ffc04d', u, h + 0.087, -1.98, 0.129, 0.135, 0.145, bola);
    }
  }
  reunir(casas, false);
  cilindro.dispose();
  tejado.dispose();
  // Reserva oscura de la caja, taracea y bisagras.
  const caja = new T.Group();
  escena.add(caja);
  const laton = '#e49032',
    canto = '#e1a15e',
    nogal = '#72372b';
  // El tablero cierra también la parte baja de la ventana en vertical.
  const tablero = new T.PlaneGeometry(1, 1, 24, 16);
  p('#261d38', 0, -16.156, 0.634, 80, 32, 1, tablero);
  tablero.dispose();
  p('#663538', 0, -0.741, -0.068, 13.053, 1.292, 2.533);
  p('#a95532', 0, -0.791, 1.218, 12.919, 0.56, 0.056);
  for (let i = 0; i < 39; i++) {
    p(i % 3 ? '#753d2e' : '#8c4429', (i - 19) * 0.326, -0.687, 1.297, 0.254, 0.251, 0.061, cubo, 0, 0, PI / 4);
    p(i % 2 ? canto : '#b46d36', (i - 19) * 0.326, -0.685, 1.347, 0.147, 0.147, 0.047, cubo, 0, 0, PI / 4);
  }
  p('#ecd099', 0, -0.105, 0, 12.791, 0.19, 1.948);
  for (let i = 0; i < 25; i++) {
    p(['#e4b372', '#d9a361', '#efbf79'][i % 3], (i - 12) * 0.507, -0.027, 0.023, 0.499, 0.052, 1.938);
    p('#e0b172', (i - 12) * 0.507, -0.168, 1.006, 0.499, 0.147, 0.056);
  }
  for (const yy of [-0.244, -0.97, -1.337]) {
    p('#7d3c27', 0, yy, 1.208, 12.881, 0.133, 0.188);
    p(canto, 0, yy + 0.056, 1.326, 12.956, 0.056, 0.073);
  }
  for (const s of lados) {
    for (const k of [0.968, 5.972]) {
      p(laton, s * k, -0.737, 1.374, 0.332, 1.304, 0.083);
      p('#ffe4a8', s * k, -0.743, 1.429, 0.228, 0.772, 0.028);
      for (const dy of [-0.486, 0.486]) p(nogal, s * k, -0.728 + dy, 1.418, 0.11, 0.114, 0.044, bola);
    }
    // Macetas a ambos lados de la traviesa.
    for (let i = 0; i < 7; i++) {
      const u = s * (7.148 + i * 1.592);
      const v = -0.886 - 0.599 * sin(i * 3.173);
      p(nogal, u, 0.75, v, 0.133, 1.963, 0.128);
      p('#496353', u, 1.86, v, 1.871, 1.968, 1.688, bola);
      for (let k = 0; k < 12; k++) {
        const a = k * 2.381;
        const x = u + sin(a) * 0.681,
          z = v + cos(a) * 0.613,
          y = 1.667 + 1.068 * ((k * 0.628) % 1);
        p(k % 2 ? '#5c7935' : '#829443', x, y, z, 1.137, 1.143, 0.853, bola);
        p('#ee8732', x, y - 0.353, z + 0.246, 0.18, 0.211, 0.176, bola);
      }
    }
  }
  const chapa = new T.CylinderGeometry(0.5, 0.5, 1, 14).rotateX(PI / 2);
  p('#52222e', 0, -0.695, 1.387, 0.989, 0.953, 0.075, chapa);
  p(canto, 0, -0.695, 1.432, 0.864, 0.847, 0.092, chapa);
  p(nogal, 0, -0.695, 1.477, 0.665, 0.637, 0.049, chapa);
  reunir(caja, false);
  // El salto hace girar la llave de cuerda bajo el escenario.
  const llave = new T.Group();
  llave.position.set(0, -0.667, 1.549);
  const anilla = new T.TorusGeometry(0.151, 0.055, 5, 14);
  for (const s of lados) p('#ffe68f', s * 0.205, 0, 0, 1, 1, 1, anilla);
  p(laton, 0, 0, -0.045, 0.203, 0.214, 0.328, chapa);
  p('#ffecae', 0, 0, 0.124, 0.188, 0.181, 0.031, chapa);
  reunir(llave, false);
  escena.add(llave);
  anilla.dispose();
  chapa.dispose();
  b.cubo.dispose();
  b.bola.dispose();
  return (t: number) => {
    nube.position.x = 2.092 * sin(0.183 * t);
    llave.rotation.z = t ? -PI * j.salto : 0;
  };
}
