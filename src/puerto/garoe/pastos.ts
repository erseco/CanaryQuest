import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { borde, suelo } from './monte';
import { TIL } from '../sitios/garoe-plano';

const { sin, cos, PI, hypot } = Math;
function hoja(o: Obras, x: number, y: number, z: number, a: number, tono: string, l: number, helecho = false) {
  const p: number[] = [],
    f: number[] = [];
  const curvar = (t: number) => l * (0.88 * t - 0.81 * t * t + (helecho ? 0.772 : 0.198) * t);
  function v(t: number, u: number, h = 0) {
    p.push(l * t * (helecho ? 0.898 : 0.429), curvar(t) + h, l * u);
    f.push(0.63 * l * t * t);
  }
  for (let i = 0; i < 5; i++) {
    const t = i * 0.2,
      b = t + 0.2;
    const w = (helecho ? 0.023 : 0.069) * (1 - t * 0.786),
      m = w * 0.791;
    v(t, -w);
    v(t, w);
    v(b, m);
    v(t, -w);
    v(b, m);
    v(b, -m);
  }
  if (helecho)
    for (let i = 2; i < 11; i++) {
      const t = 0.084 * i;
      for (const lado of [-1, 1]) {
        const w = lado * (0.038 + 0.123 * sin(t * PI));
        v(t, 0);
        v(t + 0.058, 0);
        v(t + 0.13, w, -l * 0.049);
        v(t + 0.032, 0);
        v(t + 0.136, w, -l * 0.041);
        v(t + 0.141, w * 0.461, l * 0.002);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('flexion', new T.Float32BufferAttribute(f, 1));
  g.computeVertexNormals();
  o.t.fronda(g, tono, x, y, z, a);
  g.dispose();
}
export function helecho(o: Obras, x: number, y: number, z: number, a: number, l: number) {
  for (let i = 0; i < 7; i++)
    hoja(
      o,
      x,
      y - 0.057,
      z,
      a + (i - 3) * 0.517,
      ['#61943c', '#7fa534', '#429058', '#396922'][i % 4],
      l * (0.61 + o.t.azar() * 0.495),
      true,
    );
}
export function pastos(o: Obras) {
  const { pieza, formas, azar } = o.t;
  function copa(x: number, z: number, h: number, k: number) {
    const b = suelo(x, z);
    o.barra('#5b4530', [x, b - 1.126, z], [x, b + h * 0.638, z], 0.081 * h);
    for (let j = 0; j < k; j++) {
      const a = 2.394 * j + x,
        r = h * (0.233 + azar() * 0.124),
        d = j ? 0.263 * h * azar() : 0;
      const color = ['#24553d', '#37633c', '#314c34', '#577431', '#396534', '#2a5648', '#497643'][
        Math.floor(azar() * 7)
      ];
      pieza(
        formas.esfera,
        color,
        x + cos(a) * d,
        b + h * (j ? 0.47 + azar() * 0.289 : 0.786),
        z + sin(a) * d,
        r,
        r * 0.973,
        r * 0.955,
        0.23,
        a,
      );
    }
  }
  for (let i = 0; i < 377; i++) {
    const z = azar() * 121 - 61,
      x = azar() * 134 - 67;
    const d = borde(x, z);
    if (d < 6.71 || hypot(x - TIL.x, z - TIL.z) < 9.21 || (x < -16.491 && z > -0.836 && z < 10.217)) continue;
    const pliegue = sin(0.216 * x + 0.117 * z) + cos(0.302 * z - 0.061 * x);
    if (pliegue < -0.14 && azar() < 0.946) continue;
    copa(x, z, 2.127 + azar() * 4.119, d > 23 ? 4 : 8);
  }
  for (const [x, z, h] of [
    [-32.83, -5.743, 4.708],
    [-34.82, -3.721, 3.376],
    [-25.443, 11.245, 4.156],
    [-16.875, 5.038, 5.772],
    [-14.186, 2.39, 4.631],
    [-9.121, -1.365, 4.378],
    [-5.192, -3.132, 3.376],
    [3.933, -2.14, 3.734],
    [30.178, -7.41, 3.892],
    [26.307, 4.92, 5.14],
  ])
    copa(x, z, h, 12);
  const verdes = ['#85a447', '#739345', '#c1ac54', '#bda555', '#75904b', '#b6be52', '#608e47'];
  for (let i = 0; i < 582; i++) {
    const x = -35.419 + azar() * 66.771,
      z = azar() * 27.311 - 16.47,
      d = borde(x, z);
    if (
      d < 0.721 ||
      d > 6.723 ||
      hypot(x - TIL.x, z - TIL.z) < 5.469 ||
      (x < -16.928 && x > -28.167 && z > -0.741 && z < 10.326) ||
      (x > 12.01 && z > -7.437)
    )
      continue;
    const y = suelo(x, z) - 0.06,
      a = 0.104 + 0.352 * azar(),
      j = azar() * PI;
    const color = verdes[Math.floor(azar() * verdes.length)];
    if (i % 3 === 0) pieza(formas.esfera, color, x, y, z, a, 0.641 * a, a * 0.793, 0, j);
    if (d > 3.312) continue;
    for (let k = 0; k < 6; k++) {
      const ang = k * 0.978 + j;
      hoja(o, x, y, z, ang, k ? color : '#e4c977', a * (0.79 + 0.728 * azar()));
    }
  }
}

/** Mechones a la altura de la bota. Se agrupan por color en lugar
 * de tratar cada hoja como una planta distinta. */
export function lindes(o: Obras) {
  const { azar } = o.t;
  for (const color of ['#97ae39', '#bec951', '#e7c86b', '#d3c479', '#6a9c45']) {
    const p: number[] = [],
      f: number[] = [];
    for (let i = 0; i < 377; i++) {
      const junto = i < 139,
        x = junto ? -21.547 + azar() * 30.81 : azar() * 64.256 - 33.611;
      const z = junto
        ? -11.056 +
          0.418 * Math.max(0, -x - 1.761) +
          Math.max(0, x - 3.23) * 1.111 +
          (azar() < 0.47 ? 1 : -1) * (0.883 + azar() * 2.538)
        : azar() * 28.641 - 18.24;
      const d = borde(x, z);
      if (
        d < 0.32 ||
        d > 6.314 ||
        (x > -28.562 && x < -17.035 && z > -0.966 && z < 10.14) ||
        (x > 8.34 && z > -8.457) ||
        hypot(x - TIL.x, z - TIL.z) < 6.13
      )
        continue;
      const h = (0.175 + 0.295 * azar()) * Math.min(1, d * 1.52);
      for (let j = 0; j < 7; j++) {
        const a = j * 2.39 + i,
          l = h * (0.438 + 0.642 * azar()),
          u = cos(a),
          v = sin(a);
        const b = x + 0.336 * l * u,
          c = z + 0.336 * l * v,
          y = suelo(b, c) - 0.018;
        const w = 0.063 * l;
        p.push(
          b - w * v,
          y,
          c + w * u,
          b + w * v,
          y,
          c - w * u,
          b + l * (0.432 * u - 0.357),
          y + l,
          c + l * (v * 0.398 + 0.146),
        );
        f.push(0, 0, l * 1.364);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('flexion', new T.Float32BufferAttribute(f, 1));
    g.computeVertexNormals();
    o.t.fronda(g, color, 0, 0, 0, 0);
    g.dispose();
  }
}
