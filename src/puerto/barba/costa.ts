import * as T from 'three';
import { HILERAS, perfilSenda } from '../sitios/barba-plano';
import type { Obras } from '../sitios/pinar-taller';
import { granos } from '../sebo/jable';
import { rastros } from '../sebo/pisadas';
import { BARBA } from '../../data/dialogos';

const { max, abs, sin, cos } = Math;
const { smoothstep } = T.MathUtils;

export function pisadasBarba({ t }: Obras) {
  return rastros(t, {
    piso(x, z) {
      if (z >= -0.024 && x > 10) return 'muelle';
      if (x < -18 && perfilSenda(x).y > 0.574) return 'muelle';
      return 'jable';
    },
    altura(x, z) {
      if (x >= -18) return -0.132 * max(z, 0);
      if (x >= -56.91 && x <= -49.82) return -0.162 * max(z + 1.21, 0);
      return perfilSenda(x).y;
    },
  });
}

type Punto = [number, number, number, string];
const claro = '#fffdf7',
  concha = '#faf8ff',
  canela = '#ddb78c',
  basalto = '#786463',
  mojado = '#b8947e';

/** Cortes de tierra a mar. La poligonal deja una terraza plana en
 * cada caleta. Los extremos de las playas tienen su propia pendiente. */
function corte(x: number): Punto[] {
  const s = perfilSenda(x);
  const a = x >= -18 ? -34 : x >= -30 ? -13 : s.z - s.ancho - 1.837;
  const b = x >= -18 ? 0 : x >= -30 ? -0.39 : s.z + s.ancho + 0.427;
  const loma = x >= -16 ? 0 : 1 - smoothstep(x, -24, -16);
  const ruido = sin(0.784 * x) + 0.445 * cos(0.386 * x) + 0.727 * sin(0.249 * x);
  const alto = 1.462 + ruido * 0.442;
  const g = 1.37 + 0.65 * sin(x * 0.172);
  const y = s.y;
  const cerca = x < -30 ? y + 0.23 : y;
  const tierra: Punto[] = [
    [x, 5 + 1.7 * ruido, -98, '#a37d64'],
    [x, 4.52 + 1.61 * ruido, -68, '#b18562'],
    [x, (3.91 + ruido) * g * loma + alto, -47, '#aa7857'],
    [x, (1.583 + ruido * 0.42) * loma + alto * 0.428, (a - 43) * 0.5, '#c79863'],
    [x, cerca + loma * 0.134, a, canela],
  ];
  // Cortar las calles en franjas cortas. Incluso en un primer plano
  // la cara que se pisa no atraviesa todo el caserío por detrás del ojo.
  for (let j = 1; j <= 16; j++) {
    const h = j / 16;
    tierra.push([
      x,
      (cerca + loma * 0.134) * (1 - h) + y * h,
      a + (s.z - s.ancho - 0.334 - a) * h,
      j <= 3 ? canela : j <= 8 ? '#efdab8' : claro,
    ]);
  }
  tierra.push([x, y, s.z + s.ancho + 0.289, concha], [x, y, b, claro]);
  const playa = (desde: number, k: number) => {
    // Modelar la curva de la orilla fuera del terreno transitable.
    const arco = desde === 0 ? 0.296 * cos((x - 0.59) * 0.377) : 0.481 * cos((x + 53.36) * 0.889);
    for (const h of [0, 0.357, 0.513, 0.685, 0.845, 1.148, 1.54, 1.938])
      tierra.push([
        x,
        -h,
        desde + h / k + smoothstep(h, 0.685, 0.903) * arco,
        h <= 0.357 ? claro : h <= 0.685 ? '#f4dab9' : h <= 1.148 ? '#c9ac94' : mojado,
      ]);
  };
  if (x >= -57.034 && x <= -49.72) playa(-1.21, 0.162);
  else if (x >= -7.612 && x <= 8.619) playa(0, 0.132);
  else if (x >= -102.4 && x <= -95.993) playa(-1.29, 0.224);
  else {
    const poza = x >= -78.65 && x <= -74.48;
    const filo = poza ? -1.324 : b + 0.242;
    const punta = max(0, 1 - abs(x + 46.31) * 0.39) * 2.19 + max(0, 1 - abs(x + 65.23) * 0.344) * 1.48;
    const orilla = poza ? -0.05 : filo + 1.394 + 0.423 * ruido + punta;
    tierra.push(
      [x, y, filo, claro],
      [x, y - 0.233, filo + 0.076, canela],
      [x, -0.398, orilla - 0.417, basalto],
      [x, -0.79, orilla, basalto],
      [x, -1.272, orilla + 0.132, '#685957'],
      [x, -1.302, orilla + (poza ? 2.16 : 1.55), basalto],
      [x, -1.64, orilla + 2.693, basalto],
      [x, -1.96, orilla + 3.475, basalto],
    );
  }
  return tierra;
}
function superficie({ t }: Obras) {
  const x = new Set<number>(HILERAS.map(a => a[0]));
  for (const n of [-102.4, -95.99, -78.677, -74.445, -57.034, -49.72, -30, -18, -7.612, 8.619, 8.767, 10.43, 12.19])
    x.add(n);
  for (let a = -170; a < 84; a += a < -112 || a > 37 ? 4.381 : 1.138) x.add(a);
  const columnas = Array.from(x)
    .sort((a, b) => a - b)
    .map(corte);
  const v: number[] = [],
    colores: number[] = [];
  const rgb = new T.Color();
  function vertice(q: Punto) {
    v.push(q[0], q[1], q[2]);
    rgb.set(q[3]);
    colores.push(rgb.r, rgb.g, rgb.b);
  }
  for (let i = 1; i < columnas.length; i++) {
    const izq = columnas[i - 1],
      der = columnas[i];
    for (let j = 1; j < izq.length; j++) {
      vertice(izq[j - 1]);
      vertice(izq[j]);
      vertice(der[j - 1]);
      vertice(der[j - 1]);
      vertice(izq[j]);
      vertice(der[j]);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  const arena = new T.MeshStandardMaterial({
    map: granos(t.azar),
    vertexColors: true,
    roughness: 1,
    side: T.DoubleSide,
  });
  arena.color.setRGB(1.015, 1.176, 1.467);
  const playa = t.superficie(g, arena, 0, 0, 0, 1, 1, 1, 5.93);
  playa.name = 'Dos playas y el camino de las caleras';
  playa.castShadow = false;
  g.dispose();
  return arena;
}

function hileras({ t: { azar, formas, pieza } }: Obras) {
  for (const lado of [-1, 1]) {
    for (let x = -113.14; x <= -18; x += 0.286 + azar() * 0.314) {
      const s = perfilSenda(x);
      if (lado === 1 && (abs(x + 53.36) < 3.74 || abs(x + 76.6) < 2.33)) continue;
      if (lado === -1 && (abs(x + 99.62) < 1.17 || x > -29.9)) continue;
      const r = 0.117 + 0.143 * azar(),
        z = s.z + lado * (s.ancho + 0.23 + 0.121 * azar());
      pieza(
        formas.esfera,
        ['#b28966', '#baa37f', '#6c6057', '#53494b', '#9e886e'][Math.floor(azar() * 5)],
        x,
        s.y + r * 0.216,
        z,
        r,
        r * (0.42 + 0.26 * azar()),
        r * 0.872,
        0.13,
        azar() * 4.1,
      );
    }
  }
}

function conchas(o: Obras) {
  const {
    t: { pieza, azar, formas },
  } = o;
  for (const [a, b, z0, k] of [
    [-7.514, 8.472, 0, 0.132],
    [-56.781, -49.854, -1.21, 0.162],
  ]) {
    for (let i = 0; i < Math.floor((b - a) * 16.419); i++) {
      const x = a + azar() * (b - a);
      const h = 0.72 + 0.084 * sin(x * 2.03) + 0.037 * cos(x * 4.77) + azar() * 0.074 + (i % 6 ? 0 : 0.489 * azar());
      const z = z0 + h / k,
        r = 0.031 + 0.08 * azar();
      pieza(
        formas.esfera,
        ['#776064', '#f3d9ae', '#c4826c', '#403943', '#f8eaca'][i % 5],
        x,
        -h - 0.008,
        z,
        r,
        0.39 * r,
        0.78 * r,
        0.148,
        azar() * 2.49,
      );
    }
  }
  // Una caracola color almagre sirve de asidero al tocar cada playa.
  for (const [nombre, x, z, y] of [
    [BARBA.playa.nombre, 2.77, 5.694, -0.752],
    [BARBA.conejos.nombre, -52.651, 3.546, -0.77],
  ] as const) {
    const concha = o.tocar(nombre, '#dc7353', x, y + 0.067, z, 0.272, 0.219, 0.182, formas.esfera);
    concha.rotation.y = -0.173;
    for (let i = 0; i < 5; i++) {
      const a = i * 0.56,
        r = 0.192 - i * 0.018;
      pieza(
        formas.esfera,
        i % 2 ? '#f3b17f' : '#fcdfb6',
        x + r * sin(a),
        y + 0.113 + r * cos(a) * 0.56,
        z - 0.035 * i,
        r * 0.56,
        r * 0.613,
        r * 0.62,
      );
    }
  }
}

export function costa(o: Obras) {
  const arena = superficie(o);
  hileras(o);
  conchas(o);
  return arena;
}
