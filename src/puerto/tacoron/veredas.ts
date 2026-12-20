import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import type { Muros } from '../pena/basaltos';
import { BAJADAS, COTA } from '../sitios/tacoron-plano';

type Punto = [number, number, number];
const { lerp } = T.MathUtils;
const { abs, ceil, round } = Math;
const asfalto = ['#66616a', '#69636b', '#67616a', '#655f69'];
const lajas = ['#b57456', '#cc8762', '#b26951', '#b97357', '#ba7c61', '#ce926f', '#c07d58', '#bf805e'];
const piedra = ['#705f59', '#655456', '#65565c', '#716368', '#847165', '#554f59'];
const terraza = ['#d9b688', '#e5c7a6', '#e5c395', '#ddb787'];
const { mirador, curva, terraza: alto, ramal, codo, oeste, este } = COTA;
export function veredas(o: Obras, m: Muros) {
  const { azar } = o.t,
    vertices: number[] = [],
    colores: number[] = [];
  const color = new T.Color();
  function cara(c: string, ...points: Punto[]) {
    color.set(c);
    for (const [x, y, z] of points) {
      vertices.push(x, y, z);
      colores.push(color.r, color.g, color.b);
    }
  }
  // Cada vereda se dibuja como una cinta continua. Recortar las losas
  // un poco hacia su centro deja entre ellas una junta de mortero.
  function cinta(f: (u: number, v: number) => Punto, n: number, k: number, paleta: string[]) {
    const esmalte = paleta === terraza,
      gris = paleta === asfalto;
    const toma = () => paleta[Math.floor(azar() * paleta.length)];
    const fila = (j: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = i === 0 || i === n || esmalte ? i / n : (i + (azar() - 0.5) * 0.618) / n;
        const v = j === 0 || j === k || esmalte ? j / k : (j + (azar() - 0.5) * 0.477) / k;
        return f(u, v);
      });
    const bajar = ([x, y, z]: Punto, h: number): Punto => [x, y - h, z];
    function lado(a: Punto, b: Punto) {
      const u = bajar(a, 2.638),
        v = bajar(b, 2.638);
      cara('#645251', a, b, u, u, b, v);
    }
    function baldosa(p: Punto[]) {
      const v = p.reduce<Punto>(
        (u, a) => [u[0] + a[0] / p.length, u[1] + a[1] / p.length, u[2] + a[2] / p.length],
        [0, 0, 0],
      );
      const d = esmalte ? 0.982 : 0.947;
      const q = p.map(([x, y, z]): Punto => [lerp(v[0], x, d), lerp(v[1], y, d) + 0.012, lerp(v[2], z, d)]);
      const c = toma();
      cara(c, q[0], q[1], q[2]);
      if (q[3]) cara(c, q[0], q[2], q[3]);
    }
    let previo = fila(0);
    for (let j = 1; j <= k; j++) {
      const actual = fila(j);
      for (let i = 1; i <= n; i++) {
        const a = previo[i - 1],
          b = actual[i - 1],
          c = actual[i],
          d = previo[i];
        if (i === 1) lado(b, a);
        if (i === n) lado(d, c);
        if (j === 1) lado(a, d);
        if (j === k) lado(c, b);
        const junta = gris ? toma() : esmalte ? '#be966a' : paleta === piedra ? '#aea18e' : '#dfaa7b';
        cara(junta, a, b, c, a, c, d);
        if (gris) continue;
        if (esmalte || azar() < 0.518) baldosa([a, b, c, d]);
        else if (azar() > 0.5) {
          baldosa([a, b, c]);
          baldosa([a, c, d]);
        } else {
          baldosa([a, b, d]);
          baldosa([b, c, d]);
        }
      }
      previo = actual;
    }
  }
  function tramo(a: number, z: number, b: number, q: number, y: number, paleta = lajas, fin = y, ejeX = false) {
    const tam = paleta === asfalto ? 1.69 : paleta === terraza ? 0.633 : 0.583;
    cinta(
      (u, v) => [lerp(a, b, u), lerp(y, fin, ejeX ? u : v) - 0.009, lerp(z, q, v)],
      ceil(abs(b - a) / tam),
      ceil(abs(q - z) / tam),
      paleta,
    );
  }
  // La HI-410 termina en una terraza adoquinada y un quiosco.
  tramo(6.72, -37.245, 17.316, -30.31, mirador, asfalto);
  // La carretera sigue por fuera de la curva y desaparece tras el talud.
  cinta(
    (u, v) => {
      const a = v * 2.174,
        r = 7.76 - 6.327 * u;
      return [17.316 + r * Math.sin(a), mirador + v * 3.13, -38.07 + r * Math.cos(a)];
    },
    5,
    12,
    asfalto,
  );
  tramo(6.72, -31.781, 13.114, -29.154, mirador + 0.026, piedra);
  tramo(-2.54, -35.037, 6.72, -30.31, curva, asfalto, mirador, true);
  tramo(-7.117, -35.037, -2.54, -30.68, curva, asfalto);
  tramo(-7.117, -30.68, -2.109, -21.68, curva, asfalto, alto);
  tramo(-7.117, -21.68, 3.825, -18.988, alto, asfalto);
  tramo(-4.28, -18.988, -0.691, -12.867, alto, asfalto);
  tramo(-0.971, -19.336, 4.114, -13.277, alto + 0.012, terraza);
  tramo(-1.831, -15.483, -0.971, -13.277, alto + 0.012, terraza);
  for (const b of BAJADAS) {
    const k = round((b.hasta - b.desde) / 0.451);
    cinta(
      (u, v) => [b.medio(v) + (u - 0.5) * (b.ancho + 0.632), lerp(b.y, b.fin, v) - 0.009, lerp(b.desde, b.hasta, v)],
      ceil(b.ancho / 0.446),
      k,
      lajas,
    );
  }
  tramo(-8.317, -4.452, 8.819, -0.148, ramal);
  tramo(-1.6, -0.148, 1.6, 5.118, ramal);
  tramo(-2.724, 5.118, 2.724, 7.079, ramal + 0.003);
  tramo(-9.021, -1.653, -6.018, 3.83, ramal - 0.021);
  tramo(-8.67, 3.83, -6.018, 6.62, ramal);
  tramo(-10.808, 3.83, -8.67, 6.62, codo, lajas, ramal, true);
  tramo(-13.621, 3.83, -10.808, 6.62, codo);
  tramo(5.85, -0.148, 8.819, 1.518, ramal);
  // Ensanchar las lajas en cada boca. Los dos últimos tramos son oblicuos.
  cinta(
    (u, v) => {
      const w = Math.min(1, 4.41 * v, 4.26 * (1 - v));
      return [lerp(-13.989 - 1.093 * w, -9.991 + 2.036 * w, u), oeste - 0.009, 14.727 + 6.608 * v];
    },
    12,
    15,
    lajas,
  );
  cinta(
    (u, v) => {
      const w = Math.min(1, 3.21 * v, 4.44 * (1 - v));
      return [lerp(8.028 - 2.593 * w, 12.969 + 1.702 * w, u), este - 0.009, 14.91 + 5.33 * v];
    },
    14,
    12,
    lajas,
  );
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    roughness: 0.921,
    side: T.DoubleSide,
    vertexColors: true,
    flatShading: true,
  });
  const suelo = new T.Mesh(g, material);
  suelo.castShadow = suelo.receiveShadow = true;
  o.t.escena.add(suelo);
  o.recortables.push(material);

  m.muro([6.31, mirador - 0.119, -35.257], [-2.54, curva, -35.257], 0.433, 0.443, false, 1.447);
  m.muro([-7.352, curva, -35.23], [-2.54, curva, -35.23], 0.439, 0.462);
  m.muro([-7.351, curva, -35.48], [-7.351, curva, -30.68], 0.434, 0.462);
  m.muro([-7.351, curva, -30.68], [-7.351, alto, -21.66], 0.434, 0.462, false, 1.377);
  m.muro([-1.445, curva + 0.314, -30.07], [6.413, mirador - 0.082, -30.07], 0.262, 0.406, false, 1.355);
  m.muro([-0.594, alto, -13.135], [4.171, alto, -13.135], 0.475, 0.386);
  m.muro([-2.679, ramal, 7.157], [2.679, ramal, 7.157], 0.576, 0.344);
  m.muro([-8.818, ramal, 6.975], [-6.211, ramal, 6.975], 0.285, 0.363);
  m.muro([-10.272, codo + 0.189, 6.975], [-8.67, ramal, 6.975], 0.285, 0.363);
}
