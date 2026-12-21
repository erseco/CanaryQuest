import type { Obras } from '../sitios/pinar-taller';
import { type Punto, type Cantera, ocre } from './cantera';
import { boca, ANGULO } from './tunel';
import { CALLE as Y } from '../sitios/timijiraque-plano';
import { TIMIJIRAQUE as t, PASEO_TIMIJIRAQUE as s } from '../../data/dialogos';
const { sin, cos, PI } = Math;
const asfalto = '#61565a',
  blanco = '#ffeccc';
export function travesia(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { poste, esfera },
  } = o.t;
  // La calzada sale en curva de la galería. El paseo estrecho del
  // restaurante queda separado del lado del mar por el paso elevado.
  o.bloque('#ab927e', -16.548, Y - 3.191, 14.431, 33.23, 6.293, 70.971);
  const [x0, , z0] = boca(0, 0, 1.128);

  // El centro de la curva está al este, se avanza a z creciente.
  const radio = 14.651;
  const p = (u: number, x: number, h: number): Punto => {
    const a = ANGULO * (1 - u);
    return [x0 + radio * cos(ANGULO) - (radio - x) * cos(a), Y + h, z0 + radio * sin(ANGULO) - (radio - x) * sin(a)];
  };
  const [e, , z] = p(1, 0, 0);
  const via = (b: number, w: number, h: number, col: string, continua = true) => {
    for (let j = 0; j < 20; j++) {
      const a = j / 20,
        f = a + 0.05;
      c.cara(col, p(a, b + w / 2, h), p(a, b - w / 2, h), p(f, b - w / 2, h), p(f, b + w / 2, h));
    }
    if (continua) c.tramo(e + b, z, e + b, 53, Y + h, Y + h, w, col, 0);
  };
  via(0, 6.853, -0.036, asfalto);
  via(-3.431, 0.142, -0.006, '#dbad6c');
  via(3.393, 0.148, -0.004, blanco);
  via(-3.195, 0.078, -0.027, blanco);
  via(3.181, 0.078, -0.027, blanco);
  for (const d of [-1, 1]) via(d * 0.117, 0.113, -0.026, blanco, false);
  for (let j = 0; j < 22; j++) {
    const h = z + j * 2.866;
    if (h > 9 && h < 15) continue;
    o.bloque(blanco, e, Y - 0.026, h + 0.734, 0.119, 0.01, 1.632);
  }
  // Baldosas de la acera, con una hilera en espiga en el lado de la playa.
  const rosa = ['#cc806c', '#db937b', '#e19b82', '#d58971', '#d78a73'];
  const borde = e + 3.474;
  // La acera ensancha junto a la galería. El viajero entra desde
  // La Estaca por el margen de la curva y se incorpora a la losa rosa.
  for (let i = 0; i < 20; i++) {
    const a = p(i / 20, 3.456, 0),
      b = p((i + 1) / 20, 3.456, 0);
    c.cara(c.elige(rosa), a, b, [0.061, Y, b[2]], [0.061, Y, a[2]]);
  }
  c.tramo(borde / 2, -11.243, borde / 2, 44, Y - 0.023, Y - 0.023, -borde, '#855749', 0.117);
  for (let i = 0; i < 78; i++) {
    const a = -11.376 + 0.753 * i,
      b = a + 0.736;
    for (let j = 0; j < 5; j++) {
      const u = (borde + 0.027) * (1 - j / 5),
        v = u - (borde + 0.027) * 0.2 - 0.017;
      const s = j % 2 === 0 ? 0.251 : 0,
        f = 0.251 - s;
      c.cara(c.elige(rosa), [u, Y, a + s], [u, Y, b + s], [v, Y, b + f], [v, Y, a + f]);
    }
  }
  for (const i of [1, -1]) {
    const x = i === 1 ? borde : -10.387;
    for (let j = 0; j < 69; j++) {
      const h = -10.474 + 0.782 * j;
      if (h > 9.684 && h < 13.724) continue;
      o.bloque(i > 0 ? '#ebd3b1' : '#ecb151', x, Y - 0.068, h, 0.156, 0.159, 0.759);
    }
  }
  // Nueve franjas del paso blanco y azul y los dientes de aproximación.
  c.tramo(-10.247, 12.075, -3.166, 12.075, Y - 0.005, Y - 0.005, 3.713, '#3474ae');
  for (let i = 0; i < 9; i++) {
    const x = -9.779 + i * 0.781;
    o.bloque('#fffbde', x, Y + 0.008, 12.075, 0.394, 0.021, 3.589);
    for (const l of [-1, 1]) {
      const z = 12.075 + l * 1.891;
      c.cara(blanco, [x - 0.26, Y - 0.013, z], [x + 0.26, Y - 0.013, z], [x, Y - 0.013, z + 0.684 * l]);
    }
  }
  for (let i = 0; i < 6; i++) {
    const z = -10.057 + i * 2.718;
    o.bloque('#7b6e69', -12.997, Y - 0.031, z, 5.231, 0.018, 2.699);
    o.bloque(blanco, -12.918, Y - 0.018, z + 1.328, 4.811, 0.012, 0.078);
    if (i % 2 === 0) {
      o.bloque('#344752', -10.798, Y + 0.291, z + 1.317, 0.124, 0.63, 0.124);
      pieza(esfera, '#e8c878', -10.798, Y + 0.616, z + 1.317, 0.094, 0.069, 0.094);
    }
  }
  for (let i = 0; i < 9; i++) {
    const z = -8.294 + i * 3.251;
    if (z > 8.6 && z < 14) continue;
    pieza(poste, '#234456', -3.534, Y + 0.263, z, 0.128, 0.537, 0.132);
    pieza(poste, '#f9e9c2', -3.522, Y + 0.465, z, 0.139, 0.034, 0.139);
  }
  for (const z of [-8.52, 4.765, 17.773, 29.789]) {
    const x = -3.627;
    pieza(poste, '#393e46', x, Y + 2.271, z, 0.139, 4.54, 0.136);
    for (let j = 0; j < 6; j++) {
      const p = (i: number): Punto => [
        x - 0.711 + 0.711 * cos((i * PI) / 12),
        Y + 4.488 + 0.721 * sin((i * PI) / 12),
        z,
      ];
      o.barra('#3c4146', p(j), p(j + 1), 0.124);
    }
    o.bloque('#443c3a', x - 0.963, Y + 5.219, z, 0.721, 0.097, 0.264);
    o.bloque('#fff1b7', x - 1.071, Y + 5.157, z, 0.449, 0.039, 0.249);
    o.t.ventanas.push([x - 1.07, Y + 5.128, z, 0.387, 0.052, 0.203]);
  }
  pieza(poste, '#535965', -3.46, Y + 1.156, 8.874, 0.081, 2.318, 0.081);
  pieza(poste, '#b13f38', -3.46, Y + 2.16, 8.874, 0.799, 0.062, 0.799, PI / 2);
  pieza(poste, blanco, -3.46, Y + 2.16, 8.874, 0.664, 0.067, 0.664, PI / 2);
  o.rotulo('', s.limite, -3.46, Y + 2.167, 8.838, 0.443, 0.361, '#333339', blanco, PI);
  banco(o);
  caseta(o, c);
}

function banco(o: Obras) {
  const x = -0.925,
    z = 27.321,
    { nombre } = t.banco;
  const hierro = '#493535';
  for (const l of [-1, 1]) {
    const a = x + l * 0.816;
    o.bloque(hierro, a, Y + 0.211, z, 0.115, 0.427, 0.528);
    o.barra(hierro, [a, Y + 0.216, z + 0.137], [a, Y + 1.014, z + 0.369], 0.091);
    o.barra(hierro, [a, Y + 0.433, z - 0.222], [a, Y + 0.711, z - 0.222], 0.061);
    o.barra(hierro, [a, Y + 0.711, z - 0.222], [a, Y + 0.691, z + 0.302], 0.077);
  }
  for (let j = 0; j < 4; j++) {
    o.tocar(nombre, j % 2 ? '#c16b2e' : '#d48235', x, Y + 0.439, z - 0.194 + j * 0.114, 2.136, 0.068, 0.106);
    o.tocar(
      nombre,
      j % 2 ? '#b95228' : '#d27938',
      x,
      Y + 0.612 + j * 0.124,
      z + 0.192 + j * 0.032,
      2.136,
      0.108,
      0.068,
    ).rotation.x = 0.214;
  }
}

function caseta(o: Obras, c: Cantera) {
  const x = -13.844,
    z = -15.233;
  o.cal(x, Y + 1.481, z, 4.17, 2.965, 5.07, '#ffecce');
  o.tejado(x, Y + 2.977, z, 4.587, 5.473, 0.852, true);
  for (const l of [-1, 1]) {
    const u = x + 2.091;
    c.cara('#b86442', [u, Y, z + 2.53 * l], [u, Y + 2.917, z], [u, Y, z]);
    o.bloque('#674535', x + l * 0.966, Y + 1.23, z + 2.547, 1.314, 2.456, 0.117);
    for (let i = 0; i < 9; i++)
      o.bloque('#442e2f', x + l * 0.966, Y + 0.775 + i * 0.147, z + 2.621, 1.173, 0.073, 0.047);
  }
  for (let j = 0; j < 4; j++)
    c.muro(
      -17.53 - j * 1.347,
      -17.777,
      -17.53 - j * 1.347,
      3.115,
      Y + 1.321 + j * 1.277,
      Y + 0.971 + j * 1.277,
      Y - 0.292 + j * 1.277,
      Y - 0.321 + j * 1.277,
      0.436,
      ocre,
      '#a16a4d',
    );
}
