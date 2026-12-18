import * as T from 'three';
import type { CasaPuerto } from '../../data/pueblos';
import { plantaInterior } from '../paseo';
import { tallerDePiezas } from '../piezas';

/** La cubierta se abre hacia la cámara para enseñar las varas que
 * sujetan los colmeros. El rastrillo es una réplica del ecomuseo. */
export function casaDeColmo(casa: CasaPuerto, sala: T.Group, mesa: T.Group, objeto: T.Group) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const { sin, cos, PI } = Math;
  const { x, z, ancho, fondo } = plantaInterior(casa);
  const tela = ['#dcb86d', '#faf1cb', '#bd492b', '#823c37', '#499179', '#185657'];
  const piedra = ['#665659', '#50424a', '#856e60', '#856157', '#433641'];
  const paja = ['#e5af4e', '#f7d27b', '#cf8c38', '#db9a3c'];
  const nogal = '#663924', tea = '#99532e', cal = '#e8b678';
  const palo = new T.CylinderGeometry(0.5, 0.51, 1, 12);
  pieza('#6a4b41', 0, -0.216, 0, 8.53, 0.412, 6.43);
  pieza('#b37b57', 0, -0.042, 0, 8.22, 0.082, 6.357);
  for (let j = 0; j < 11; j++) for (let i = 0; i < 13; i++) {
    const px = (i - 6) * 0.631, py = 0.147 + j * 0.295;
    if (j > 7 && Math.abs(px) > (10.68 - j) * 1.128) continue;
    pieza(piedra[(i + 2 * j) % 5], px + (j % 2 - 0.5) * 0.194,
      py, -3.015, 0.629, 0.293, 0.451 + 0.104 * sin(i * 3.433 + j));
    if (j < 6 && i > 0 && i < 12)
      pieza('#ae7651', px + 0.132, py + 0.07 * cos(i + j * 3.58), -2.786, 1.44, 0.724, 0.284, bola);
  }
  for (const l of [-1, 1]) {
    for (let i = 0; i < 10; i++) for (let j = 0; j < (i < 3 ? 5 - i : 2); j++)
      pieza(piedra[(i + j) % 5], l * 4.141, j * 0.308 + 0.154, -2.438 + i * 0.581, 0.541, 0.306, 0.584);
    pieza(nogal, l * 2.174, 2.834, -2.709, 4.782, 0.24, 0.201, cubo, 0, 0, -l * 0.364);
    for (let i = 0; i < 29; i++) {
      const px = (i + 0.5) * 0.158;
      pieza(paja[i % 4], l * px, 3.862 - px * 0.383, -2.761, 0.192, 0.465,
        1.072 + 0.087 * sin(2.21 * i), cubo, 0, 0, -l * 0.384);
    }
    for (const py of [2.67, 3.052])
      pieza(tea, l * 2.157, py + 0.176, -2.224, 0.088, 4.699, 0.079, palo, 0, 0, PI / 2 - 0.366 * l);
    for (let i = 1; i < 6; i++)
      pieza('#67351f', 0.771 * l * i, 3.838 - 0.294 * i, -2.203, 0.059, 0.534, 0.063, cubo, 0, 0, -0.36 * l);
  }
  pieza(nogal, 0, 2.14, -2.654, 8.516, 0.204, 0.251);
  pieza('#b57a39', 0, 3.935, -2.742, 0.468, 1.356, 0.456, palo, PI / 2);
  // Telas de la mudada, catre de madera y un baúl a los pies.
  for (const a of [-3.634, -2.041]) for (const b of [-2.114, 0.064])
    pieza(nogal, a, 0.392, b, 0.16, 0.824, 0.156);
  pieza(tea, -2.84, 0.511, -1.069, 1.883, 0.232, 2.45);
  pieza('#efd397', -2.84, 0.675, -1.098, 1.803, 0.169, 2.266);
  pieza('#fff2c9', -2.857, 0.852, -1.878, 1.468, 0.278, 0.557, bola, 0.12);
  for (let i = 0; i < 17; i++) {
    const tono = tela[(i * 3 + Math.floor(i / 3)) % tela.length];
    const pz = -1.458 + i * 0.095;
    pieza(tono, -2.839, 0.771, pz, 1.844, 0.063, 0.096);
    pieza(tono, -1.916, 0.56, pz, 0.067, 0.475 + 0.017 * sin(i), 0.096);
  }
  pieza(nogal, -2.628, 0.283, 0.418, 1.478, 0.559, 0.441);
  pieza(tea, -2.628, 0.584, 0.418, 1.513, 0.124, 0.451);
  for (const px of [-3.167, -2.089]) pieza('#383239', px, 0.341, 0.419, 0.113, 0.637, 0.465);
  pieza('#e6ad4d', -2.628, 0.491, 0.646, 0.167, 0.193, 0.043);

  // Esterilla trenzada y rancho de viaje al fondo.
  for (let i = 0; i < 14; i++)
    pieza(tela[[0, 1, 4, 5, 0, 2, 1][i % 7]], -1.108 + 0.15 * i, 0.01, 0.136, 0.15, 0.02, 2.607);
  for (const pz of [-1.285, 1.553]) for (let i = -10; i <= 10; i++)
    pieza('#edd093', i * 0.097 - 0.136, 0.008, pz, 0.041, 0.018, 0.266);
  pieza('#54413c', 0, 0.013, 2.776, 1.509, 0.04, 0.718);
  for (const l of [-1, 1]) pieza('#fce9a8', l * 0.113, 0.048, 2.8, 0.314, 0.023, 0.071, cubo, 0, l * 0.649);
  pieza(tea, 0.913, 1.273, -2.559, 3.774, 0.142, 0.467);
  for (const [px, r] of [[-0.542, 0.412], [0.031, 0.466], [2.406, 0.547]]) {
    pieza('#be5e38', px, 1.352 + r / 2, -2.502, r, 1.272 * r, r, bola);
    pieza('#904635', px, 1.376 + r, -2.502, r * 0.506, r * 0.317, r * 0.506, palo);
    pieza(cal, px, 1.343 + r * 0.51, -2.502, r * 0.938, r * 0.084, r * 0.938, palo);
  }
  for (const [px, h] of [[1.587, 1.963], [2.181, 2.023], [3.049, 1.846], [3.541, 1.461]]) {
    for (let j = 0; j < 18; j++) {
      const a = 2 * PI * j / 18;
      pieza(paja[j % 4], px + 0.163 * sin(a), h / 2, -2.497 + 0.141 * cos(a),
        0.121, h + 0.138 * sin(3.43 * j), 0.094, palo, -0.091, 0, -0.126);
    }
    for (const q of [0.26, 0.705]) pieza(nogal, px + (q - 0.5) * h * 0.126,
      h * q, -2.497 - (q - 0.5) * h * 0.091, 0.446, 0.122, 0.454, palo, -0.091, 0, -0.126);
  }
  reunir(sala);
  for (let i = 0; i < 5; i++)
    pieza(i % 2 ? tea : '#b66b3c', x, 0.798, z + (i - 2) * fondo / 5, ancho, 0.141, fondo / 5 - 0.009);
  for (const a of [-1, 1]) for (const b of [-1, 1])
    pieza(nogal, x + a * 0.957, 0.378, z + b * 0.529, 0.177, 0.756, 0.175);
  for (let i = 0; i < 21; i++) {
    const d = 0.017 * i;
    pieza(paja[i % 4], x - 0.184 + sin(i) * 0.082, 0.923 + 0.029 * cos(1.34 * i),
      z - 0.511 + d, 0.062, 1.613 + 0.22 * sin(2.71 * i), 0.052, palo, 0, 0, PI / 2);
  }
  reunir(mesa);
  // El lomo del rastrillo y cada una de las púas forman un solo objeto.
  pieza('#673823', x, 0.967, z + 0.37, 1.714, 0.208, 0.208);
  for (const a of [-1, 1]) pieza('#e3ab4a', x + a * 0.795, 0.97, z + 0.369, 0.079, 0.225, 0.224);
  for (let i = -6; i <= 6; i++)
    pieza(i % 2 ? '#f5cb78' : '#f7d895', x + 0.112 * i, 1.253, z + 0.313,
      0.047, 0.548, 0.054, palo, -0.21);
  reunir(objeto);
}
