import * as T from 'three';
import type { Taller } from '../maqueta';
import { CASA, cotaGuinea } from './guinea-plano';

const { sin, cos, hypot, PI, floor, atan } = Math;
const basaltos = ['#493e46', '#60545a', '#796560', '#4b434b', '#645557'];

/** El mortero queda detrás del perfil irregular de las piedras. */
export function murete(t: Taller, x: number, z: number, a: number, b: number, h = 0.828) {
  const d = hypot(x - a, z - b), n = Math.ceil(d / 0.593);
  const angulo = -Math.atan2(b - z, a - x);
  const { caja, esfera } = t.formas;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, px = x + (a - x) * u, pz = z + (b - z) * u;
    const y = cotaGuinea(px, pz), alto = h + t.azar() * 0.156;
    t.pieza(caja, basaltos[0], px, y + alto * 0.373, pz, d / n + 0.016, alto, 0.312, 0, angulo);
    for (let j = 0; j < 3; j++) {
      const paso = j % 2 ? d * 0.214 / n : 0;
      t.pieza(esfera, basaltos[floor(t.azar() * 5)], px + cos(angulo) * paso, y + alto * (0.157 + j * 0.334),
        pz - sin(angulo) * paso, d * 0.777 / n, alto * 0.254, 0.318 + t.azar() * 0.072, 0.29, angulo, t.azar() * 0.29);
    }
  }
}

export function tunera(t: Taller, x: number, z: number, s: number) {
  const y = cotaGuinea(x, z), { esfera } = t.formas;
  const a = 0.133 + t.azar() * 0.837;
  t.pieza(esfera, '#6d7f44', x, y + 0.33 * s, z, 0.269 * s, 0.551 * s, 0.103 * s, 0, a);
  for (const lado of [-1, 1]) {
    const px = x + lado * 0.23 * s * cos(a), pz = z - lado * 0.23 * s * sin(a);
    t.pieza(esfera, '#689054', px, y + 0.83 * s, pz, 0.223 * s, 0.432 * s, 0.094 * s, 0, a, -lado * 0.591);
    for (let j = 0; j < 2; j++) {
      const v = px + lado * (0.01 + j * 0.315) * s, w = pz - s * sin(a) * lado * 0.2;
      const alto = y + s * (1.348 - j * 0.226);
      t.pieza(esfera, j ? '#84a657' : '#9bac5f', v, alto, w, 0.18 * s, 0.323 * s, 0.078 * s, a * 0.53, a, -lado * j * 0.831);
      t.pieza(esfera, j ? '#e45647' : '#faa634', v + 0.198 * s * lado * j, alto + (0.299 - 0.091 * j) * s,
        w + 0.132 * s * a, 0.078 * s, 0.119 * s, 0.076 * s, 0.167, a, -lado * j * 0.791);
    }
  }
}

function hastial(w: number, h: number, d: number) {
  const v: number[] = [];
  for (const l of [-1, 1]) {
    v.push(-l * w / 2, 0, l * d / 2, l * w / 2, 0, l * d / 2, 0, h, l * d / 2);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Planta corta, hastial macizo y un solo hueco en la fachada. En las
 * casas de colmo los haces de paja quedan bajo un rollo de cumbrera. */
function pajero(t: Taller, x: number, z: number, w: number, d: number, h: number, a: number,
  colmo = false, encalada = false) {
  const { pieza, superficie, materiales: { basalto }, formas: { caja, poste, esfera } } = t;
  const y = cotaGuinea(x, z), f = d / 2;
  const local = (u: number, v: number): [number, number] => [x + cos(a) * u + sin(a) * v, z + cos(a) * v - sin(a) * u];
  function bloque(color: string, u: number, b: number, v: number, ancho: number, alto: number, fondo: number,
    giro = 0, forma = caja) {
    const [px, pz] = local(u, v);
    pieza(forma, color, px, y + b, pz, ancho, alto, fondo, 0, a, giro);
  }
  const espesor = 0.578;
  const pared = superficie(caja, basalto, x, y + (h - espesor) / 2, z, w, h + espesor, d, 2.71);
  pared.rotation.y = a;
  const cima = w * (colmo ? 0.367 : 0.211);
  const triangulo = hastial(w, cima, d);
  superficie(triangulo, basalto, x, y + h, z, 1, 1, 1, 2.71).rotation.y = a;
  triangulo.dispose();
  const longitud = hypot(w / 2, cima), beta = atan(cima * 2 / w);
  for (const l of [-1, 1]) {
    const giro = -l * beta;
    bloque(colmo ? '#9a6636' : '#524d55', l * w / 4, h + cima / 2 + 0.069, 0,
      longitud + 0.427, 0.169, d + 0.43, giro);
    const n = Math.round(d / (colmo ? 0.138 : 0.489));
    for (let i = 0; i < n; i++) {
      const v = ((i + 0.5) / n - 0.5) * (d + 0.391);
      const color = colmo ? ['#d29d4e', '#eaba69', '#bd8b46'][i % 3] : i % 2 ? '#6d6160' : '#746967';
      bloque(color, l * w / 4, h + cima / 2 + 0.229 + t.azar() * 0.023, v,
        longitud + 0.443 + t.azar() * 0.091, colmo ? 0.233 : 0.114, (d + 0.47) / n, giro);
    }
    if (colmo) for (let i = 0; i < 4; i++) {
      const u = (i + 0.45) / 4;
      const [px, pz] = local(l * u * w / 2, 0);
      pieza(poste, '#84572e', px, y + h + cima * (1 - u) + 0.43, pz, 0.066, d + 0.67, 0.064, PI / 2, a);
    }
    for (let i = 0; i < 6; i++)
      bloque(basaltos[(i + 2) % 5], l * (w / 2 - 0.132), (i + 0.5) * h / 6, f - 0.146,
        0.299 + t.azar() * 0.201, h / 6, 0.418);
  }
  const r = colmo ? 0.413 : 0.235;
  pieza(poste, colmo ? '#b77c39' : '#524447', x, y + h + cima + 0.251, z, r, d + 0.53, r, PI / 2, a);
  if (encalada) {
    bloque('#ecdcba', 0, h * 0.43, f + 0.008, w * 0.814, h * 0.891, 0.018);
    for (let i = 0; i < 14; i++)
      bloque('#f2e7cb', (t.azar() - 0.5) * w * 0.727, h * (0.231 + t.azar() * 0.647), f + 0.016,
        w * 0.125, 0.342, 0.036, 0, esfera);
  }
  bloque('#382931', 0, 0.933, f + 0.046, 1.261, 1.947, 0.106);
  bloque('#713f2c', 0, 1.936, f + 0.118, 1.52, 0.217, 0.226);
  for (let i = -2; i <= 2; i++) bloque(i % 2 ? '#915739' : '#80432d', i * 0.193, 0.903, f + 0.099, 0.179, 1.805, 0.074);
  for (const h of [0.23, 1.578]) bloque('#492f29', -0.317, h, f + 0.158, 0.499, 0.098, 0.041);
  bloque('#fac76c', 0.305, 0.878, f + 0.172, 0.072, 0.073, 0.067, 0, esfera);
  return pared;
}

export function casasDeGuinea(t: Taller) {
  const { x, z, ancho, alto, fondo } = CASA;
  const puerta = pajero(t, x, z, ancho, fondo, alto, 0, true, true);
  for (const [i, [x, z, w, d, h, a]] of [
    [-21.14, -5.38, 4.135, 3.78, 2.23, -0.173], [-25.158, -4.718, 2.715, 3.386, 1.914, 0.034],
    [-13.754, -6.224, 2.382, 2.76, 1.915, 0.036], [-32.791, 2.36, 3.45, 4.339, 2.118, 0.19],
    [-42.653, 4.11, 3.914, 3.29, 2.084, 1.287], [-42.22, 8.937, 3.451, 4.53, 2.096, 1.385],
    [-35.959, 11.74, 3.95, 4.371, 2.239, 0.144], [-40.291, 14.695, 2.733, 2.728, 2.018, 0.985],
    [-19.94, -10.298, 4.165, 3.591, 2.116, 0.577], [-37.742, -8.063, 3.745, 4.273, 1.989, -0.387],
    [-47.336, 11.763, 3.628, 4.513, 2.242, 0.748], [-46.862, 0.502, 3.769, 3.328, 2.138, -0.829],
  ].entries()) pajero(t, x, z, w, d, h, a, i === 4 || i === 9, i % 3 === 0);
  return puerta;
}
