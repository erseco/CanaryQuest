import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tallerDePiezas } from '../piezas';
import { grupo } from '../pena/madera';
const { cos, sin, PI } = Math;
const grafito = '#112033',
  tinta = '#061932',
  sol = '#ffb116',
  miel = '#ff7704',
  limon = '#ffe748',
  luna = '#fcffe8',
  lago = '#14d2c7',
  tubo = '#3687a5';
/** Rizo. Eje longitudinal +X. Una horquilla sostiene el ojo y deja
 * dos espacios laterales para las toberas contrarrotatorias. */
export function fabricarRizo(base: T.Group) {
  const soporte = grupo(base),
    casco = grupo(soporte),
    ojo = grupo(casco, 0.191, 0.026);
  const { pieza: p, reunir } = tallerDePiezas();
  const a = PI / 2;
  const caja = new RoundedBoxGeometry(1, 1, 1, 1, 0.185),
    ducha = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    aro = new T.TorusGeometry(0.426, 0.073, 5, 18),
    tornillo = new T.SphereGeometry(0.5, 7, 5),
    bola = new T.SphereGeometry(0.5, 14, 9);
  // Chasis de flotación, brazos y las dos patillas de aterrizaje.
  p(miel, -0.091, -0.025, 0, 0.756, 0.671, 0.656, bola);
  p(sol, -0.096, 0.049, 0, 0.737, 0.613, 0.676, bola);
  p(limon, -0.157, 0.266, 0, 0.417, 0.108, 0.438, caja);
  p(grafito, -0.144, 0.311, 0, 0.201, 0.058, 0.191, ducha);
  p(tubo, -0.156, 0.406, 0, 0.042, 0.183, 0.042, ducha, 0, 0, 0.146);
  p('#fe5237', -0.174, 0.508, 0, 0.142, 0.133, 0.137, tornillo);
  p(luna, -0.155, 0.536, 0.034, 0.057, 0.046, 0.054, tornillo);
  for (const l of [-1, 1]) {
    const z = l * 0.231;
    p(grafito, -0.052, -0.293, z, 0.067, 0.2, 0.05, caja, 0, 0, -0.268);
    p(grafito, -0.252, -0.293, z, 0.053, 0.162, 0.061, caja, 0, 0, 0.258);
    p(tubo, -0.103, -0.383, z, 0.566, 0.069, 0.083, caja);
    p(luna, 0.166, -0.361, z, 0.13, 0.064, 0.082, caja, 0, 0, 0.427);
    p(miel, -0.348, 0.12, l * 0.331, 0.277, 0.106, 0.284, caja);
    p(grafito, -0.326, -0.046, l * 0.369, 0.257, 0.293, 0.386, caja);
    const h = l * 0.484;
    p(tubo, -0.337, -0.016, h, 0.258, 0.36, 0.33, caja);
    for (const [i, c] of [grafito, sol, luna].entries())
      p(c, -0.492 + i * 0.129, 0.007, h, 0.376, 0.376, 0.376, aro, 0, a);
    p(grafito, -0.34, 0.002, h, 0.091, 0.092, 0.091, ducha, 0, 0, a);
    for (let i = 0; i < 3; i++)
      p(tinta, -0.422 + 0.081 * i, -0.028, l * 0.652, 0.037, 0.199, 0.031, caja, 0, 0, -0.27);
    p(lago, -0.503, 0.032, h, 0.146, 0.039, 0.037, ducha, 0, 0, a);
    p(luna, -0.089, 0.168, l * 0.285, 0.119, 0.039, 0.123, ducha, a, 0, 0);
    p(grafito, -0.089, 0.168, l * 0.312, 0.071, 0.021, 0.073, ducha, a, 0, 0);
  }
  p(limon, -0.461, 0.01, 0, 0.211, 0.545, 0.441, bola);
  p(grafito, -0.319, 0.038, 0, 0.052, 0.662, 0.646, ducha, 0, 0, a);
  reunir(casco, false);
  const aspas = [-1, 1].map(l => {
    const rotor = grupo(casco, -0.491, 0.006, l * 0.484);
    for (let k = 0; k < 3; k++) {
      const phi = (k * 2 * PI) / 3;
      p(lago, 0, 0.095 * cos(phi), 0.095 * sin(phi), 0.032, 0.137, 0.061, caja, phi, 0.281 * l, 0);
    }
    p(luna, -0.013, 0, 0, 0.066, 0.079, 0.081, tornillo);
    reunir(rotor, false);
    return rotor;
  });
  p(limon, 0.051, 0, 0, 0.316, 0.746, 0.748, bola);
  for (const [i, c] of [grafito, luna, grafito, tubo].entries()) {
    const d = 0.685 - i * 0.049;
    p(c, 0.094 + 0.049 * i, 0, 0, d, 0.082, d, ducha, 0, 0, a);
  }
  p('#004169', 0.231, 0, 0, 0.292, 0.505, 0.505, bola);
  p('#08adcc', 0.287, 0.008, 0, 0.225, 0.445, 0.443, bola);
  p(tinta, 0.339, 0.008, 0, 0.192, 0.345, 0.344, bola);
  p(luna, 0.423, 0.082, 0.054, 0.072, 0.118, 0.123, tornillo);
  p('#79faf4', 0.421, -0.035, -0.083, 0.048, 0.057, 0.058, tornillo);
  p(lago, 0.325, -0.139, 0.084, 0.057, 0.055, 0.139, tornillo, -0.602);
  for (let i = 0; i < 8; i++) {
    const phi = ((i + 0.5) * PI) / 4;
    p(luna, 0.219, 0.281 * cos(phi), 0.281 * sin(phi), 0.042, 0.039, 0.038, tornillo);
  }
  reunir(ojo, false);
  caja.dispose();
  ducha.dispose();
  aro.dispose();
  bola.dispose();
  tornillo.dispose();
  function mover(t: number, direccion: number, foco = false, vel = 0) {
    const lado = cos(direccion),
      mirada = Math.atan2(sin(direccion), Math.abs(lado));
    casco.rotation.order = 'ZYX';
    casco.rotation.y = -PI / 2 + Math.asin(0.814 * lado);
    casco.rotation.z = 0.316 * mirada * lado + (foco ? 0 : 0.052 * cos(2.35 * t));
    ojo.rotation.z = (foco ? 0.473 : 0.387) * mirada;
    ojo.rotation.y = -0.088;
    aspas[0].rotation.x = 1.5 * t + vel;
    aspas[1].rotation.x = -aspas[0].rotation.x;
  }
  return { soporte, mover };
}
