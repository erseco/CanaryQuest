import * as T from 'three';
import { TAMADUSTE as sitio } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { barra } from './tamaduste-orilla';
import { CALLE as C, ESCALERAS, PILARES, ribera, ANCHO, RIO, SALIDA } from './tamaduste-plano';

const { sin, cos, PI } = Math;
type Hitos = NonNullable<Sitio['hitos']>;
const verde = '#246b56', oscuro = '#273d44', marfil = '#fff3d4';

/** Tallos suculentos con una corona de hojas estrechas. */
function verode(t: Taller, x: number, y: number, z: number, h: number) {
  const { pieza, formas: { esfera, poste } } = t;
  pieza(poste, '#826743', x, y + h * 0.19, z, 0.143 * h, h * 0.39, h * 0.143);
  const a = t.azar() * 6;
  for (let j = 0; j < 5; j++) {
    const b = a + j * 2.4, r = (0.18 + 0.05 * j) * h;
    const px = x + sin(b) * r, pz = z + cos(b) * r, py = y + h * (0.99 - j * 0.092);
    barra(t, j % 2 ? '#93af71' : '#769566', 0.094 * h, [x, y + 0.31 * h, z], [px, py, pz]);
    for (let i = 0; i < 7; i++) {
      const v = b + 0.898 * i;
      pieza(esfera, i % 2 ? '#86b568' : '#b0cd72', px + 0.119 * h * sin(v), py, pz + 0.119 * h * cos(v),
        0.066 * h, 0.053 * h, 0.213 * h, -0.317, v);
    }
  }
}

function cardon(t: Taller, x: number, y: number, z: number, h: number) {
  for (let j = 0; j < 18; j++) {
    const a = j * 2.4, r = Math.sqrt(j / 18) * h * 0.5;
    const alto = h * (1 - 0.28 * j / 18 + t.azar() * 0.15);
    const u = x + r * cos(a), v = z + r * sin(a);
    t.pieza(t.formas.caja, ['#5b804d', '#87a55a', '#b5c35f'][j % 3],
      u, y + 0.47 * alto, v, h * 0.141, alto, h * 0.146, 0.157 * sin(a), a, -0.157 * cos(a));
  }
}

/** Farola de cuello de cisne pintada de negro. */
function farola(t: Taller, x: number, y: number, z: number, lado: number) {
  const { pieza, formas: { poste, esfera } } = t;
  pieza(poste, '#29343a', x, y + 0.234, z, 0.208, 0.482, 0.208);
  pieza(poste, oscuro, x, y + 1.641, z, 0.096, 3.282, 0.096);
  for (let j = 0; j < 10; j++) {
    const p = (a: number): [number, number, number] =>
      [x + 0.349 * (1 - cos(a)) * lado, y + 3.271 + sin(a) * 0.474, z];
    barra(t, oscuro, 0.063, p(PI * j / 10), p(PI * (j + 1) / 10));
  }
  const u = x + lado * 0.698;
  pieza(poste, '#2b3c41', u, y + 3.211, z, 0.245, 0.158, 0.245);
  pieza(esfera, oscuro, u, y + 3.099, z, 0.285, 0.12, 0.285);
  t.ventanas.push([u, y + 3.024, z, 0.189, 0.142, 0.189]);
}

export function paseoAlto(t: Taller, hitos: Hitos) {
  const { superficie, pieza, formas: { caja, esfera }, materiales: { basalto, adoquin } } = t;
  // La calle alta de la orilla, Los Verodes y el descanso del quiosco.
  superficie(caja, basalto, 3.14, C - 2.53, -15.21, 59.24, 5.06, 17.48, 2.5);
  superficie(caja, adoquin, 3.14, C - 0.051, -9.48, 59.26, 0.131, 6.046, 3.36);
  superficie(caja, basalto, 28.95, C - 2.53, -3.08, 8.484, 5.06, 6.84, 2.69);
  superficie(caja, adoquin, 28.944, C - 0.051, -3.061, 8.456, 0.127, 6.88, 3.34);
  for (const [x, ancho] of [[10.03, 4.977], [28.42, 4.286]]) {
    pieza(caja, '#645f61', x, C - 0.049, -18.245, ancho, 0.154, 11.59);
    for (const lado of [-1, 1]) for (let j = 0; j < 21; j++) {
      pieza(caja, '#e8d7ad', x + lado * (ancho / 2 - 0.38), C + 0.025, -12.73 - j * 0.548,
        0.762, 0.079, 0.537);
    }
  }
  let fin = -26.32;
  for (const x of [...ESCALERAS.map(e => e.x), 26.42]) {
    const n = x - 1.355 - fin;
    superficie(caja, basalto, fin + n / 2, C + 0.272, -6.413, n, 0.572, 0.333, 2.35);
    pieza(caja, '#c2b391', fin + n / 2, C + 0.567, -6.413, n, 0.087, 0.394);
    fin = x + 1.355;
  }
  for (const x of PILARES) farola(t, x, C + 0.12, -6.385, x > 0 ? 1 : -1);
  // Se abre al mirador por el este.
  superficie(caja, basalto, 29.01, C + 0.322, 0.216, 8.57, 0.662, 0.317, 2.41);
  pieza(caja, '#c5b495', 29.01, C + 0.674, 0.216, 8.6, 0.104, 0.355);
  farola(t, 25.189, C + 0.06, 0.223, 1);
  farola(t, 32.674, C + 0.06, 0.223, -1);

  for (const x of [-23.38, -21.15, -13.27, -10.87, -4.43, 1.19, 7.59, 9.18, 12.35, 18.37, 23.89]) {
    const y = x < -18.45 ? 2.427 : 1.773;
    const z = ribera(x) - ANCHO - 0.884;
    if (x === 9.18 || x === 18.37 || x === -21.15 || x === -10.87) cardon(t, x, y, z - 0.62, 1.66);
    else verode(t, x, y, z, 1.04 + t.azar() * 0.43);
    for (let j = 0; j < 8; j++) pieza(esfera, j % 2 ? '#524347' : '#927264',
      x - 0.94 + t.azar() * 1.88, y, z + t.azar() * 0.748, 0.22, 0.132, 0.231);
  }
  // El paseo inferior gira junto a las huertas del fondo del barranco.
  const bancal = (x: number, y: number, z: number, ancho: number, fondo: number) => {
    superficie(caja, basalto, x, y / 2 - 0.68, z, ancho, y + 1.36, fondo, 2.45);
    pieza(caja, '#8b7661', x, y, z, ancho - 0.09, 0.087, fondo - 0.09);
  };
  bancal(-29.62, 1.32, 10.77, 7.36, 11.208);
  bancal(-30.46, 2.386, -0.718, 9.16, 11.87);
  bancal(-35.113, 3.78, 4.354, 7.46, 15.981);
  t.casa(-35.18, 8.82, 5.739, 4.381, 5.59, verde, 3.78);
  t.casa(-35.23, 1.864, 5.959, 3.4, 6, '#337d8c', 3.78);
  t.casa(-30.234, -3.286, 6.14, 4.718, 5.291, verde, 2.386);
  pieza(caja, '#d5c199', -25.998, 1.359, 11.102, 0.25, 0.109, 10.482);
  pieza(caja, '#d5c199', -28.15, 1.356, 16.301, 4.557, 0.108, 0.294);
  farola(t, -26.273, 1.331, 13.583, 1);
  for (const [x, z] of [[-26.894, 7.1], [-27.378, 10.339], [-26.746, 15.231], [-30.47, 15.317]])
    verode(t, x, 1.34, z, 0.824 + t.azar() * 0.569);
  for (const [x, z] of [[-28.634, 14.64], [-30.06, 9.256]]) cardon(t, x, 1.358, z, 1.736);
  // Arranque enlosado del camino que asciende al otro lado de la cala.
  const peldaño = SALIDA.ancho / 15;
  for (let i = 0; i < 15; i++) {
    const x = SALIDA.x + SALIDA.ancho - (i + 0.5) * peldaño;
    const y = RIO + (i + 0.5) * (SALIDA.y - RIO) / 15;
    superficie(caja, basalto, x, y / 2 - 0.638, SALIDA.z, peldaño, y + 1.276, 3.61, 2.416);
    pieza(caja, '#bda481', x + 0.147, y, SALIDA.z, 0.064, 0.023, 3.563);
  }
  superficie(caja, basalto, SALIDA.x - 3.846, SALIDA.y / 2 - 0.835, SALIDA.z, 7.692, SALIDA.y + 1.67, 3.61, 2.338);
  superficie(caja, adoquin, SALIDA.x - 3.859, SALIDA.y - 0.045, SALIDA.z, 7.713, 0.112, 3.329, 2.663);
  for (const z of [16.436, 19.948]) {
    superficie(caja, basalto, -39.314, SALIDA.y + 0.203, z, 7.695, 0.451, 0.317, 2.641);
    pieza(caja, '#bfa886', -39.299, SALIDA.y + 0.465, z, 7.679, 0.073, 0.358);
  }
  for (const z of [16.12, 20.25]) for (let k = 0; k < 15; k++) {
    const x = -43.61 + 0.41 * k, y = 2.155 - 0.095 * k;
    pieza(esfera, k % 2 ? '#625748' : '#746152', x, y, z,
      0.67, 0.621, 0.545, 0.371, k, 0.188);
    if (k % 4 === 0)
      pieza(esfera, k % 8 ? '#879448' : '#94a459', x, y + 0.433, z, 0.481, 0.487, 0.567, 0.157, k);
  }
  bancal(-35.562, 2.157, 14.234, 5.169, 4.634);
  cardon(t, -34.429, 2.194, 14.339, 1.746);
  verode(t, -36.754, 2.159, 15.298, 1.113);
  for (const z of [16.435, 19.945]) {
    barra(t, '#235574', 0.081, [-30.289, 1.066, z], [-35.384, 3.253, z]);
    for (let k = 0; k < 4; k++)
      pieza(caja, '#235574', -30.289 - k * 1.691, 0.585 + k * 0.729, z, 0.066, 0.967, 0.065);
  }
  for (let i = 0; i < 106; i++) {
    const x = -31.14 + t.azar() * 10.77, z = 20.692 + t.azar() * 1.067;
    const r = 0.252 + 0.627 * t.azar();
    pieza(esfera, ['#554943', '#464145', '#635956'][i % 3], x, -0.23 + t.azar() * 0.301, z,
      r * 1.127, r, r, 0.146, x, z);
  }
  // Banco de piedra y parterres pequeños, fuera del eje de entrada.
  for (const x of [13.62, 18.63]) {
    pieza(caja, '#faf1d5', x, C + 0.21, -11.3, 0.98, 0.42, 0.97);
    pieza(caja, '#674638', x, C + 0.427, -11.3, 0.84, 0.02, 0.84);
    verode(t, x, C + 0.435, -11.3, 0.785);
  }
  pieza(caja, '#ede0c0', 16.11, C + 0.231, -11.27, 4.44, 0.465, 0.775);
  for (let j = 0; j < 4; j++) pieza(caja, '#bc7344', 16.11, C + 0.48, -11.6 + j * 0.201, 4.11, 0.067, 0.183);

  // Las dos velas de sombra se tensan entre postes de distinta altura.
  const lona = (p: number[], color: string) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    pieza(g, color, 0, C, 0, 1, 1, 1);
    g.dispose();
  };
  for (const [x, z, h] of [[27.49, -5.57, 3.46], [31.78, -2.874, 3.64], [27.49, -2.874, 2.74], [31.78, -5.57, 2.8]])
    pieza(caja, '#86563c', x, C + h / 2, z, 0.105, h, 0.105);
  lona([27.49, 3.412, -5.57, 27.49, 2.661, -2.874, 31.7, 3.575, -2.874], '#ffefa9');
  lona([27.56, 3.396, -5.57, 31.78, 3.56, -2.921, 31.78, 2.732, -5.57], '#ffe9bb');
  const puesto = superficie(caja, t.materiales.cal, 29.66, C + 0.508, -4.321, 3.836, 1.032, 2.19, 4);
  hitos.push({ nombre: sitio.mirador.nombre, superficies: [puesto] });
  pieza(caja, '#357a80', 29.66, C + 1.043, -4.321, 4.134, 0.142, 2.37);
  for (const x of [28.72, 30.57]) {
    pieza(caja, '#f1dda5', x, C + 1.276, -3.657, 0.94, 0.301, 0.444);
    for (let i = 0; i < 6; i++)
      pieza(esfera, x < 30 ? '#fed44e' : '#b0c544', x - 0.337 + (i % 3) * 0.331, C + 1.43,
        -3.575 - 0.18 * Math.floor(i / 3), 0.161, 0.143, 0.161);
  }
  // Sombra de la terraza y puerta celeste del paseo inferior.
  pieza(caja, '#476667', 12.89, 0.851, ribera(12.89) - ANCHO + 0.024, 1.076, 1.47, 0.072, 0, -0.12);
  pieza(caja, '#86cfd1', 12.89, 0.823, ribera(12.89) - ANCHO + 0.067, 0.93, 1.393, 0.062, 0, -0.12);
  pieza(esfera, '#d4a165', 13.226, 0.793, ribera(13.226) - ANCHO + 0.138, 0.067, 0.051, 0.055);
}

/** Los balcones miran a El Río. La esquina de Los Verodes opone
 * una galería corrida al alero redondo de la casa de enfrente. */
export function casasDelRio(t: Taller, hitos: Hitos) {
  const { caja, poste, esfera } = t.formas;
  const { cal, basalto } = t.materiales;
  const { pieza, superficie, ventanas } = t;
  function postigo(x: number, y: number, frente: number, color: string, abierto = true) {
    pieza(caja, '#3c494c', x, y, frente, 1.058, 1.451, 0.091);
    pieza(caja, '#fff0d9', x, y - 0.72, frente, 1.29, 0.129, 0.352);
    if (abierto) {
      ventanas.push([x, y, frente + 0.034, 0.894, 1.25, 0.039]);
      pieza(caja, verde, x, y, frente + 0.073, 0.045, 1.26, 0.054);
      pieza(caja, verde, x, y + 0.18, frente + 0.081, 0.93, 0.046, 0.045);
    }
    for (const lado of [-1, 1]) {
      const px = x + (abierto ? 0.791 : 0.251) * lado;
      pieza(caja, color, px, y + 0.016, frente + 0.091, 0.471, 1.387, 0.076);
      for (let j = 0; j < 8; j++) {
        pieza(caja, color, px, y - 0.521 + j * 0.156, frente + 0.13, 0.386, 0.089, 0.067, -0.371);
      }
    }
  }
  function galeria(x: number, ancho: number, color: string) {
    const z = -13.617, n = Math.round(ancho / 2.92);
    const fachada = superficie(caja, cal, x, C + 2.685, z - 3.244, ancho, 5.37, 6.488, 5.1);
    for (let i = 0; i < 2; i++) {
      const y = C + 2.685 * i;
      pieza(caja, '#fff9e8', x, y + 2.646, z + 0.712, ancho + 0.091, 0.202, 1.717);
      pieza(caja, color, x, y + 0.47, z + 1.343, ancho - 0.16, 0.221, 0.133);
      pieza(caja, color, x, y + 0.878, z + 1.343, ancho - 0.16, 0.153, 0.152);
      for (let j = 0; j <= n; j++) {
        const a = x + (j / n - 0.5) * (ancho - 0.28);
        pieza(caja, marfil, a, y + 1.278, z + 1.312, 0.238, 2.58, 0.27);
        if (j === n) continue;
        postigo(a + (ancho - 0.28) / n / 2, y + 1.426, z, color, i !== j);
      }
    }
    for (const y of [0.287, 2.596])
      superficie(caja, basalto, x, C + y, z - 2.561, ancho + 0.097, 0.534, 8.25, 2.44);
    pieza(caja, '#fff8e4', x, C + 5.433, z - 2.661, ancho + 0.217, 0.244, 8.729);
    pieza(caja, '#f3e7d6', x + 0.634, C + 5.97, z - 4.5, 0.597 * ancho, 1.09, 3.6);
    for (const dx of [-0.65, 0.65]) pieza(caja, '#504647', x + 0.634 + dx, C + 6, z - 2.685, 0.686, 0.179, 0.063);
    return fachada;
  }
  const verdeRio = galeria(3.193, 8.461, verde);
  galeria(-20.78, 8.95, '#36778c');

  // Las esquinas de los muros y del vuelo del alero comparten centro.
  const curva = new T.CylinderGeometry(1, 1, 1, 24);
  const x = 14.19, z = -13.867;
  const esquina = superficie(curva, cal, x, C + 2.345, z, 1.702, 4.69, 1.702, 4.3);
  const zocalo = superficie(curva, basalto, x, C + 0.719, z, 1.728, 1.48, 1.728, 2.57);
  pieza(curva, '#fff3d4', x, C + 4.748, z, 2.09, 0.238, 2.09);
  curva.dispose();
  superficie(caja, cal, 16.65, C + 2.351, -17.11, 4.921, 4.702, 9.89, 5);
  superficie(caja, basalto, 16.65, C + 0.718, -17.09, 4.946, 1.479, 9.91, 2.57);
  pieza(caja, '#fff3d4', 15.808, C + 2.371, -17.952, 6.648, 4.742, 8.171);
  pieza(caja, marfil, 16.813, C + 4.738, -16.945, 5.423, 0.246, 10.385);
  pieza(caja, marfil, 15.79, C + 4.738, -18.064, 7.387, 0.246, 8.469);
  for (const u of [15.01, 17.842]) {
    postigo(u, C + 3.027, -12.156, verde, false);
    pieza(caja, verde, u, C + 0.989, -12.102, 1.46, 0.438, 0.079);
    for (let j = 0; j < 6; j++) pieza(caja, marfil, u - 0.526 + 0.214 * j, C + 0.989, -12.056,
      0.025, 0.403, 0.032, 0, 0, -0.32);
  }
  for (const lado of [-1, 1]) for (const s of [-14.951, -17.7, -20.46]) {
    const u = lado < 0 ? 7.486 : 12.455;
    pieza(caja, '#41625c', u, C + 2.984, s, 0.132, 1.522, 1.372);
    for (let j = 0; j < 7; j++) pieza(caja, verde, u - lado * 0.083, C + 2.412 + 0.195 * j, s, 0.089, 0.138, 1.236);
  }
  hitos.push({ nombre: sitio.verodes.nombre, superficies: [verdeRio, esquina, zocalo] });
  for (const u of [7.39, 12.57]) {
    pieza(caja, '#efe2cd', u, C + 0.3, -12.89, 1.583, 0.599, 2.38);
    pieza(caja, '#685746', u, C + 0.589, -12.89, 1.347, 0.082, 2.171);
    for (const s of [-12.31, -13.16]) verode(t, u, C + 0.618, s, 0.925);
  }

  // Fachada escalonada, con baranda de balaustres y tejadillos de teja.
  for (let i = 0; i < 3; i++) {
    const y = C + 2.527 * i, z = -13.31 - 1.09 * i;
    pieza(caja, i === 1 ? '#edaa75' : '#f2b778', -12.553, y + 1.263, z - 3, 6.937, 2.526, 6.02);
    for (const u of [-14.022, -10.898]) postigo(u, y + 1.32, z, '#ad5947', i !== 1);
    pieza(caja, '#ffebce', -12.553, y + 0.041, z + 0.501, 6.976, 0.13, 1.242);
    pieza(caja, '#ffebce', -12.553, y + 0.915, z + 0.974, 6.866, 0.141, 0.229);
    for (let j = 0; j < 23; j++) pieza(poste, marfil, -15.805 + j * 0.296, y + 0.463, z + 0.976, 0.143, 0.76, 0.143);
    for (let j = 0; j < 35; j++) pieza(poste, '#bd6547', -15.932 + j * 0.198, y + 2.396, z + 0.274, 0.204, 0.829, 0.194, 1.885);
  }
  // La casita de las mudadas tiene el hueco de la puerta entre dos postigos.
  const casa = superficie(caja, cal, -4.85, C + 1.756, -15.266, 7.117, 3.512, 6.082, 5.53);
  postigo(-7.142, C + 1.56, -12.201, verde);
  postigo(-2.51, C + 1.56, -12.201, verde, false);
  pieza(caja, '#28424b', -4.65, C + 1.16, -12.179, 1.548, 2.32, 0.142);
  for (let i = 0; i < 6; i++)
    pieza(caja, '#277566', -5.206 + 0.223 * i, C + 1.073, -12.084, 0.198, 2.146, 0.082);
  pieza(esfera, '#ffd378', -4.193, C + 1.098, -12.018, 0.073, 0.073, 0.094);
  // Placa de madera sobre la puerta, a salvo del rótulo de la cesta.
  pieza(caja, verde, -4.65, C + 2.834, -12.127, 1.852, 0.937, 0.181);
  pieza(caja, marfil, -4.65, C + 2.833, -12.023, 1.733, 0.839, 0.041);
  pieza(caja, '#cc3929', -5.065, C + 2.894, -11.987, 0.514, 0.473, 0.047);
  pieza(caja, '#135668', -5.14, C + 2.998, -11.952, 0.314, 0.17, 0.041);
  pieza(caja, '#188b8c', -4.354, C + 2.794, -11.98, 0.873, 0.272, 0.055);
  for (const u of [-5.064, -4.237]) {
    pieza(poste, oscuro, u, C + 2.646, -11.944, 0.304, 0.058, 0.304, PI / 2);
    pieza(poste, '#ffbe3c', u, C + 2.646, -11.897, 0.144, 0.048, 0.144, PI / 2);
  }
  pieza(caja, marfil, -4.85, C + 3.56, -15.258, 7.36, 0.253, 6.524);
  pieza(caja, '#eee9d9', -5.57, C + 4.64, -16.762, 4.292, 2.17, 3.971);
  postigo(-5.84, C + 4.678, -14.752, '#487d65', false);
  // Solo la cesta activa el recuerdo. La puerta contigua da paso a la casa.
  const viaje = superficie(poste, cal, -6.243, C + 0.314, -11.681, 0.844, 0.531, 0.538, 0.64);
  hitos.push({ nombre: sitio.verano.nombre, superficies: [viaje] });
  // Cesta de viaje y manta atada delante de la puerta.
  for (let j = 0; j < 7; j++) pieza(poste, j % 2 ? '#ad6942' : '#e1a659', -6.243, C + 0.058 + j * 0.08,
    -11.681, 0.796 + j * 0.049, 0.087, 0.531 + j * 0.039);
  pieza(poste, '#d26442', -6.24, C + 0.692, -11.67, 0.441, 0.952, 0.411, 0, 0.034, PI / 2);
  for (const u of [-6.541, -5.981]) pieza(poste, '#ffebbd', u, C + 0.69, -11.67, 0.481, 0.063, 0.449, 0, 0, PI / 2);
  return casa;
}
