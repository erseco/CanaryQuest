import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { CALLE } from '../sitios/pozo-plano';
import { PASEO_POZO as t, POZO } from '../../data/dialogos';
const { PI, cos, sin, ceil } = Math;

/** La carretera gira alrededor de una isleta antes de abrirse al mar.
 * Una calle trasera enlaza las tres bocacalles entre las antiguas casas. */
export function calle(o: Obras, m: Muros) {
  const { bloque, barra } = o;
  const {
    pieza,
    formas: { poste, esfera, caja },
    azar,
  } = o.t;
  const y = CALLE;
  const asfalto = '#615d63';
  bloque(asfalto, 14.01, y - 1.719, 7.785, 60.16, 3.438, 5.07);
  bloque('#605e63', -8.428, y - 2.125, 17.146, 11.917, 4.25, 13.652);
  bloque('#645f61', -8.365, y - 1.062, 24.282, 17.35, 2.1, 2.364);
  bloque('#655e62', 29.715, y - 2.97, 16.827, 28.988, 5.94, 13.013);
  bloque('#5e595c', 7.981, y - 2.97, 13.546, 14.505, 5.936, 6.452);
  bloque('#625c5e', 20.17, y - 2.832, 4.401, 10.753, 5.664, 1.698);
  // Las canaletas interrumpen la calzada. Sin raya central en la costa.
  for (const x of [3.77, 14.407, 31.883]) {
    bloque('#3d3840', x, y + 0.004, 7.81, 0.396, 0.012, 4.302);
    for (let i = 0; i < 24; i++) bloque('#766863', x, y + 0.014, 5.801 + 0.174 * i, 0.441, 0.019, 0.058);
  }
  function acera(x0: number, z0: number, x1: number, z1: number, cota: number, clara = false) {
    const n = ceil((x1 - x0) / 0.632),
      r = ceil((z1 - z0) / 0.632);
    const dx = (x1 - x0) / n,
      dz = (z1 - z0) / r;
    const colores = clara
      ? ['#c5905d', '#b98960', '#d7a674']
      : ['#c88878', '#c78474', '#d2927c', '#dc9684', '#c77c70'];
    bloque('#895e55', (x1 + x0) * 0.5, cota - 0.063, (z1 + z0) * 0.5, x1 - x0, 0.122, z1 - z0);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < r; j++)
        bloque(
          colores[Math.floor(azar() * colores.length)],
          x0 + (i + 0.5) * dx,
          cota + 0.006,
          z0 + (j + 0.5) * dz,
          dx - 0.013,
          0.03,
          dz - 0.013,
        );
  }
  acera(-15.909, 4.857, -2.61, 6.159, y);
  acera(-2.575, 5.25, 2.086, 6.159, y);
  acera(2.126, 4.969, 4.183, 6.159, y);
  acera(-14.717, 6.21, -13.212, 22.17, y);
  acera(-12.986, 10.96, -10.475, 11.482, y);
  acera(-3.41, 10.5, -2.503, 22.53, y);
  acera(18.488, 9.943, 26.714, 11.024, y, true);
  acera(3.873, 10.332, 12.549, 12.624, y, true);
  acera(29.598, 10.316, 40.293, 10.896, y, true);
  // Isleta de picón con bordillo redondeado y plantas tapizantes.
  bloque('#754a3a', -8.533, y + 0.029, 15.027, 2.183, 0.074, 6.891);
  for (const s of [-1, 1]) {
    const z = 15.027 + s * 3.404;
    pieza(poste, '#784936', -8.533, y + 0.046, z, 2.327, 0.09, 2.327);
    bloque('#d68e77', -8.533 + s * 1.233, y + 0.038, 15.027, 0.307, 0.13, 6.947);
    for (let i = 0; i < 9; i++) {
      const k = (PI * (i + 0.5)) / 9;
      pieza(
        caja,
        '#e3977a',
        -8.533 + 1.215 * cos(k),
        y + 0.067,
        z + s * 1.215 * sin(k),
        0.351,
        0.132,
        0.426,
        0,
        -s * k,
        0,
      );
    }
  }
  for (let i = 0; i < 43; i++) {
    const x = -9.204 + azar() * 1.36,
      z = 11.437 + 7.186 * azar();
    pieza(esfera, i % 3 ? '#6a883d' : '#8c9343', x, y + 0.11, z, 0.314, 0.227, 0.294, 0.086, i * 0.716);
    if (i % 2) pieza(esfera, i % 5 ? '#ffc132' : '#d86636', x, y + 0.306, z, 0.123, 0.107, 0.116);
  }
  for (const [x, z] of [
    [-13.939, 5.323],
    [-14.471, 22.094],
    [-2.871, 12.341],
    [2.53, 5.175],
    [14.524, 10.742],
    [18.691, 10.626],
    [26.516, 10.643],
    [29.978, 10.658],
    [40.053, 10.65],
    [39.846, 4.996],
    [15.441, 19.228],
  ]) {
    pieza(poste, '#282936', x, y + 0.242, z, 0.215, 0.523, 0.215);
    pieza(poste, '#2c3039', x, y + 1.678, z, 0.096, 2.771, 0.096);
    pieza(poste, '#313242', x, y + 2.976, z, 0.341, 0.085, 0.341);
    pieza(poste, '#ffdea4', x, y + 3.163, z, 0.282, 0.346, 0.282);
    pieza(poste, '#292736', x, y + 3.362, z, 0.574, 0.072, 0.574);
    pieza(esfera, '#373644', x, y + 3.432, z, 0.273, 0.113, 0.273);
    for (const a of [-1, 1]) bloque('#373341', x + 0.134 * a, y + 3.167, z, 0.024, 0.337, 0.036);
  }
  // Hacia el caserío, frente al inicio del camino y el cartel del autobús.
  for (const x of [-10.59, -8.25]) bloque('#49322d', x, y + 1.09, 24.171, 0.119, 2.665, 0.134);
  bloque('#6f422a', -9.42, y + 1.913, 24.17, 2.592, 0.668, 0.172);
  o.rotulo(POZO.hotel.nombre, t.pueblo, -9.42, y + 1.921, 24.076, 2.38, 0.491, '#fff5cd', '#564029', PI);
  barra('#3e3639', [-14.354, y, 15.661], [-14.354, y + 2.476, 15.661], 0.087);
  const senal = o.tocar(POZO.hotel.nombre, '#223b59', -14.353, y + 2.146, 15.661, 0.109, 0.652, 0.575);
  senal.rotation.y = 0.266;
  o.rotulo(POZO.hotel.nombre, t.cartel, -14.296, y + 2.142, 15.655, 1.711, 0.338, '#fff4d2', '#293f5e', 1.814);
  // La frontera con los jardines sigue el borde de la acera rosa.
  m.muro([-14.672, y, 15.078], [-14.672, y, 23.619], 0.419, 0.284, false, 2.45);
  m.muro([-3.017, y, 12.48], [-3.017, y, 21.173], 0.423, 0.286, false, 2.54);
  const x = 2.984,
    z = 4.734;
  pieza(poste, '#3b3538', x, y + 0.417, z, 0.528, 0.79, 0.528);
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6;
    pieza(caja, '#8e6344', x + 0.244 * sin(a), y + 0.397, z + 0.244 * cos(a), 0.101, 0.575, 0.05, 0, a);
  }
}
