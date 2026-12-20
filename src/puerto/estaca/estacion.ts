import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { aparcar } from '../sitios/coches';
import { ESTACA as t, PASEO_ESTACA as s, ESTACION } from '../../data/dialogos';
import { barraMetal, farola, cinta } from './muelles';
const { PI, cos, sin } = Math;
const marfil = '#f4ecda',
  tinta = '#234655',
  bronce = '#d18543',
  plata = '#c0cfcb';
export function estacion(o: Obras, m: Muros) {
  const {
    t: {
      pieza,
      formas: { esfera, caja, poste },
      azar,
    },
    cal,
    bloque,
  } = o;
  const nombre = t.terminal.nombre;
  // Frente de poniente. Al viajar se cruza por delante de la pérgola.
  cal(20.723, 2.781, -19.444, 4.994, 5.581, 13.07, '#e1d8c6');
  for (const [a, b] of [
    [-25.997, -23.28],
    [-19.755, -18.059],
    [-14.28, -12.734],
  ]) {
    m.muro([18.284, 0, a], [18.284, 0, b], 5.041, 0.586);
    if (a < -23) {
      bloque(tinta, 17.957, 3.257, -24.642, 0.094, 0.72, 2.13);
      for (let i = 0; i < 5; i++) bloque(plata, 17.889, 3.257, -25.698 + i * 0.531, 0.094, 0.73, 0.041);
    }
  }
  m.muro([18.224, 0, -12.802], [23.237, 0, -12.802], 5.132, 0.428);
  // Acristalamiento oscuro en dos alturas. Reflejos cortos y cálidos de mediodía.
  for (const z of [-21.493, -16.138]) {
    o.tocar(nombre, tinta, 18.126, 2.446, z, 0.211, 4.912, 3.685);
    for (let i = 0; i < 6; i++) {
      const v = z + (i - 2.5) * 0.615;
      for (let f = 0; f < 4; f++) {
        const y = 0.578 + 1.232 * f;
        bloque(['#24424d', '#2d505e', '#3d6370', '#528598'][f], 18.011, y, v, 0.027, 1.176, 0.593);
        if ((f + i) % 5 === 0) o.t.ventanas.push([17.989, y, v, 0.031, 1.145, 0.565]);
        if (f >= 2 && i % 3 === 0) pieza(caja, '#729ba2', 17.982, y, v, 0.034, 0.871, 0.056, 0.489);
      }
      bloque('#35404a', 17.973, 2.417, v - 0.31, 0.062, 4.901, 0.036);
    }
    for (const a of [0, 1.182, 2.408, 3.64, 4.823]) bloque('#283b48', 17.944, a, z, 0.099, 0.063, 3.763);
    bloque('#b85d43', 17.911, 2.28, z, 0.054, 0.127, 3.724);
  }
  // Las dos hojas se tocan por separado de la pérgola y las ventanas.
  for(const z of [-16.504,-15.771]){
    o.tocar(ESTACION.nombre,'#355363',17.869,1.04,z,.073,2.073,.711);
    bloque('#557c8a',17.824,1.572,z,.035,.856,.646);
    bloque(plata,17.832,.171,z,.045,.268,.654);
  }
  for (const z of [-16.886, -15.384]) {
    bloque(plata, 17.911, 1.07, z, 0.066, 2.144, 0.071);
    bloque(bronce, 17.791, 1.039, z + Math.sign(-16.138 - z) * 0.648, 0.093, 0.423, 0.04);
  }
  bloque(plata, 17.884, 2.132, -16.138, 0.108, 0.13, 1.581);
  o.rotulo(ESTACION.nombre, s.puerta, 17.857, 2.491, -16.138, 3.325, 0.495, '#ffecb4', '#245069', -PI / 2);
  // Alero beige, columnas cilíndricas y lamas que dan la sombra rayada.
  cal(20.31, 5.158, -19.492, 5.82, 0.637, 13.51, '#f3ead6');
  for (let i = 0; i <= 4; i++) {
    const z = -25.112 + i * 3.391;
    pieza(poste, '#e1d3bb', 16.697, 2.892, z, 0.224, 5.784, 0.224);
    bloque('#aa917a', 17.604, 5.441, z, 2.52, 0.184, 0.146);
  }
  for (let i = 0; i <= 64; i++) {
    const z = -26.237 + i * 0.214;
    bloque(i % 3 ? '#ac6231' : '#cd8b4e', 17.514, 5.684, z, 2.727, 0.226, 0.103);
  }
  bloque('#714331', 17.828, 5.755, -19.438, 0.117, 0.086, 13.628);
  o.rotulo(nombre, s.letrero, 17.372, 5.088, -19.524, 7.36, 0.637, '#25485a', '#faebcb', -PI / 2);
  // El módulo alto sobresale por encima del desembarco.
  m.muro([21.012, 0.013, -16.493], [21.012, 0.013, -12.336], 7.225, 3.192);
  cal(20.613, 6.617, -14.401, 3.721, 1.798, 4.635);
  bloque('#436b79', 18.727, 6.716, -14.415, 0.173, 1.375, 4.4);
  for (let i = 0; i < 9; i++) bloque(marfil, 18.618, 6.736, -16.482 + i * 0.515, 0.104, 1.391, 0.067);
  cal(20.652, 7.541, -14.401, 4.573, 0.221, 4.939);
  for (let i = 0; i < 3; i++) {
    bloque('#afa599', 21.688, 0.629 + 5.413, -19.795 - 1.752 * i, 1.141, 0.895, 1.053);
    for (let j = 0; j < 4; j++) bloque('#786f67', 21.612, 6.481, -20.215 - 1.752 * i + j * 0.237, 0.821, 0.035, 0.149);
  }
  // Recuerdo vecinal. La posición en el zaguán es una interpretación.
  const a = t.mundi.nombre;
  o.tocar(a, '#673c22', 17.938, 1.394, -18.909, 0.167, 1.05, 1.174);
  bloque('#be9147', 17.847, 1.414, -18.909, 0.048, 0.892, 1.051);
  o.rotulo(a, s.placa, 17.816, 1.529, -18.909, 0.89, 0.26, '#522119', '#eabb73', -PI / 2, true);
  for (let i = 0; i < 4; i++)
    bloque('#804020', 17.816, 1.361 - 0.059 * i, -18.908, 0.021, 0.027, i === 3 ? 0.363 : 0.664);
  for (const d of [-1, 1])
    for (const f of [-1, 1])
      pieza(esfera, '#f2d89b', 17.807, 1.42 + 0.386 * d, -18.912 + 0.445 * f, 0.044, 0.039, 0.037);

  // Pasarela acristalada hacia la cafetería, exenta.
  cal(20.172, 2.843, -11.686, 2.141, 0.231, 2.916);
  barraMetal(o, 19.239, -13.636, 19.239, -9.821, 2.997);
  barraMetal(o, 21.13, -13.636, 21.13, -9.821, 2.997);
  for (const z of [-10.201, -6.75])
    for (const x of [17.12, 20.86]) pieza(poste, '#cbc6b5', x, 1.34, z, 0.228, 2.68, 0.22);
  m.muro([20.508, 0, -10.045], [20.508, 0, -6.911], 3.72, 0.728);
  cal(19.004, 2.745, -8.582, 4.685, 0.23, 4.454);
  bloque(tinta, 18.983, 3.59, -8.582, 3.993, 1.596, 3.931);
  for (let i = 0; i < 8; i++) {
    bloque(plata, 16.937, 3.602, -10.484 + i * 0.549, 0.073, 1.571, 0.051);
    bloque(plata, 17.16 + i * 0.519, 3.611, -6.609, 0.077, 1.558, 0.051);
  }
  for (let i = 0; i < 4; i++) o.t.ventanas.push([17.274 + i * 0.952, 3.47, -6.584, 0.881, 0.338, 0.046]);
  cal(19.021, 4.406, -8.592, 4.787, 0.209, 4.456);
  o.rotulo(nombre, s.cafeteria, 16.871, 3.671, -8.462, 2.338, 0.483, '#fff6d8', '#267975', -PI / 2, true);
  o.rotulo(nombre, s.mar, 18.94, 2.391, -6.319, 3.391, 0.675, '#f4fcda', '#296551');
  // Sombra del bar, dos mesas y el panel de recogida de equipajes.
  for (const z of [-9.644, -7.684]) {
    pieza(poste, tinta, 18.183, 0.444, z, 0.125, 0.872, 0.125);
    pieza(poste, '#db9243', 18.183, 0.887, z, 0.813, 0.086, 0.813);
    for (const u of [-1, 1]) {
      bloque('#168885', 18.164 + 0.607 * u, 0.418, z, 0.397, 0.095, 0.406);
      bloque('#236a64', 18.164 + 0.757 * u, 0.556, z, 0.091, 0.932, 0.406);
    }
  }
  o.rotulo(nombre, s.llegadas, 17.835, 2.181, -21.471, 2.316, 0.537, '#effcee', '#2e75a0', -PI / 2);
  // Avenida, paso de cebra y estacionamiento al norte de la marina.
  for (let i = 0; i < 10; i++) bloque(marfil, 13.144 + i * 0.238, -0.016, -20.674, 0.127, 0.013, 3.936);
  for (let i = 0; i < 19; i++) {
    const x = -6.088 + i * 1.243;
    bloque(marfil, x, -0.016, -24.201, 0.049, 0.015, 2.834);
    if (i % 4 === 2 || i === 0 || i === 18 || i === 11) continue;
    aparcar(
      o.t,
      ['#e8e4dc', '#696d84', '#d75645', '#487b93', '#eff1d2'][i % 5],
      x - 0.611,
      -0.023,
      -24.071,
      0.015 * (azar() - 0.5),
      i % 5 === 3,
    );
  }
  for (let i = 0; i < 9; i++) bloque(marfil, -5.34 + i * 2.052, -0.014, -21.544, 1.026, 0.018, 0.063);
  for (const z of [-19.794, -23.724]) farola(o, 12.455, z, 4.387);
  for (const x of [-1.988, 6.378, 10.753]) {
    const z = x > 9 ? -18.423 : -20.743;
    bloque('#d6c6b3', x, 0.04, z, 1.776, 0.143, 0.686);
    bloque('#7c5039', x, 0.119, z, 1.6, 0.044, 0.586);
    for (let i = 0; i < 13; i++) {
      const a = (2 * PI * i) / 13;
      pieza(
        esfera,
        i % 3 === 0 ? '#ab4550' : '#6d903e',
        x + 0.675 * cos(a),
        0.177 + azar() * 0.164,
        z + 0.18 * sin(a),
        0.212,
        0.254,
        0.186,
      );
    }
  }
  for (let i = 0; i < 6; i++) {
    const z = -21.271 + i * 0.392;
    pieza(poste, '#52b192', 15.948, 0.26, z, 0.128, 0.537, 0.125);
    bloque('#fbf5d6', 15.948, 0.379, z, 0.133, 0.088, 0.133);
  }
  for (const y of [1.476, 1.913]) bloque('#394855', 14.331, y - 0.915, -19.431, 0.083, 1.831, 0.081);
  o.rotulo(nombre, s.salida, 14.33, 2.07, -19.389, 1.869, 0.432, '#fffbe6', '#155c9b');
  o.rotulo(nombre, s.mar, 14.33, 1.589, -19.389, 1.869, 0.432, '#fffbe6', '#278063');
  for (const d of [-1, 1])
    for (const f of [-1, 1]) {
      const y = d < 0 ? 2.07 : 1.589;
      cinta(o, '#fbf5dc', 14.331 + d * 0.698, -19.367, 14.331 + d * 0.816, -19.367, y + 0.07 * f, 0.018, 0.037);
    }
}
