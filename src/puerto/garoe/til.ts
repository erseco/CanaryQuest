import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TIL } from '../sitios/garoe-plano';
import { GAROE } from '../../data/dialogos';
import { madera } from '../ramaje';
import { suelo } from './monte';

const { sin, cos, PI } = Math;
const gama = ['#174838', '#216039', '#337540', '#518943', '#74a33e', '#97b94c', '#bdd34b'];
type Rama = [number, number, number, number];
/** Hojas opuestas en pequeños grupos. El nervio queda más alto que el
 * borde. Solo se flexionan las puntas y los ramillos exteriores. */
export function penacho(o: Obras, x: number, y: number, z: number, r: number, n: number, tinte: number) {
  const { azar } = o.t;
  const pos: number[] = [],
    peso: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = 2.399 * i + z,
      d = 0.784 * r * azar(),
      u = cos(a),
      v = sin(a),
      h = 0.328 * r * azar(),
      l = r * (0.547 + azar() * 0.363),
      k = l * (0.27 + 0.135 * azar()),
      pend = (azar() - 0.374) * l;
    function vtx(t: number, w: number) {
      const b = d * 0.516 + l * t;
      pos.push(u * b - w * v * k, h + t * pend + 0.085 * l * sin(PI * t) - Math.abs(w) * k * 0.42, v * b + w * u * k);
      peso.push(0.937 * r * (0.31 + t * t));
    }
    for (const lado of [-1, 1]) {
      vtx(0, 0);
      vtx(0.481, lado);
      vtx(0.454, 0);
      vtx(0.454, 0);
      vtx(0.481, lado);
      vtx(1, 0);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('flexion', new T.Float32BufferAttribute(peso, 1));
  g.computeVertexNormals();
  o.t.fronda(g, gama[Math.min(6, tinte)], x, y, z, 0);
  g.dispose();
}
export function til(o: Obras) {
  const { pieza, formas, azar } = o.t;
  const { rama, cerrar } = madera('#956136', '#261c1c');
  const { x, z } = TIL,
    y = suelo(x, z);
  // Contrafuertes cortos, del mismo color oscuro que la zona mojada del fuste.
  for (let i = 0; i < 8; i++) {
    const a = i * 2.39,
      b = 0.952 + 0.712 * azar(),
      u = cos(a) * b,
      v = sin(a) * b;
    rama(
      [
        [x + 0.068, y + 0.586, z, 0.192],
        [x + 0.352 * u, y + 0.157, z + 0.241 * v, 0.172],
        [x + 0.591 * u, y + 0.071, z + 0.562 * v, 0.123],
        [x + u, y - 0.139, z + v, 0.041],
      ],
      8,
      0.33,
      0.768,
    );
  }
  rama(
    [
      [x, y - 0.286, z, 0.635],
      [x + 0.056, y + 0.282, z - 0.021, 0.495],
      [12.663, 3.588, 8.243, 0.411],
      [12.851, 4.157, 8.106, 0.379],
      [13.016, 4.557, 8.054, 0.398],
      [13.208, 4.993, 8.151, 0.316],
      [13.054, 5.459, 8.192, 0.264],
      [13.14, 6.211, 8.388, 0.216],
      [12.973, 6.875, 8.255, 0.147],
      [13.117, 7.925, 8.613, 0.091],
      [12.969, 9.793, 8.418, 0.025],
    ],
    22,
    0.73,
  );
  rama(
    [
      [12.722, 3.994, 8.148, 0.244],
      [13.294, 4.424, 8.114, 0.242],
      [13.779, 4.881, 7.932, 0.197],
      [14.487, 5.035, 7.698, 0.162],
      [15.124, 5.397, 7.562, 0.125],
      [16.096, 5.624, 7.169, 0.078],
      [16.818, 6.284, 7.138, 0.033],
    ],
    13,
    0.364,
  );
  rama(
    [
      [12.917, 4.253, 8.139, 0.264],
      [12.826, 4.648, 8.083, 0.253],
      [12.273, 5.068, 7.781, 0.196],
      [11.663, 5.217, 7.719, 0.152],
      [11.292, 5.717, 7.639, 0.113],
      [10.824, 6.167, 7.91, 0.083],
      [10.493, 6.96, 7.768, 0.052],
    ],
    14,
    0.551,
  );
  rama(
    [
      [11.733, 5.193, 7.755, 0.119],
      [11.451, 5.737, 7.616, 0.093],
      [11.613, 6.081, 7.253, 0.077],
      [11.534, 6.629, 7.076, 0.048],
      [11.671, 7.097, 6.748, 0.025],
    ],
    10,
  );
  rama(
    [
      [11.41, 5.581, 7.662, 0.081],
      [11.251, 5.441, 7.469, 0.047],
      [11.049, 5.483, 7.529, 0.039],
      [10.913, 5.499, 7.562, 0.023],
    ],
    8,
  );
  const grupos: Rama[] = [
    [16.818, 6.284, 7.138, 0.847],
    [16.162, 6.638, 6.133, 0.896],
    [17.314, 7.443, 8.015, 1.12],
    [15.167, 7.458, 6.478, 1.033],
    [16.267, 8.587, 8.137, 1.645],
    [16.167, 8.822, 9.972, 1.412],
    [14.715, 9.277, 9.176, 1.484],
    [14.116, 10.153, 8.078, 1.422],
    [12.969, 9.793, 8.418, 1.715],
    [13.082, 9.864, 6.593, 1.214],
    [14.341, 8.277, 5.897, 1.225],
    [13.076, 7.58, 5.119, 0.972],
    [15.876, 7.637, 5.361, 0.814],
    [11.671, 7.097, 6.748, 0.895],
    [10.606, 7.531, 5.789, 1.093],
    [9.473, 6.838, 7.097, 1.011],
    [9.668, 7.767, 8.147, 1.334],
    [10.186, 8.083, 9.598, 1.14],
    [11.017, 8.726, 8.543, 1.392],
    [11.529, 9.377, 7.121, 1.12],
    [11.283, 8.17, 10.246, 0.961],
    [12.542, 8.201, 11.876, 1.351],
    [13.934, 8.739, 11.261, 1.239],
    [14.753, 7.526, 10.728, 1.145],
  ];

  for (const [a, b, d, l] of grupos) {
    const pie: Rama =
      a < 11.846
        ? [11.287, 5.697, 7.648, 0.109]
        : a > 14.86 && b < 7.7
          ? [14.487, 5.036, 7.685, 0.098]
          : [13.12, 5.27 + 0.243 * (b - 6.11), 8.253, 0.138];
    const p: Rama = [
      a * 0.573 + pie[0] * 0.427 + azar() * 0.486 - 0.241,
      b * 0.561 + pie[1] * 0.439 - 0.312,
      d * 0.643 + pie[2] * 0.357,
      0.071,
    ];
    rama(
      [
        pie,
        [pie[0] * 0.71 + p[0] * 0.29, pie[1] * 0.44 + p[1] * 0.56, pie[2] * 0.54 + p[2] * 0.46, 0.092],
        p,
        [a, b, d, 0.021],
      ],
      8,
      0.264,
    );
    for (let j = 0; j < 7; j++) {
      const v = j * 2.39,
        dz = cos(v) * l,
        dx = sin(v) * l;
      const h = b + (0.325 * azar() - 0.295) * l;
      const k = l * (0.573 + azar() * 0.281),
        u = a + dx * 0.536,
        q = d + dz * 0.536;
      const tono = Math.floor(azar() * 2.724 + Math.min(2, (b - 5.62) * 0.527));
      pieza(formas.esfera, gama[tono], u, h, q, k, 0.806 * k, k * 0.982, 0.146 * v, v, 0.217);
      for (let i = 0; i < 5; i++) {
        const t = PI * 0.421 * i + v,
          superior = i % 2;
        penacho(
          o,
          u + 0.828 * k * cos(t),
          h + (superior ? 0.595 : -0.371) * k,
          q + 0.848 * k * sin(t),
          k * 0.562,
          9,
          tono + superior + 1,
        );
      }
      if (j % 2 === 0)
        rama([p, [a + dx * 0.19, b - 0.594 * l, d + dz * 0.216, 0.036], [u, h - 0.236 * k, q, 0.014]], 6, 0.18);
    }
  }
  const g = cerrar(),
    material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.936 });
  const tronco = new T.Mesh(g, material);
  tronco.castShadow = tronco.receiveShadow = true;
  tronco.name = GAROE.arbol.nombre;
  o.t.escena.add(tronco);
  o.marcar(GAROE.arbol.nombre, tronco);
  // Pinceladas irregulares en los surcos húmedos de la corteza.
  const v = g.attributes.position;
  for (let i = 0; i < v.count; i += 3) {
    const u = v.getX(i),
      h = v.getY(i),
      w = v.getZ(i);
    if (h > 6.315 || h < y || sin(h * 4.817 + u * 5.777) + cos(w * 3.881 + i * 0.052) < 0.114) continue;
    const r = (0.026 + azar() * 0.069) * Math.min(1, 1.58 - (h - y) * 0.351);
    pieza(
      formas.esfera,
      ['#476625', '#54742e', '#65852a', '#928d3f'][i % 4],
      u,
      h,
      w,
      r,
      r * 1.593,
      r * 0.731,
      0,
      i,
      0.185 + 0.737 * azar(),
    );
  }
  for (const [u, h, w] of [
    [11.361, 5.569, 7.582],
    [11.764, 5.287, 7.684],
    [15.771, 5.569, 7.241],
    [16.521, 6.081, 7.177],
  ]) {
    for (let i = 0; i < 4; i++) penacho(o, u, h + 0.052 * i, w, 0.194 + 0.062 * i, 7, i + 1);
  }
}
