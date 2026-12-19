import * as T from 'three';
import type { CasaPuerto } from '../../data/pueblos';
import { tallerDePiezas } from '../piezas';
import { plantaInterior } from '../paseo';
import { platillos } from './platillos';

/** Sala escolar imaginada en el antiguo Casino. Corte de un volcán,
 * columnas y colección de muestras alrededor de la balanza de Cira. */
export function salaEscolar(casa: CasaPuerto, sala: T.Group, mesa: T.Group, obra: T.Group) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const { x, z, ancho, fondo } = plantaInterior(casa);
  const nogal = '#663a2c',
    pino = '#c3834d',
    cal = '#fff0cc',
    canela = '#a34332',
    verde = '#237c79',
    sombra = '#143943';
  const mitad = Math.PI / 2;
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 20);
  const columna = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  const rocas = ['#6c5964', '#e6a354', '#54455b', '#bb5431', '#403e49', '#c28654', '#705243', '#413f50'];
  // Baldosas de cemento y cenefa de rombos hacia el centro de la sala.
  pieza('#544849', 0, -0.153, 0, 8.35, 0.253, 6.392);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 8; j++) {
      const a = 0.8 * (i - 4.5),
        b = 0.75 * (j - 3.5);
      const borde = ((i === 1 || i === 8) && j > 0 && j < 7) || ((j === 1 || j === 6) && i > 0 && i < 9);
      pieza(borde ? '#307878' : (j + i) % 2 ? '#e1c287' : '#f1d8a5', a, -0.04, b, 0.795, 0.08, 0.742);
      if (borde) {
        pieza(cal, a, 0.004, b, 0.448, 0.008, 0.448, cubo, 0, Math.PI / 4);
        pieza(canela, a, 0.011, b, 0.209, 0.009, 0.209, cubo, 0, Math.PI / 4);
      }
    }
  pieza(nogal, 0, 1.581, -3.112, 8.354, 3.151, 0.255);
  pieza('#f4dfa9', 0, 1.74, -2.974, 8.142, 2.739, 0.071);
  for (const s of [-1, 1]) {
    pieza(canela, s * 4.043, 0.479, 0, 0.209, 0.955, 6.241);
    pieza(cal, s * 4.043, 0.994, 0, 0.231, 0.118, 6.261);
    pieza(nogal, s * 3.93, 1.604, -2.937, 0.263, 3.285, 0.276);
  }
  pieza('#68362b', 0, 3.193, -3.002, 8.476, 0.191, 0.422);
  pieza('#b9432c', 0, 0.035, 2.689, 1.631, 0.065, 0.593);
  for (const s of [-1, 1]) pieza(cal, s * 0.107, 0.076, 2.721, 0.321, 0.017, 0.089, cubo, 0, s * 0.723);
  // El mural se hace en relieves sucesivos por delante del panel azul.
  pieza(nogal, 0, 1.997, -2.932, 4.478, 2.302, 0.237);
  pieza('#2f8295', 0, 1.994, -2.793, 4.268, 2.105, 0.075);
  pieza('#ffca62', 1.331, 2.564, -2.748, 0.562, 0.076, 0.562, disco, mitad);
  function relieve(puntos: number[][], color: string, n: number) {
    const forma = new T.Shape(puntos.map(([a, b]) => new T.Vector2(a, b)));
    const perfil = new T.ExtrudeGeometry(forma, { depth: 0.054, bevelSegments: 1, bevelSize: 0.014, bevelThickness: 0.014 });
    pieza(color, 0, 0, -2.735 + n * 0.084, 1, 1, 1, perfil);
    perfil.dispose();
  }
  relieve(
    [
      [-2.054, 1.048],
      [2.061, 1.048],
      [2.058, 1.692],
      [1.166, 1.889],
      [0.347, 2.578],
      [0.129, 2.491],
      [-0.211, 2.58],
      [-0.743, 2.062],
      [-1.331, 1.838],
      [-2.054, 1.644],
    ],
    '#6b3b37',
    0,
  );
  relieve(
    [
      [-2.052, 1.048],
      [2.053, 1.048],
      [2.053, 1.473],
      [1.298, 1.65],
      [0.517, 2.159],
      [-0.041, 2.265],
      [-0.962, 1.763],
      [-1.518, 1.596],
      [-2.05, 1.513],
    ],
    '#d3763a',
    1,
  );
  relieve(
    [
      [-2.043, 1.044],
      [2.057, 1.044],
      [2.05, 1.268],
      [1.498, 1.363],
      [0.15, 1.883],
      [-0.727, 1.606],
      [-2.048, 1.366],
    ],
    '#5a4858',
    2,
  );
  relieve(
    [
      [-0.169, 1.232],
      [0.173, 1.253],
      [0.13, 1.752],
      [0.224, 2.039],
      [0.16, 2.371],
      [0.34, 2.572],
      [0.13, 2.499],
      [-0.211, 2.587],
      [0.015, 2.393],
      [-0.102, 2.117],
      [-0.074, 1.914],
      [-0.644, 1.593],
      [-0.612, 1.521],
      [-0.026, 1.792],
    ],
    '#ff672b',
    3,
  );
  pieza('#ffaf38', 0.017, 1.301, -2.374, 1.317, 0.387, 0.146, bola);
  for (let i = -3; i <= 3; i++)
    pieza(
      i % 2 ? '#f68c33' : '#ffce60',
      0.081 + i * 0.138,
      2.889 - 0.022 * i * i,
      -2.512,
      0.086,
      0.221,
      0.044,
      bola,
      0,
      0,
      -i * 0.25,
    );
  // Plinto de la colección, con columnas de sección hexagonal a un lado.
  pieza(nogal, -3.023, 0.419, -2.437, 1.563, 0.835, 1.097);
  pieza('#edd1a7', -3.023, 0.847, -2.429, 1.655, 0.154, 1.145);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const h = 1.793 - i * 0.229 - 0.299 * j + 0.063 * Math.sin(i + 3 * j);
      pieza(
        rocas[((i + j * 2) % 3) * 2],
        -3.592 + i * 0.323 + 0.112 * (j % 2),
        0.906 + h / 2,
        -2.73 + j * 0.328,
        0.391,
        h,
        0.391,
        columna,
      );
    }
  // Piedras volcánicas sobre peanas, con sus fichas delante.
  pieza('#713f2c', 0.867, 0.433, -2.61, 5.935, 0.864, 0.674);
  pieza('#efc490', 0.857, 0.864, -2.61, 5.996, 0.128, 0.709);
  for (let i = 0; i < 6; i++) {
    const a = -1.785 + i * 0.74;
    pieza(sombra, a, 0.967, -2.536, 0.583, 0.063, 0.335);
    pieza(rocas[i], a, 1.092, -2.526, 0.49 + 0.053 * Math.cos(i), 0.294, 0.346, bola, 0.351, i * 0.571);
    pieza(cal, a, 0.741, -2.25, 0.331, 0.115, 0.016);
  }
  // Libros para escolares, bajo la ventana del lado derecho.
  pieza(nogal, 3.058, 2.221, -2.867, 1.453, 1.565, 0.236);
  pieza('#9ed9de', 3.067, 2.251, -2.729, 1.251, 1.331, 0.058);
  pieza('#81a159', 3.067, 1.912, -2.681, 1.248, 0.569, 0.054);
  for (const a of [2.615, 3.067, 3.521]) pieza(cal, a, 2.24, -2.638, 0.064, 1.371, 0.095);
  pieza(cal, 3.054, 2.504, -2.612, 1.324, 0.068, 0.096);
  pieza(nogal, -3.619, 0.457, -0.981, 0.588, 0.899, 1.869);
  pieza(pino, -3.617, 0.924, -0.972, 0.671, 0.123, 1.93);
  for (let j = 0; j < 10; j++) {
    const h = 0.311 + 0.125 * Math.sin(1.37 * j);
    pieza([verde, cal, canela, '#e1a334'][j % 4], -3.645, 0.986 + h / 2, -1.688 + j * 0.147, 0.417, h, 0.129);
    pieza(cal, -3.43, 1.059, -1.688 + j * 0.147, 0.017, 0.054, 0.096);
  }
  // Taburetes guardados junto al mueble de los libros.
  for (const b of [-0.206, 0.318]) {
    pieza(verde, -3.091, 0.38, b, 0.489, 0.108, 0.489, disco);
    for (let i = 0; i < 3; i++)
      pieza(pino, -3.091 + 0.141 * Math.cos(2.094 * i), 0.171, b + 0.141 * Math.sin(2.094 * i), 0.077, 0.355, 0.072, disco);
  }
  reunir(sala);

  pieza(verde, x, 0.417, z, ancho - 0.152, 0.826, fondo - 0.169);
  for (let i = -1; i <= 1; i++) {
    pieza(pino, x + 0.752 * i, 0.501, z + fondo / 2 - 0.067, 0.719, 0.558, 0.073);
    pieza(nogal, x + 0.752 * i, 0.636, z + fondo / 2 - 0.019, 0.291, 0.097, 0.097);
    pieza('#e6b858', x + 0.752 * i, 0.636, z + fondo / 2 + 0.033, 0.21, 0.062, 0.032);
  }
  pieza(nogal, x, 0.821, z, ancho, 0.12, fondo);
  pieza('#ebbf84', x, 0.898, z, ancho - 0.025, 0.062, fondo - 0.025);
  pieza('#ab7051', x, 0.941, z, ancho - 0.234, 0.025, fondo - 0.228);
  pieza(cal, x, 0.963, z + 0.697, 0.831, 0.027, 0.263);
  for (const s of [-1, 1]) pieza(s > 0 ? '#ec9a48' : '#614f55', x + s * 0.186, 0.991, z + 0.699, 0.275, 0.032, 0.113);
  reunir(mesa);
  // En la repisa, el dibujo de la fachada se sustituye por la miniatura
  // que terminó el viajero. Toda la base se puede pulsar.
  const plano = new T.Group(),
    maqueta = new T.Group();
  obra.add(plano, maqueta);
  pieza(nogal, 3.014, 0.973, -2.523, 1.323, 0.104, 0.796);
  pieza('#ebb55b', 3.014, 1.019, -2.523, 1.263, 0.059, 0.754);
  reunir(obra);
  pieza(verde, 3.012, 1.372, -2.543, 1.125, 0.652, 0.156, cubo, -0.156);
  pieza(cal, 3.012, 1.372, -2.434, 1.004, 0.558, 0.034, cubo, -0.156);
  for (const s of [-1, 1]) {
    pieza(verde, 3.012 + s * 0.17, 1.497, -2.403, 0.409, 0.037, 0.034, cubo, -0.156, 0, -s * 0.541);
    pieza(verde, 3.012 + s * 0.317, 1.282, -2.377, 0.036, 0.276, 0.041, cubo, -0.156);
  }
  pieza(verde, 3.012, 1.165, -2.345, 0.654, 0.044, 0.035);
  pieza(canela, 3.012, 1.285, -2.37, 0.168, 0.132, 0.049);
  reunir(plano);
  pieza('#91a64a', 3.014, 1.064, -2.521, 1.215, 0.066, 0.723);
  pieza('#615666', 3.014, 1.291, -2.517, 0.767, 0.413, 0.556);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      pieza(rocas[(i + j) % 2 ? 0 : 2], 2.735 + i * 0.186, 1.161 + j * 0.13, -2.233, 0.177, 0.123, 0.051);
  const pinon = new T.CylinderGeometry(0.445, 0.445, 0.557, 3);
  pieza('#ec9a48', 3.014, 1.56, -2.517, 1, 1, 0.42, pinon, -mitad);
  pinon.dispose();
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      pieza(i % 2 ? canela : '#c54e35', 3.014 + s * 0.219, 1.616, -2.825 + i * 0.124, 0.54, 0.069, 0.118, cubo, 0, 0, -s * 0.545);
    pieza('#238585', 3.014 + s * 0.153, 1.293, -2.173, 0.085, 0.198, 0.066, cubo, 0, -s * 0.66);
    pieza('#b94b2e', 3.014 + s * 0.532, 1.166, -2.278, 0.14, 0.133, 0.14, disco);
    pieza('#468243', 3.014 + s * 0.532, 1.255, -2.278, 0.183, 0.16, 0.17, bola);
    pieza('#ffd35d', 3.014 + s * 0.57, 1.32, -2.232, 0.101, 0.091, 0.086, bola);
  }
  pieza(nogal, 3.014, 1.302, -2.19, 0.233, 0.226, 0.083);
  pieza('#75c8d8', 3.014, 1.302, -2.135, 0.19, 0.19, 0.047);
  pieza(verde, 3.014, 1.302, -2.106, 0.02, 0.192, 0.019);
  pieza('#efd164', 3.014, 1.795, -2.28, 0.116, 0.107, 0.099, bola);
  pieza('#eecc3d', 3.046, 1.863, -2.269, 0.079, 0.081, 0.082, bola);
  reunir(maqueta);
  return {
    bajar: platillos(mesa, x, z - 0.118),
    exponer(terminada: boolean) {
      plano.visible = !terminada;
      maqueta.visible = terminada;
    },
  };
}
