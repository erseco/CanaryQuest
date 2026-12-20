import * as T from 'three';
import { AZUL, PASEO_AZUL } from '../../data/dialogos';
import { ANCHO, CODO, ORILLA, PATINES, TARIMAS, TRAMOS } from '../sitios/azul-plano';
import type { Obras } from '../sitios/pinar-taller';
import { LAVA, MOJADA, OCRE, type Colada } from './risco';

const { ceil, abs, sin, cos, PI } = Math;
const { lerp } = T.MathUtils;

export function escaleras(o: Obras, l: Colada) {
  const {
    cal,
    barra,
    t: { azar },
  } = o;
  const madera = '#815039',
    herraje = '#594343';
  function baranda(a: number[], b: number[]) {
    const n = ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.872);
    for (let i = 0; i <= n; i++) {
      const x = lerp(a[0], b[0], i / n),
        y = lerp(a[1], b[1], i / n),
        z = lerp(a[2], b[2], i / n);
      barra(madera, [x, y - 0.05, z], [x, y + 1.086, z], 0.105);
      cal(x, y + 0.103, z, 0.125, 0.211, 0.125, herraje);
    }
    for (const h of [0.546, 1.016])
      barra(h < 1 ? '#80573c' : '#bf8955', [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], h < 1 ? 0.069 : 0.113);
  }
  for (const [i, s] of TRAMOS.entries()) {
    const [x0, z0, x1, z1] = s.r;
    const este = s.eje === 'x';
    const y = s.y!,
      h = s.y2! - y,
      n = ceil(abs(h) / 0.177);
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2;
    const largo = (este ? x1 - x0 : z1 - z0) / n,
      ancho = ANCHO * 2 + 0.43;
    const valor = (f: number, borde = 0) => [este ? lerp(x0, x1, f) : x + borde, y + f * h, este ? z + borde : lerp(z0, z1, f)];
    for (let j = 0; j < n; j++) {
      const [a, b, c] = valor((j + 0.5) / n);
      const fondo = este ? ancho : largo + 0.013,
        w = este ? largo + 0.013 : ancho;
      const color = ['#bd9b7a', '#b28e6f', '#bc9978', '#c5a688'][(j + i) % 4];
      cal(a, b - 0.169, c, w, 0.329, fondo, color);
      // El muro de carga llega hasta la colada, también en los voladizos.
      const bajo = i < 2 ? 5.8 : -1.6;
      cal(a, (b + bajo) / 2 - 0.18, c, w - 0.011, b - bajo, fondo - 0.011, '#635054');
      for (const borde of [-1, 1]) {
        const [u, v, w0] = valor((j + 0.5) / n, borde * (ANCHO + 0.279));
        const lateral = j === 0 || j === n - 1 ? largo - 0.176 : largo + 0.009;
        cal(u, v - 0.12, w0, este ? lateral : 0.19, 0.469, este ? 0.19 : lateral, j % 3 ? '#685652' : '#725d54');
        if (j % 2 === 0) l.bloque(u, w0, v - 0.95, v - 0.207, 0.42, 0.394, LAVA);
      }
    }
    for (const lado of [-1, 1]) {
      const paso = 0.139 / (largo * n);
      baranda(valor(paso, lado * (ANCHO + 0.273)), valor(1 - paso, lado * (ANCHO + 0.273)));
    }
  }
  const radio = ANCHO + 0.364;
  for (const [i, [x, y, z]] of CODO.entries()) {
    if (!i || i === CODO.length - 1) continue;
    const [a, b, c, d] = PATINES[i].r;
    cal(x, (y - 1.6) / 2 - 0.089, z, c - a + 0.412, y + 1.42, d - b + 0.412, '#69585a');
    cal(x, y - 0.092, z, 2 * ANCHO + 0.421, 0.183, 2 * ANCHO + 0.421, '#caa485');
    const dx = Math.sign(2 * x - CODO[i - 1][0] - CODO[i + 1][0]),
      dz = Math.sign(2 * z - CODO[i - 1][2] - CODO[i + 1][2]);
    const u = x + dx * (radio - 0.091),
      v = z + dz * (radio - 0.091);
    baranda([u, y, z - dz * (ANCHO - 0.155)], [u, y, v]);
    baranda([x - dx * (ANCHO - 0.155), y, v], [u, y, v]);
    if (i === 1) {
      o.tocar(AZUL.vuelta.nombre, '#713e2e', 1.494, y + 1.173, 24, 0.185, 1.72, 0.192);
      o.tocar(AZUL.vuelta.nombre, '#b67e47', 1.494, y + 1.773, 24, 0.154, 0.453, 1.376);
      for (const blanco of [0, 1])
        o.bloque(blanco ? '#fff5dc' : '#f6c333', 1.584, y + 1.698 + blanco * 0.173, 24, 0.04, 0.098, 1.037);
    }
    if (i === 4) {
      o.tocar(AZUL.roque.nombre, '#754a36', 12.23, y + 0.868, 8.514, 1.893, 0.893, 0.186);
      for (let j = 0; j < 7; j++) {
        const h = 0.271 + 0.28 * Math.sin(j * 0.52);
        o.cal(11.48 + 0.241 * j, y + 0.52 + h / 2, 8.62, 0.195, h, 0.054, j % 2 ? '#dcba83' : '#f8d7a2');
      }
    }
  }
  o.rotulo(AZUL.vuelta.nombre, PASEO_AZUL.letrero, 19.73, CODO[0][1] + 1.272, 21.235, 2.38, 0.447, '#f8eabf', '#733f2a');
  for (const x of [18.83, 20.63]) cal(x, CODO[0][1] + 0.627, 21.145, 0.121, 1.637, 0.113, madera);
  // Tablones separados y testas más oscuras en las tarimas.
  for (const {
    r: [x0, z0, x1, z1],
  } of TARIMAS) {
    const x = (x0 + x1) * 0.5,
      z = (z0 + z1) * 0.5;
    const ancho = x1 - x0 + 0.806,
      fondo = z1 - z0 + 0.813,
      n = ceil(ancho / 0.237);
    o.tocar(AZUL.tablas.nombre, '#633f31', x, ORILLA - 0.18, z, ancho, 0.2, fondo);
    for (let i = 0; i < n; i++) {
      const a = x - ancho * 0.5 + (ancho * (i + 0.5)) / n;
      o.bloque(
        ['#ab764d', '#b87d4b', '#c78e5b', '#cc955a', '#ce9050'][i % 5],
        a,
        ORILLA - 0.051,
        z,
        ancho / n - 0.014,
        0.097,
        fondo,
      );
      for (const u of [-1, 1]) o.bloque('#69443a', a, ORILLA - 0.006, z + (fondo * 0.5 - 0.093) * u, 0.027, 0.014, 0.028);
    }
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        cal(x + (ancho * 0.5 - 0.193) * a, -0.62, z + (fondo * 0.5 - 0.237) * b, 0.222, 1.549, 0.209, madera);
    for (let j = 0; j < 17; j++) {
      const u = x + ancho * (azar() - 0.5),
        v = z + fondo * (azar() - 0.5);
      l.bloque(u, v, -2.36, -0.104 - 0.21 * azar(), 0.633 + azar(), 0.562 + azar(), MOJADA);
    }
  }
  for (const [x, z, u, v] of [
    [3.14, -1.851, 6.99, -1.851],
    [3.14, -1.851, 3.14, 1.74],
    [6.99, -1.851, 6.99, 1.741],
    [6.99, 1.741, 9.58, 1.741],
    [9.58, 1.741, 9.58, 6.208],
    [9.58, 6.208, 3.18, 6.208],
  ]) {
    baranda([x, ORILLA, z], [u, ORILLA, v]);
    cal((x + u) / 2, ORILLA + 1.109, (z + v) / 2, abs(x - u) + 0.141, 0.089, abs(z - v) + 0.141, '#be8850');
  }
  // Travesía de roca alisada hasta el umbral de la cueva.
  for (const [a, b, c, d] of [
    [-13.284, 2.117, 3.11, 5.935],
    [-14, -3.734, -10.984, 4.935],
    [-21.546, 2.927, -12.734, 5.935],
  ]) {
    const x = (a + c) * 0.5,
      z = (b + d) * 0.5;
    const nivel = ORILLA - azar() * 0.015;
    o.cal(x, nivel - 1.114, z, c - a, 2.227, d - b, '#837272');
    for (let j = 0; j < (c - a) * (d - b) * 1.3; j++) {
      const u = a + 0.24 + (c - a - 0.48) * azar(),
        v = b + 0.25 + (d - b - 0.5) * azar();
      l.bloque(
        u,
        v,
        nivel - 0.081,
        nivel + 0.013 + azar() * 0.018,
        0.083 + 0.26 * azar(),
        0.11 + 0.178 * azar(),
        j % 6 ? LAVA : OCRE,
      );
    }
  }
  // La losa entre los dos charcos se confunde con los bordes naturales.
  // Los cantos siguen fuera del paso y de la boca de la escala.
  for (let i = 0; i < 67; i++) {
    const x = -21.543 + i * 0.369;
    if ((x > -6.727 && x < -2.476) || (x > -14.548 && x < -10.38)) continue;
    const z = (x < -13 ? 2.36 : 1.591) - 0.423 * azar();
    const r = 0.388 + 0.29 * azar();
    l.bloque(x, z, -1.91, 0.198 + azar() * 0.421, r, r * 0.79, MOJADA);
    if (i % 2) l.bloque(x, z - 0.552, -1.96, -0.528 + 0.52 * azar(), 0.563, 0.534, LAVA);
  }
  for (let j = 0; j < 20; j++) {
    const z = -3.91 + 0.311 * j;
    l.bloque(-10.51 + 0.294 * azar(), z, -2.16, 0.183 + azar() * 0.407, 0.611, 0.607, MOJADA);
    l.bloque(-14.55 - 0.387 * azar(), z, -2.16, 0.231 + azar() * 0.334, 0.627, 0.683, LAVA);
  }
  l.fundir();
}

export function varas(o: Obras) {
  const n = AZUL.varas.nombre;
  o.tocar(n, '#624034', -12.48, 0.438, -3.721, 2.35, 0.221, 1.077);
  const a = -11.984,
    y = 0.55,
    z = -3.535;
  const { poste } = o.t.formas;
  // El cesto a medio hacer, con la urdimbre visible entre las pasadas.
  for (let i = 0; i < 14; i++) {
    const u = (i * PI) / 7;
    o.barra('#a36336', [a + 0.28 * cos(u), y, z + 0.28 * sin(u)], [a + 0.363 * cos(u), y + 0.581, z + 0.363 * sin(u)], 0.037);
  }
  for (let i = 0; i < 6; i++)
    o.tocar(n, i % 2 ? '#efa859' : '#c68b4c', a, y + 0.034 + i * 0.058, z, 0.607 + i * 0.017, 0.054, 0.607 + i * 0.017, poste);
  for (let i = 0; i < 17; i++) {
    const u = i * 2.39,
      b = 0.093 * (0.62 + 0.38 * cos(i * 0.414));
    const x = -12.913 + 0.124 * sin(u),
      z0 = -3.531 + b * cos(u);
    o.tocar(
      n,
      i % 3 ? '#ca894d' : '#f6c46c',
      x,
      1.37 + 0.11 * sin(i),
      z0,
      0.034,
      1.754 + 0.26 * cos(i),
      0.034,
      poste,
    ).rotation.z = 0.101 + 0.121 * sin(u);
  }
  for (const h of [0.765, 1.473]) o.tocar(n, '#4e8d91', -12.917, h, -3.528, h > 1 ? 0.348 : 0.516, 0.074, 0.266, poste);
  const asa = new T.TorusGeometry(0.343, 0.029, 5, 21, PI);
  o.tocar(n, '#b67638', a, y + 0.285, z, 1, 1, 1, asa);
  asa.dispose();
}
