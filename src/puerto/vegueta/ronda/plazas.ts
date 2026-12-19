import * as T from 'three';
import { ANCHO, col, fila, type Plaza } from '../../../sistemas/ParejasSantaAna';
import { tallerDePiezas } from '../../piezas';
import { MOLDES, moldeCan } from '../canes';
const { PI, cos, sin } = Math;

/** La fachada se ve a modo de telón sobre el patio recortado. Los
 * aleros y postes quedan siempre fuera de las siete filas de paso. */
function fachadas(grupo: T.Group, n: number) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const tubo = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const arco = new T.TorusGeometry(0.426, 0.072, 5, 16, PI);
  const piedra = ['#8a7892', '#bc866e', '#8986a3', '#84798d'][n],
    marco = '#55455c',
    tinta = '#1e233f',
    luz = '#ffd284';
  const ancho = [5.86, 5.08, 3.98, 6.832][n];
  const techo = n === 2 ? 1.26 : 1.951;
  const fondo = -1.24;
  p(piedra, 4, 0.087, fondo, ancho, 0.36, 0.83);
  p(marco, 4, techo, fondo, ancho + 0.213, 0.174, 0.924);
  p(piedra, 4, techo + 0.12, fondo, ancho + 0.284, 0.091, 1.03);
  if (n !== 2) p(n === 1 ? '#e1ac88' : '#6d6b87', 4, techo / 2, fondo - 0.24, ancho, techo, 0.48);
  const puerta = (x: number, y: number, d: number) => {
    p(tinta, x, 0.62 + y, fondo + 0.09, 0.923 * d, 1.27 * d, 0.14);
    p(luz, x, 0.884 + y, fondo + 0.176, 0.734 * d, 0.68 * d, 0.064);
    p(marco, x, 0.868 + y, fondo + 0.244, 0.046, 0.734 * d, 0.076);
    for (const s of [-1, 1]) p(piedra, x + 0.426 * d * s, 0.522 + y, fondo + 0.212, 0.134 * d, 1.118 * d, 0.244);
    p(piedra, x, 1.085 + y, fondo + 0.212, d, d, 1, arco);
    p(marco, x, 0.641 + y, fondo + 0.245, 0.772 * d, 0.068, 0.071);
  };
  if (n === 0) {
    // La balconada de la Regental y su reja.
    for (const a of [-1, 0, 1]) puerta(4 + a * 1.615, 0.096, 1.17);
    p('#916551', 4, 1.115, -0.782, 5.39, 0.152, 0.498);
    for (let i = 0; i < 36; i++) p(tinta, 1.398 + i * 0.148, 1.461, -0.57, 0.052, 0.548, 0.052);
    for (const y of [1.315, 1.701]) p('#b28255', 4, y, -0.57, 5.302, 0.083, 0.073);
  } else if (n === 1) {
    // Cantería verde de la portada hacia el Pilar Nuevo.
    puerta(4, 0.138, 1.23);
    for (const s of [-1, 1]) {
      for (const l of [0.672, 0.944]) p('#427b6f', 4 + s * l, 0.856, -0.953, 0.191, 1.397, 0.364, tubo);
      for (const h of [0.393, 1.432]) p('#79b49c', 4 + s * 0.814, h, -0.915, 0.553, 0.168, 0.417);
      p('#507e73', 4 + s * 0.585, 1.71, -0.949, 1.542, 0.232, 0.404, undefined, 0, 0, -0.372 * s);
      puerta(4 + s * 1.754, 0.024, 0.772);
    }
    p('#82ad95', 4, 1.681, -0.784, 0.684, 0.538, 0.282, bola);
  } else if (n === 2) {
    // Templete de la fuente del Espíritu Santo.
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = 4 + 1.314 * a,
          z = fondo + b * 0.381;
        p(piedra, x, 0.667, z, 0.245, 1.224, 0.245, tubo);
        for (const h of [0.262, 1.132]) p('#b7999a', x, h, z, 0.375, 0.182, 0.374);
      }
    for (let i = 0; i < 6; i++)
      p(i % 2 ? piedra : marco, 4, 1.499 + i * 0.135, fondo, 3.152 - i * 0.394, 0.159, 1.168 - 0.102 * i);
    p(luz, 4, 2.273, fondo, 0.345, 0.479, 0.345, bola);
    p('#6895a5', 4, 0.516, fondo, 1.511, 0.135, 0.863, tubo);
    p(piedra, 4, 0.739, fondo, 0.214, 0.589, 0.214, tubo);
  } else {
    for (const a of [-1, 0, 1]) puerta(4 + a * 1.167, 0.135, a ? 1 : 1.21);
    for (const s of [-1, 1]) {
      const x = 4 + 2.606 * s;
      p(piedra, x, 1.413, fondo, 1.395, 2.774, 0.985);
      puerta(x, 0.554, 1.048);
      for (const y of [0.458, 1.015, 2.29, 2.74]) p(marco, x, y, fondo, 1.52, 0.118, 1.107);
      p('#69607e', x, 2.87, fondo, 1.227, 0.849, 1.227, bola);
      p(luz, x, 3.296, fondo, 0.164, 0.263, 0.167, tubo);
    }
    for (const [i, tipo] of MOLDES.entries()) {
      const hierro = moldeCan(tipo);
      for (const s of [-1, 1]) {
        const can = s === 1 ? hierro : hierro.clone();
        const x = 4 + s * 4.947,
          z = 1.179 + 1.223 * i;
        p(piedra, x, 0.202, z, 0.761, 0.489, 0.699);
        p('#b69c91', x, 0.481, z, 0.815, 0.117, 0.747);
        can.rotation.y = s > 0 ? -PI + 0.35 : -0.35;
        can.position.set(x, 0.546, z);
        can.scale.setScalar(0.739);
        grupo.add(can);
      }
    }
  }
  reunir(grupo, false);
  arco.dispose();
  tubo.dispose();
}

export function plazaSonada(n: number, datos: Plaza) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const mesa = new T.Group(),
    rejas = new T.Group(),
    puentes = new T.Group();
  const piedra = ['#666385', '#9d7480', '#58718a', '#7f6f8e'][n];
  const suelo = [
    ['#9686a5', '#aa9ab3'],
    ['#c2938a', '#d7a698'],
    ['#91abac', '#a6babb'],
    ['#998b9c', '#a99eac'],
  ][n];
  const hierro = '#272039',
    laton = '#edb367',
    sillar = '#483e62';
  const maceta = new T.CylinderGeometry(0.5, 0.379, 1, 8);
  const agua: number[] = [];
  const faroles: { x: number; z: number }[] = [];
  p('#242441', 4, -0.675, 3, 9.712, 0.815, 7.764);
  p(sillar, 4, -0.385, 3, 9.624, 0.39, 7.691);
  p('#8e6970', 4, -0.869, 3, 9.762, 0.101, 7.815);
  for (const s of [-1, 1]) {
    const x = 4 + s * 4.665;
    p(sillar, x, 0.011, 3, 0.274, 0.296, 7.502);
    p(piedra, x, 0.183, 3, 0.347, 0.123, 7.561);
    const z = 3 + s * 3.611;
    p(piedra, 4, 0.04, z, 9.286, 0.154, 0.211);
    for (const a of [-1, 1]) {
      const fx = 4 + a * 4.655;
      p('#403959', fx, 0.138, z, 0.659, 0.462, 0.621);
      p(piedra, fx, 0.372, z, 0.486, 0.172, 0.475);
      p(hierro, fx, 0.73, z, 0.118, 0.612, 0.119);
      for (const y of [0.525, 0.997, 1.423]) p('#927559', fx, y, z, 0.382, 0.079, 0.369);
      p('#ffd581', fx, 1.21, z, 0.301, 0.422, 0.298);
      p(hierro, fx, 1.516, z, 0.587, 0.263, 0.592, bola);
      p(laton, fx, 1.677, z, 0.128, 0.177, 0.128, bola);
      faroles.push({ x: fx, z });
    }
  }
  for (const [i, c] of [...datos.losa].entries()) {
    const x = col(i),
      z = fila(i);
    if (c === '~') {
      agua.push(i);
      const vertical = datos.losa[i + ANCHO] === '~' || datos.losa[i - ANCHO] === '~';
      p('#208baf', x, -0.116, z, 1.002, 0.097, 1.002);
      for (const s of [-1, 1])
        p(
          '#797386',
          x + (vertical ? s * 0.456 : 0),
          -0.037,
          z + (vertical ? 0 : s * 0.456),
          vertical ? 0.084 : 1,
          0.128,
          vertical ? 1 : 0.084,
        );
      continue;
    }
    const tono = suelo[(x + z) % 2];
    p('#494662', x, -0.129, z, 0.996, 0.162, 0.996);
    p(tono, x, -0.057, z, 0.967, 0.114, 0.967);
    // Cantos de cantería, losas de esquina y pequeñas reparaciones.
    p('#dfb598', x, 0.004, z + 0.461, 0.945, 0.009, 0.023);
    for (const s of [-1, 1]) p(sillar, x + s * 0.413, 0.005, z - 0.414, 0.065, 0.012, 0.065, undefined, 0, 0.785);
    if (c === '#') {
      p(sillar, x, 0.049, z, 0.973, 0.128, 0.976);
      p('#71607b', x, 0.155, z, 0.852, 0.196, 0.838);
      p('#b79b91', x, 0.263, z, 0.964, 0.102, 0.947);
      p('#324353', x, 0.312, z, 0.795, 0.041, 0.767);
      for (let k = 0; k < 6; k++) {
        const a = i + k * 2.39,
          b = 0.279 * (k % 3 === 0 ? 0.524 : 1);
        const u = x + b * cos(a),
          v = z + b * sin(a);
        p(['#29675d', '#468074', '#379080'][k % 3], u, 0.403, v, 0.337, 0.223, 0.336, bola, 0.116, a);
        if ((i + k) % 3 === 0) p(n % 2 ? '#ffcd79' : '#ff777a', u, 0.536, v, 0.161, 0.132, 0.148, bola);
      }
    }
    if (c === '|') {
      p(hierro, x, 0.009, z, 0.664, 0.043, 1);
      for (const s of [-1, 1]) {
        p(hierro, x, 0.515, z + s * 0.47, 0.103, 1.034, 0.112);
        p(laton, x, 1.037, z + s * 0.47, 0.147, 0.175, 0.149, bola);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const i of [0, 1, 2, 3]) {
      if (n === 3 && i > 0) continue;
      const x = 4 + s * (n === 3 ? 5.938 : 5.455 + 0.268 * cos(i * 3.541 + s)),
        z = -0.193 + 1.928 * i + 0.184 * cos(s * i * 1.61);
      p('#984f53', x, 0.125, z, 0.74, 0.71, 0.74, maceta);
      p('#b47762', x, 0.479, z, 0.854, 0.135, 0.844, maceta);
      p('#675057', x, 0.781, z, 0.142, 0.841, 0.142);
      for (let k = 0; k < 9; k++) {
        const a = k * 2.3999,
          fx = x + 0.333 * cos(a),
          fz = z + 0.311 * sin(a);
        p(k % 2 ? '#276359' : '#2f7864', fx, 1.164 + 0.276 * cos(i + 3 * k), fz, 0.734, 0.851, 0.724, bola, 0, a);
        if (k % 2 === 0) p('#e78232', fx, 1.458, fz, 0.186, 0.21, 0.172, bola);
      }
    }
  }
  reunir(mesa, false);
  maceta.dispose();
  for (const [i, c] of [...datos.losa].entries())
    if (c === '|') {
      const x = col(i),
        z = fila(i);
      for (let k = -2; k <= 2; k++) {
        p(hierro, x, 0.417, z + k * 0.17, 0.08, 0.827, 0.067);
        // Desde arriba se ven los nervios de la parte abatible.
        p('#463255', x, 0.626, z + k * 0.17, 0.711, 0.075, 0.084);
        for (const s of [-1, 1]) p('#bd854e', x + 0.296 * s, 0.679, z + k * 0.17, 0.086, 0.055, 0.084);
        p(laton, x, 0.862, z + k * 0.17, 0.104, 0.179, 0.104, bola);
      }
      for (const y of [0.18, 0.781]) p('#543e5f', x, y, z, 0.099, 0.085, 0.936);
      for (const s of [-1, 1]) p('#221d37', x + s * 0.316, 0.615, z, 0.085, 0.075, 0.891);
      p('#58e4dd', x, 0.873, z, 0.328, 0.319, 0.267, bola);
    }
  reunir(rejas, false);
  for (const i of agua) {
    const x = col(i),
      z = fila(i);
    const vertical = datos.losa[i + ANCHO] === '~' || datos.losa[i - ANCHO] === '~';
    for (let k = -2; k <= 2; k++) {
      const u = 0.198 * k;
      p(
        k % 2 ? '#b06143' : '#c98149',
        x + (vertical ? u : 0),
        -0.053,
        z + (vertical ? 0 : u),
        vertical ? 0.186 : 0.793,
        0.146,
        vertical ? 0.793 : 0.186,
      );
    }
    for (const s of [-1, 1])
      p(
        '#ffcf69',
        x + (vertical ? 0 : s * 0.35),
        0.034,
        z + (vertical ? s * 0.35 : 0),
        vertical ? 0.973 : 0.064,
        0.041,
        vertical ? 0.064 : 0.973,
      );
  }
  reunir(puentes, false);
  fachadas(mesa, n);
  mesa.add(rejas, puentes);
  return { mesa, rejas, puentes, agua, faroles };
}
