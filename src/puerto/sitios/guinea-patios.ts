import * as T from 'three';
import { GUINEA } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { murete, tunera } from './guinea-casas';
import { pita } from './guinea-entrada';
import { cotaGuinea } from './guinea-plano';

const { PI, sin, cos } = Math;

function aljibe(t: Taller) {
  const { pieza, formas: { caja, poste, esfera }, materiales: { basalto } } = t;
  const x = -17.11, z = -3.064, y = cotaGuinea(x, z);
  const vaso = t.superficie(caja, basalto, x, y - 0.029, z - 0.106, 3.11, 0.911, 2.657, 2.11);
  const brocal = t.superficie(poste, basalto, x, y + 0.573, z, 1.612, 0.769, 1.612, 1.47);
  for (let j = 0; j < 11; j++) {
    const a = 2 * PI * j / 11;
    pieza(caja, j % 3 ? '#c1a581' : '#a5866d', x + sin(a) * 0.726, y + 0.977, z + cos(a) * 0.726,
      0.403, 0.203, 0.382, 0, a);
  }
  pieza(poste, '#1e2840', x, y + 0.964, z, 1.183, 0.031, 1.184);
  pieza(esfera, '#75a9a7', x + 0.162, y + 0.984, z - 0.086, 0.225, 0.011, 0.063);
  for (const l of [-1, 1]) pieza(poste, t.madera, x + l * 0.997, y + 1.176, z, 0.123, 1.689, 0.123);
  pieza(poste, '#ac743c', x, y + 1.896, z, 0.153, 2.426, 0.154, 0, 0, PI / 2);
  pieza(poste, '#d9af67', x, y + 1.897, z, 0.213, 0.317, 0.211, 0, 0, PI / 2);
  pieza(poste, '#e8b866', x, y + 1.41, z + 0.083, 0.028, 0.874, 0.026);
  return { nombre: GUINEA.aljibe.nombre, superficies: [vaso, brocal] };
}

function lagar(t: Taller) {
  const { pieza, formas: { caja, poste, esfera }, materiales: { basalto }, madera } = t;
  const x = -28.49, z = -5.508, y = cotaGuinea(x, z);
  const pila = t.superficie(caja, basalto, x, y + 0.112, z, 3.567, 1.048, 2.412, 2.724);
  pieza(caja, '#552e39', x, y + 0.64, z, 3.416, 0.061, 2.276);
  for (const l of [-1, 1]) {
    pieza(caja, madera, x + l * 1.763, y + 0.807, z, 0.175, 0.558, 2.634);
    pieza(caja, '#9d6c44', x, y + 0.808, z + l * 1.189, 3.474, 0.413, 0.166);
    pieza(caja, '#52342a', x - 1.48, y + 1.688, z + 0.321 * l, 0.343, 2.392, 0.225);
  }
  pieza(poste, '#ad794e', x, y + 0.921, z, 1.724, 0.45, 1.722);
  for (let i = 0; i < 3; i++)
    pieza(caja, '#8e593a', x, y + 1.195 + 0.189 * i, z, 1.266, 0.188, 0.631, 0, i % 2 * PI / 2);
  pieza(caja, '#683b2b', x + 0.414, y + 1.985, z, 4.494, 0.578, 0.413, 0, 0, 0.159);
  pieza(poste, madera, x + 2.208, y + 1.53, z, 0.226, 3.166, 0.226);
  for (let i = 0; i < 18; i++) pieza(poste, '#a47147', x + 2.208, y + 0.651 + 0.124 * i,
    z, 0.318, 0.061, 0.316, 0, 0, -0.216);
  pieza(poste, '#a07445', x + 2.208, y + 1.163, z, 0.102, 1.765, 0.105, PI / 2);
  pieza(poste, '#52342a', x + 0.975, y + 0.727, z + 1.297, 0.153, 0.718, 0.159, 1.904);
  pieza(esfera, '#b95b3a', x + 0.973, y + 0.244, z + 1.504, 0.309, 0.32, 0.261);
  pieza(poste, '#ea9a54', x + 0.97, y + 0.494, z + 1.504, 0.478, 0.081, 0.487);
  pieza(poste, '#68273a', x + 0.97, y + 0.53, z + 1.503, 0.316, 0.035, 0.321);
  for (let i = 0; i < 58; i++)
    pieza(esfera, i % 4 ? '#733769' : '#a65065', x - 1.228 + 0.752 * t.azar(), y + 0.747 + t.azar() * 0.196,
      z + 0.267 + 0.835 * t.azar(), 0.135, 0.137, 0.148);
  return { nombre: GUINEA.uva.nombre, superficies: [pila] };
}

function era(t: Taller) {
  const { pieza, formas: { caja, poste, esfera } } = t;
  const x = -41.717, z = -2.137, y = cotaGuinea(x, z);
  const redondel = new T.CylinderGeometry(2.692, 2.792, 0.338, 23);
  const losas = t.superficie(redondel, t.materiales.adoquin, x, y - 0.096, z, 1, 1, 1, 3.61);
  redondel.dispose();
  for (let i = 0; i < 24; i++) {
    const a = i * PI / 12;
    if (i !== 5 && i !== 6) pieza(esfera, i % 2 ? '#937d65' : '#6a5551',
      x + 2.603 * sin(a), y + 0.164, z + 2.603 * cos(a), 0.482, 0.261, 0.217, 0, a);
    pieza(esfera, '#d8a043', x + 1.281 * sin(a), y + 0.077, z + 1.07 * cos(a), 0.178, 0.043, 0.066, 0, a);
  }
  for (const [px, pz] of [[x - 1.367, z - 0.383], [x - 0.578, z - 0.927], [x + 0.224, z - 1.474]]) {
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      pieza(caja, i % 3 ? '#e5b34d' : '#bf8636', px + 0.186 * sin(a),
        y + 0.807, pz + 0.186 * cos(a), 0.159, 1.533 + t.azar() * 0.121, 0.185, -0.36 * cos(a), 0, sin(a) * 0.36);
    }
    pieza(poste, '#9b5b2b', px, y + 0.807, pz, 0.611, 0.169, 0.611);
  }
  return { nombre: GUINEA.era.nombre, superficies: [losas] };
}

function patios(t: Taller) {
  for (const [x, z, a, b] of [
    [-11.573, 1.624, -2.81, 1.96], [-11.573, 1.624, -12.98, 1.687],
    [-9.698, -0.79, -5.684, -0.842], [-14.746, -3.742, -14.839, 2.157],
    [-14.645, 8.263, -14.585, 6.413], [-14.585, 6.413, -14.872, 6.458],
    [-14.524, 11.852, -23.678, 11.84], [-26.496, 11.855, -28.673, 11.814],
    [-23.407, 15.418, -12.034, 15.571], [-23.415, 15.418, -29.085, 15.386],
    [-32.857, 15.413, -38.143, 15.512], [-38.143, 15.512, -42.816, 15.116],
    [-33.398, 14.721, -33.357, 9.314], [-33.357, 9.314, -39.763, 9.158],
    [-36.193, 5.023, -30.467, 5.038], [-35.534, -0.112, -35.542, 4.991],
    [-35.534, -0.112, -30.839, 0.115], [-38.462, 2.517, -38.527, 3.81],
    [-39.645, -0.094, -39.627, 4.879], [-40.305, -5.723, -31.039, -4.597],
    [-26.53, -2.497, -26.148, 1.182], [-19.345, -2.597, -19.353, 1.497],
    [-22.955, 6.812, -25.728, 6.432], [-23.759, 7.259, -23.614, 7.62],
    [-23.759, 8.021, -19.447, 7.986], [-45.87, -4.907, -46.104, 7.266],
    [-46.114, -8.38, -40.175, -11.825], [-40.175, -11.825, -32.338, -11.313],
    [-29.167, -11.319, -21.761, -13.855], [-16.751, -10.125, -13.896, -7.958],
    [6.894, -2.463, 2.456, -2.533], [6.894, -2.463, 6.872, -5.031],
    [13.443, -3.271, 13.516, 1.23], [13.516, 1.23, 16.723, 1.82],
  ]) murete(t, x, z, a, b, 0.645 + t.azar() * 0.399);
  for (const [i, [x, z, s]] of [
    [-8.861, 0.241, 1.15], [-11.841, 0.034, 1.213], [-13.938, 0.434, 1.178],
    [-19.494, -2.515, 1.375], [-21.577, 7.328, 1.274], [-20.148, 7.457, 1.54],
    [-19.334, 7.247, 0.978], [-23.792, 6.499, 0.938], [-24.672, 6.336, 0.847], [-38.572, 3.19, 0.838],
    [-26.102, 0.211, 1.517], [-32.853, -5.958, 1.498], [-31.137, -5.117, 1.21],
    [-35.847, -5.125, 1.19], [-35.437, 1.472, 0.753], [-39.956, 5.638, 0.927],
    [-27.287, 15.48, 0.884], [-29.022, 15.492, 0.87], [-34.518, 14.644, 1.392],
    [4.735, -3.782, 1.276], [2.795, -3.944, 1.335], [13.812, -1.926, 1.262],
  ].entries()) (i % 3 === 0 ? pita : tunera)(t, x, z, s);
}

export function pobladoGuinea(t: Taller) {
  const { pieza, formas: { caja, poste }, madera } = t;
  patios(t);
  const maderaVieja = new T.MeshStandardMaterial({ color: '#936138' });
  const x = -30.964, z = 15.388;
  for (const l of [-1, 1]) {
    pieza(poste, madera, x + 1.879 * l, 1.124, z, 0.194, 2.198, 0.194);
    pieza(caja, '#825330', x + 0.886 * l, 0.829, z, 1.949, 0.126, 0.144, 0, 0, l * 0.392);
  }
  const puerta = [0.495, 1.246].map(y => t.superficie(caja, maderaVieja, x, y, z, 3.867, 0.164, 0.145, 1));
  const piedra = t.superficie(t.formas.esfera, t.materiales.basalto, -20.167, 0.38, 7.398, 1.525, 0.731, 0.611, 1.837);
  return [aljibe(t), lagar(t), era(t), { nombre: GUINEA.murete.nombre, superficies: puerta },
    { nombre: GUINEA.tuneras.nombre, superficies: [piedra] }];
}
