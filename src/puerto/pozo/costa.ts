import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { ANDEN, CALLE, ESCALON, PUNTA } from '../sitios/pozo-plano';
import { NIVEL_MAR } from '../oleaje';
const { sin, cos, min, max, hypot, abs } = Math;

/** Perfil de la colada, por debajo de los paseos. El entrante del
 * balneario queda entre dos lenguas de lava, con bajíos en la boca. */
function orilla(x: number) {
  const punta = (a: number, r: number) => max(0, 1 - abs(x - a) / r);
  return (
    -3.48 +
    1.184 * sin(x * 0.563) -
    5.8 * punta(-12, 10) -
    4.5 * punta(-9, 25) -
    7.56 * punta(10, 12) -
    9.75 * punta(43, 13) -
    0.55 * max(0, -x - 46) -
    0.425 * max(0, x - 54)
  );
}

export function costa(o: Obras, m: Muros) {
  const {
    pieza,
    azar,
    formas: { esfera, caja },
  } = o.t;
  const y = CALLE;
  // Las hiladas de abajo rellanan el mejor terreno para la avenida.
  const explanada = (x0: number, z0: number, x1: number, z1: number, h: number, c = '#69524a') => {
    o.bloque(c, (x0 + x1) / 2, (h - 1.42) / 2, (z0 + z1) / 2, x1 - x0, h + 1.42, z1 - z0);
  };
  explanada(-47.42, 5.25, 47.41, 31.29, y - 0.279);
  explanada(-44.11, 0.615, -16.037, 5.25, y - 0.16);
  explanada(-16.129, 1.31, -14.555, 25.486, y - 0.006, '#d7a581');
  explanada(-2.506, 10.32, 15.246, 25.851, y - 0.061, '#7f644d');
  explanada(-44.662, 23.351, 47.419, 31.271, y - 0.063);
  explanada(-14.673, -1.056, -2.61, 5.25, ANDEN - 0.031);
  explanada(2.009, -1.091, 6.413, 5.25, ANDEN - 0.059);
  explanada(6.139, 0.05, 15.384, 5.25, ESCALON - 0.067);
  explanada(15.199, 1.08, 25.533, 5.113, y - 0.041, '#96674c');
  explanada(25.525, 2.218, 39.992, 5.25, y - 0.149);
  explanada(39.628, -12.409, 45.647, -7.433, PUNTA - 0.013, '#615349');
  // El muro de la caseta se ve de perfil desde el abrigo del pozo.
  m.muro([39.462, PUNTA - 0.217, -12.438], [39.248, PUNTA - 0.217, -7.371], 0.331, 0.769, false, 5.166);
  m.muro([39.255, PUNTA - 0.224, -12.362], [45.603, PUNTA - 0.224, -12.362], 0.269, 0.761, false, 4.712);
  m.muro([-16.12, y, 1.109], [-16.12, y, 5.231], 0.318, 0.592, false, 7.541);
  m.muro([-44.561, y, 0.924], [-15.905, y, 0.924], 0.456, 0.573, false, 7.576);
  for (const [x0, x1] of [
    [-16.118, -2.724],
    [2.102, 15.144],
    [25.575, 39.873],
  ]) {
    m.muro([x0, y, 4.948], [x1, y, 4.948], 0.283, 0.348, false, 4.692);
  }
  m.muro([25.248, y, 2.458], [39.784, y, 2.458], 0.488, 0.536, false, 7.639);
  m.muro([15.348, y, 1.284], [25.493, y, 1.284], 0.378, 0.481, false, 7.062);
  m.muro([15.34, y, 1.271], [15.34, y, 4.97], 0.361, 0.411, false, 7.14);
  m.muro([44.029, y, 5.174], [44.029, y, 22.932], 0.374, 0.438, false, 7.731);

  const vertices: number[] = [],
    tonos: number[] = [];
  const tinte = new T.Color();
  function cara(a: number[], b: number[], c: number[], color: string, brillo: number) {
    vertices.push(...a, ...b, ...c);
    tinte.set(color).multiplyScalar(brillo);
    for (let j = 0; j < 3; j++) tonos.push(tinte.r, tinte.g, tinte.b);
  }
  // Bandas contiguas con quiebros. Se comparten puntos entre franjas
  // para que no se vea un hilo de mar por debajo de los riscos.
  function banda(a: number[][], b: number[][], color: string, luz = 1) {
    for (let i = 1; i < a.length; i++) {
      const f = luz * (0.78 + 0.38 * azar());
      cara(a[i - 1], b[i - 1], a[i], color, f);
      cara(b[i - 1], b[i], a[i], color, f * (0.89 + 0.239 * azar()));
    }
  }
  const hileras: number[][][] = Array.from({ length: 14 }, () => []);
  for (let i = -69; i <= 69; i++) {
    const x = i * 1.613 + (azar() - 0.5) * 0.8,
      z = orilla(x),
      u = azar();
    const risco = max(0, min(1, (-x - 46) / 16), min(1, (x - 52) / 24));
    const a = 20.72 + 6.84 * cos(x * 0.123) + 2.074 * sin(x * 0.553) + 3.36 * u;
    const valle = 6.126 + 3.719 * cos(x * 0.104) + 2.576 * sin(x * 0.337);
    const p = (j: number, h: number, b: number) => hileras[j].push([x, h, b]);
    p(0, -4.213, z - 3.84);
    p(1, -0.439 + u * 0.88, z - 0.134 - 1.125 * azar());
    p(2, 0.386 + azar() * 0.93 + risco * 6.37, z + 1.31);
    p(3, 0.561 + azar() * 1.04 + risco * 8.46, z + 4.021);
    p(4, 1.434 + risco * (a * 0.78), 6.612);
    p(5, 2.084 + risco * (a * 0.93), 17.833);
    p(6, 5.339 + risco * (a * 0.881), 26.611);
    p(7, 6.466 + risco * a + azar() * 0.641, 31.126);
    p(8, 7.566 + risco * a + azar() * 0.874, 34.59);
    p(9, 8.941 + valle * 0.678 + risco * a, 37.54);
    p(10, 12.41 + valle * 0.829 + risco * a, 48.73);
    p(11, 13.16 + a + valle * 0.553, 56.921);
    p(12, 21.177 + a + valle * 0.653, 64.22);
    p(13, 27.977 + a + valle * 0.733, 93.139);
  }
  [
    '#34313d',
    '#4b4042',
    '#574647',
    '#634c46',
    '#77534c',
    '#754c43',
    '#9b644e',
    '#986046',
    '#ac7951',
    '#a08546',
    '#805940',
    '#a36a4e',
    '#807947',
  ].forEach((c, j) => banda(hileras[j], hileras[j + 1], c));

  // Taludes plantados a ambos lados de los primeros escalones.
  for (const [x0, x1] of [
    [-14.611, -2.638],
    [2.031, 6.373],
    [6.369, 15.349],
  ]) {
    const rellano = x0 > 6 ? ESCALON : ANDEN;
    const filas: number[][][] = [[], [], []];
    const n = Math.ceil((x1 - x0) * 1.381);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      filas[0].push([x, rellano - 0.019, x0 > 6 ? 0.014 : -1.087]);
      filas[1].push([x, rellano + (y - rellano) * (0.432 + 0.123 * azar()), 2.414]);
      filas[2].push([x, y + 0.071, 5.031]);
    }
    banda(filas[0], filas[1], '#514141');
    banda(filas[1], filas[2], '#695045');
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tonos, 3));
  g.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, side: T.DoubleSide });
  const risco = new T.Mesh(g, mat);
  risco.receiveShadow = true;
  o.recortables.push(mat);
  o.t.escena.add(risco);
  // Lastras oscuras abajo y más rojizas en los cortes altos de salobre.
  function laja(x: number, z: number, base: number, w: number, h: number, d: number, j: number) {
    const c = ['#3d3740', '#494044', '#382f39', '#634f49', '#57494a'][j % 5];
    pieza(esfera, c, x, base, z, w, h, d, -0.19 + 0.57 * azar(), 0.6 * azar(), -0.37 + 0.698 * azar());
  }
  for (let i = 0; i < 520; i++) {
    const x = -62 + 130 * azar(),
      z = orilla(x) - 0.412 - 3.126 * azar();
    const w = 0.207 + azar() ** 2 * 1.943;
    laja(x, z, NIVEL_MAR + 0.664 * azar(), w, 1.21 * w, 0.813 * w, i);
  }
  for (let i = 0; i < 281; i++) {
    const x = -51 + 106 * azar(),
      z = orilla(x);
    const frente = x < -16 ? -0.617 : x < -8 ? -12.462 : x < 16 ? -9.916 : x < 39 ? -0.069 : -12.982;
    const w = 0.389 + 0.764 * azar();
    laja(x, min(frente, z + 1.12 * azar()), 0.277, w * 1.54, w * 1.63, w, i);
  }
  for (const [a, b, z, h] of [
    [-42, -15.917, 0.023, 4.4],
    [15.989, 38.812, 1.573, 4.353],
    [46.966, 51.118, -3.212, 4.146],
    [-15.729, -14.947, -4.139, 2.543],
    [3.624, 5.989, -2.008, 2.421],
    [40, 45.857, -12.553, 2.986],
  ]) {
    for (let i = 0; i < (b - a) * 2.979; i++) {
      const x = a + (b - a) * azar(),
        d = 0.549 + 1.001 * azar();
      laja(x, z - azar() * 2.371, 0.587 + h * 0.286, 0.671 + d * 0.682, h * (0.394 + azar() * 0.512), d, i);
    }
  }
  // Fajas de cultivo y una vereda en zigzag por encima del caserío.
  for (let j = 0; j < 4; j++) {
    const x = -25.9 + j * 2.764,
      z = 32.351 + j * 3.897,
      h = y + 1.594 + 2.146 * j;
    m.muro([x - 15.585, h, z], [x + 14.315, h - 0.941, z + 1.506], 0.439, 0.704, false, 5.931);
    o.bloque(j % 2 ? '#9c8b45' : '#767942', x, h - 0.977, z + 2.513, 29.666, 1.412, 4.975);
    for (let i = 0; i < 36; i++)
      pieza(
        esfera,
        i % 3 ? '#899445' : '#a2a758',
        x - 14.451 + i * 0.801,
        h - 0.206,
        z + 1.616 + sin(i) * 0.318,
        0.715,
        0.584,
        0.87,
      );
    const s = j % 2 ? -1 : 1;
    pieza(caja, '#cb955f', -5.7 + j * 2.337, h - 0.212, z, 7.813, 0.196, 1.941, -0.049, -0.585 * s, 0.357 * s);
  }
  // Parcelas de ceniza, tajinastes secos y matos bajos en cojín.
  function mata(x: number, h: number, z: number, r: number, j: number) {
    const verde = ['#819634', '#9fa434', '#648044', '#839d59', '#aa9244'][j % 5];
    pieza(esfera, '#4c5136', x, h - 0.068, z, r * 1.154, r * 0.599, r * 0.913, 0, j * 0.776);
    pieza(esfera, verde, x, h + r * 0.129, z, r, r * 0.599, r * 0.929, 0, -j * 0.777);
    if (j % 3)
      for (let k = 0; k < 4; k++) {
        const a = 2.44 * k + j,
          d = (0.16 + 0.38 * azar()) * r;
        pieza(
          esfera,
          j % 6 === 1 ? '#e3532b' : '#ffd437',
          x + d * cos(a),
          h + r * 0.604,
          z + d * sin(a),
          0.128 * r,
          0.163 * r,
          0.15 * r,
        );
      }
  }
  for (let i = 0; i < 150; i++) {
    const x = -14.311 + 29.131 * azar();
    if (x > -3.114 && x < 2.61) continue;
    const z = 1.275 + 3.069 * azar(),
      r = 0.194 + azar() * 0.487;
    const a = x < 6.574 ? ANDEN : ESCALON;
    mata(x, a + ((y - a) * (z + 0.699)) / 5.771, z, r, i);
  }
  for (let i = 0; i < 103; i++) {
    const x = -2.153 + 4.157 * azar(),
      z = 10.871 + 11.168 * azar();
    mata(x, y, z, 0.139 + 0.474 * azar(), i);
  }
  for (let i = 0; i < 63; i++)
    mata(26.042 + 12.829 * azar(), y - 0.1, 3.015 + 1.284 * azar(), 0.247 + 0.567 * azar(), i);
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * 6.28;
    mata(-17.129 + 2.017 * cos(a), y, 17.334 + 2.007 * sin(a), 0.262 + 0.229 * azar(), i);
  }
  for (let i = 0; i < 85; i++) {
    const x = -34 + 68 * azar(),
      z = 27 + 4.678 * azar();
    if (hypot(x + 0.318, z - 27.388) < 6) continue;
    mata(x, y + 0.589, z, 0.471 + 0.559 * azar(), i);
  }
}

/** La lengua de roca cubre la base del paredón de Los Palos. */
export function escollera(t: Obras['t']) {
  for (let i = 0; i < 21; i++) {
    const ancho = 0.707 + 0.47 * Math.cos(i * 2.337);
    t.pieza(
      t.formas.esfera,
      i % 3 ? '#493e3e' : '#654743',
      37.934 - 0.496 * Math.sin(i * 1.6),
      0.228 + ancho * 0.645,
      -12.49 + i * 0.268,
      ancho * 1.127,
      2.14 * ancho,
      0.766,
      0.137,
      i * 1.417,
      0.227 * Math.sin(i),
    );
  }
}
