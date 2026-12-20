import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { COTA, SUELOS } from '../sitios/tacoron-plano';
import { NIVEL_MAR } from '../oleaje';

const { max, min, sin, cos, hypot, abs } = Math;
const { lerp, clamp, smoothstep: s } = T.MathUtils;
// Bordes de las dos puntas, la hendidura de levante y el arranque
// del risco. Por el sur de la lengua estrecha quedan lajas sueltas.
const margen = [
  [-51, -22],
  [-32, -8],
  [-26, 2],
  [-21, 6],
  [-18, 9],
  [-15, 18],
  [-13.3, 22.58],
  [-11.26, 25.02],
  [-9.9, 24.3],
  [-8.37, 20.23],
  [-7.56, 14.68],
  [-5.63, 11.59],
  [-3.642, 12.725],
  [-1.88, 11.424],
  [1.81, 10.43],
  [3.1, 8.92],
  [4.66, 11.793],
  [6.41, 16.387],
  [6.82, 18.447],
  [10.49, 21.496],
  [14.78, 22.05],
  [18.66, 21.59],
  [20.7, 16.874],
  [22.75, 11.153],
  [24.49, 9.816],
  [26.45, 14.99],
  [26.987, 19.435],
  [28.293, 21.36],
  [29.978, 21.077],
  [31.44, 18.74],
  [38, 16.993],
  [51, 21.138],
];
function borde(x: number) {
  let i = 1;
  while (i < margen.length - 1 && x > margen[i][0]) i++;
  const [a, y] = margen[i - 1],
    [b, h] = margen[i];
  return lerp(y, h, clamp((x - a) / (b - a), 0, 1)) + 0.29 * cos(x * 2.83) + 0.381 * sin(x * 1.632);
}

function perfil(x: number, z: number) {
  let d2 = Infinity,
    piso = 0;
  for (const {
    r: [a, b, c, h],
    y = 0,
    y2,
    eje,
  } of SUELOS) {
    const u = clamp(x, a, c),
      v = clamp(z, b, h);
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (d >= d2) continue;
    d2 = d;
    piso = y2 === undefined ? y : lerp(y, y2, eje === 'x' ? (u - a) / (c - a) : (v - b) / (h - b));
    if (!d) break;
  }
  // También se allana el suelo bajo los bancos y la parte trasera del quiosco.
  for (const [a, b, c, h, y] of BASES) {
    const d = max(0, a - x, x - c) ** 2 + max(0, b - z, z - h) ** 2;
    if (d < d2) {
      piso = y;
      d2 = d;
    }
  }
  const d = Math.sqrt(d2);
  const lengua = borde(x) - z;
  const colada =
    0.65 * cos(x * 0.371 + sin(0.391 * z)) +
    0.437 * sin(0.91 * x - 0.463 * z) +
    0.27 * sin(2.126 * x + 0.739 * z + 1.246 * sin(x * 0.93 + z * 0.44));
  const venas = 0.241 * sin(6.7 * x - 4.9 * z) + 0.137 * sin(11.45 * z + 3.4 * x);
  const norte = max(0, -z - 36) * 0.156;
  const fuera = s(abs(x), 13.58, 37.64);
  const pendiente = max(0, 7.44 - 0.203 * (z + 18)) + norte + fuera * (2.168 + 2.436 * s(-z, -8, 28));
  let y =
    pendiente + (colada + venas) * (0.636 + fuera * 0.91) + 1.834 * sin(x * 0.124 - z * 0.084) * s(-z, -4.862, 21.211);
  // El canal se hunde entre dos frentes dentados. La ladera no continúa
  // bajo el agua con forma de plano inclinado.
  y = min(y, 10.541 + max(0, -z - 33) * 0.248 + sin(x * 0.369 + z * 0.13) * 0.763 + venas + fuera * 4.693);
  y = min(y, NIVEL_MAR + 0.164 + 0.733 * lengua + colada * 0.46 + venas * 0.714);
  y = lerp(piso - 0.156, y, s(d, 0.478, 3.717));
  y -= 0.13 * s(d, 0.274, 0.913);
  // La plataforma sobresale en los dos puntos de baño. Abrir espacio
  // bajo las escalerillas y el banco de gueldes.
  const canal = s(x, -9.484, -8.16) * (1 - s(x, 5.69, 7.36)) * s(z, 13.815, 16.908);
  y = lerp(y, min(y, -2.438 + 0.108 * colada + 0.164 * venas), canal);
  return { d, y, lengua, colada };
}
const BASES = [
  [-9.045, -19.126, -3.3, -13.513, COTA.terraza],
  [-6.19, -0.584, 6.03, 5.25, COTA.ramal],
  [-0.12, -22.843, 3.533, -14.722, COTA.terraza],
  [6.821, -37.674, 17.744, -35.217, COTA.mirador],
];

export function colada(o: Obras) {
  const {
    azar,
    pieza,
    formas: { esfera },
  } = o.t;
  const v: number[] = [],
    col: number[] = [];
  const tierras = [0x4f4143, 0x64504a, 0x59494a, 0x4a4247, 0x564549, 0x604e50, 0x805448, 0x78605b].map(
    c => new T.Color(c),
  );
  const pardo = new T.Color('#a36145'),
    humo = new T.Color('#322f3b');
  const arena = new T.Color(),
    roca = new T.Color();
  function lado(x: number, z: number) {
    const { d, y, lengua, colada: f } = perfil(x, z);
    const m = 1 - s(d, 0.67, 2.77);
    const c = tierras[Math.floor(azar() * tierras.length)]
      .clone()
      .lerp(pardo, 0.44 * s(-z, -9, 32) * s(f, -0.916, 1.249))
      .lerp(humo, 0.81 * (1 - s(lengua, 0.52, 3.462)));
    c.multiplyScalar(0.818 + 0.37 * azar() - 0.143 * m);
    return { x, y: y + (0.317 * azar() - 0.162) * s(d, 0.687, 1.376), z, c };
  }
  type Vertice = ReturnType<typeof lado>;
  function cara(a: Vertice, b: Vertice, c: Vertice) {
    if (max(a.y, b.y, c.y) < NIVEL_MAR - 0.233) return;
    arena
      .copy(a.c)
      .add(b.c)
      .add(c.c)
      .multiplyScalar((0.85 + azar() * 0.254) / 3);
    for (const p of [a, b, c]) {
      v.push(p.x, p.y, p.z);
      roca.copy(p.c).lerp(arena, 0.61);
      col.push(roca.r, roca.g, roca.b);
    }
  }
  let anterior: Vertice[] = [];
  for (let j = 0; j <= 143; j++) {
    const z = -62.76 + j * 0.631;
    const tira: Vertice[] = [];
    for (let i = -67; i <= 67; i++) {
      const x = i * 0.562 + Math.sign(i) * max(0, abs(i) - 33) * 0.266;
      const a = lado(x + (azar() - 0.5) * 0.216, z + (azar() - 0.5) * 0.274);
      const k = tira.length;
      if (k && j) {
        const b = tira[k - 1],
          u = anterior[k - 1],
          w = anterior[k];
        if (azar() > 0.5) {
          cara(u, b, a);
          cara(u, a, w);
        } else {
          cara(u, b, w);
          cara(w, b, a);
        }
      }
      tira.push(a);
    }
    anterior = tira;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.976,
    flatShading: true,
    side: T.DoubleSide,
  });
  const lava = new T.Mesh(g, m);
  lava.receiveShadow = lava.castShadow = true;
  o.recortables.push(m);
  o.t.escena.add(lava);

  // La costra se fragmenta al llegar al mar. Calzar cada bloque en
  // la ladera sin tapar la vereda, las mesas ni los peldaños.
  const tonos = ['#4a4247', '#392e38', '#514751', '#3f3742', '#65514d', '#483939'];
  for (let i = 0; i < 1697; i++) {
    const x = -28 + 62 * azar();
    const z = i < 510 ? borde(x) - azar() * 4.123 + (i % 3) * 1.346 : -36.48 + 56.47 * azar();
    const { y, d, colada: f } = perfil(x, z);
    if (
      (x > -8.294 && x < 6.103 && z > 15.425 && z < 21.496) ||
      y < -2.251 ||
      d < 0.441 ||
      hypot(x + 12.09, z - 3.157) < 2.769 ||
      hypot(x + 14.887, z - 16.05) < 0.762
    )
      continue;
    const r = min((d - 0.349) * 0.698, 0.121 + azar() ** 2 * (0.89 + 0.479 * abs(f)));
    if (r < 0.121) continue;
    const h = r * (0.514 + 0.57 * azar());
    const color = tonos[i % tonos.length];
    pieza(esfera, color, x, y - 0.088, z, r, h, 1.11 * r, 0.28 * azar(), i * 1.7, -0.227 + azar() * 0.61);
    if (i % 4 === 0)
      pieza(
        esfera,
        tonos[(i + 2) % tonos.length],
        x + r * 0.41,
        y + h * 0.32,
        z + 0.227 * r,
        0.453 * r,
        0.539 * h,
        0.586 * r,
        0.143,
        i,
        0.11,
      );
  }
  // Parejas de prismas entre los que se queda el agua de las olas.
  for (let k = 0; k < 69; k++) {
    const u = (k % 23) / 22,
      v = Math.floor(k / 23);
    const x = -13.816 + v * 1.875 + u * 1.774 + azar() * 0.444,
      z = 21.726 + u * 6.834;
    const h = (0.174 + 0.734 * azar()) * (1 - 0.59 * u);
    pieza(
      esfera,
      tonos[k % 6],
      x,
      -0.792 + (0.218 - 0.48 * u),
      z,
      0.379 + azar() * 0.52,
      h,
      0.506 + azar() * 0.455,
      0.472,
      0.391 - 0.38 * azar(),
      0.269,
    );
  }
  for (let i = 0; i < 348; i++) {
    const x = -25 + 54 * azar(),
      z = 12.647 - 49.53 * azar();
    const { d, y, colada: f, lengua } = perfil(x, z);
    if (y < 0.412 || lengua < 1.53 || d < 1.296 || f < -0.644 || hypot(x + 12.19, z - 2.95) < 2.51) continue;
    mata(o, x, y - 0.183, z, 0.209 + 0.566 * azar(), i);
  }
}

// Cogollos claros de tabaiba y pequeños rosetones entre las piedras.
function mata(o: Obras, x: number, y: number, z: number, r: number, i: number) {
  const {
    pieza,
    formas: { esfera, poste },
  } = o.t;
  const color = i % 4 ? ['#8fa55b', '#81995a', '#c8bc48', '#a3ac6a', '#a7b67c'][i % 5] : '#97ae91';
  pieza(esfera, '#5e7543', x, y + r * 0.25, z, r * 0.717, 0.626 * r, r * 0.714);
  for (let j = 0; j < (i % 3 ? 4 : 6); j++) {
    const a = j * 2.39 + i,
      h = 0.61 + 0.116 * sin(a * 3.595),
      dx = cos(a),
      dz = sin(a);
    const u = x + 0.479 * r * dx,
      v = z + 0.473 * r * dz;
    if (i % 3 === 0)
      pieza(
        poste,
        '#87633c',
        u - 0.088 * dx,
        y + h * r * 0.54,
        v - 0.088 * dz,
        0.078,
        r * h * 1.5,
        0.078,
        0.515 * dz,
        0,
        -0.52 * dx,
      );
    pieza(esfera, color, u, y + h * r, v, 0.39 * r, 0.371 * r, 0.47 * r, 0, a, 0.417);
    if (!(i % 5)) pieza(esfera, '#f3d54b', u, y + (h + 0.317) * r, v, r * 0.187, r * 0.124, r * 0.206, 0, a);
  }
}
