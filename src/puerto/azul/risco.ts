import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { SUELOS, ALTO } from '../sitios/azul-plano';

export type XYZ = [number, number, number];
const { sin, cos, abs, hypot, min, max, floor } = Math;
const { smoothstep, lerp, clamp } = T.MathUtils;
export const LAVA = ['#665252', '#625459', '#7a6356', '#715754', '#635957', '#57484c', '#504650', '#483f46'];
export const MOJADA = ['#403647', '#352e3a', '#332f3a', '#272435', '#312b38', '#38313a'];
export const OCRE = ['#956e51', '#ae7950', '#8b634b', '#97604c', '#a9734e'];

/** Facetas planas con una sola textura de grano. Las piezas que responden
 * al puntero se agrupan aparte, por ejemplo el roque y el arco. */
export function colada(o: Obras) {
  const pos: number[] = [],
    rgb: number[] = [];
  const tinta = new T.Color(),
    { azar } = o.t;
  const tono = (paleta: string[]) => paleta[floor(azar() * paleta.length)];
  function cara(a: XYZ, b: XYZ, c: XYZ, color: string, luz = 1) {
    pos.push(...a, ...b, ...c);
    tinta.set(color).multiplyScalar(luz);
    for (let i = 0; i < 3; i++) rgb.push(tinta.r, tinta.g, tinta.b);
  }
  function paño(a: XYZ, b: XYZ, c: XYZ, d: XYZ, color: string, luz = 1) {
    cara(a, b, c, color, luz);
    cara(a, c, d, color, luz * (0.87 + 0.22 * azar()));
  }
  /** Sección irregular, ligera deriva de una tongada a otra y coronación
   * rota. Los prismas conservan los seis lados y las aristas verticales. */
  function bloque(x: number, z: number, y0: number, y1: number, w: number, d: number, paleta = LAVA, prisma = false) {
    const n = prisma ? 6 : 5 + floor(azar() * 3),
      giro = prisma ? Math.PI / 6 : azar() * 6.28,
      color = tono(paleta);
    const dx = prisma ? 0 : w * (azar() - 0.5) * 0.49,
      dz = prisma ? 0 : d * (azar() - 0.5) * 0.54;
    const base: XYZ[] = [],
      alto: XYZ[] = [];
    const h = min(1.23, y1 - y0);
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n + giro,
        r = prisma ? 1 : 0.818 + azar() * 0.354;
      const u = w * r * cos(a),
        v = d * r * sin(a),
        f = prisma ? 0.985 : 0.713 + 0.316 * azar();
      base.push([x + u, y0, z + v]);
      alto.push([x + dx + f * u, y1 - h * azar() * (prisma ? 0.071 : 0.412), z + dz + f * v]);
    }
    const p: XYZ = [x + dx, y1, z + dz];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      paño(base[i], alto[i], alto[j], base[j], color, 0.817 + 0.302 * azar());
      cara(p, alto[j], alto[i], color, 1.1 + 0.36 * azar());
    }
  }
  function fundir(nombre?: string, grano = 3.64) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    g.computeVertexNormals();
    const m = o.t.materiales.basalto.clone();
    m.side = T.DoubleSide;
    m.color.setRGB(0.922, 1.156, 1.546);
    m.vertexColors = true;
    const roca = o.t.superficie(g, m, 0, 0, 0, 1, 1, 1, grano);
    if (nombre) o.marcar(nombre, roca);
    else o.recortables.push(m);
    g.dispose();
    pos.length = rgb.length = 0;
    return roca;
  }
  return { cara, paño, bloque, fundir, tono };
}

export type Colada = ReturnType<typeof colada>;

function proximidad(x: number, z: number) {
  let dist = 1e4,
    techo = 1e4;
  for (const {
    r: [a, b, c, d],
    eje,
    y = 0,
    y2 = y,
  } of SUELOS) {
    const u = clamp(x, a, c),
      v = clamp(z, b, d);
    const paso = hypot(u - x, v - z);
    if (paso > 11) continue;
    dist = min(dist, paso);
    const f = eje === 'x' ? (u - a) / (c - a) : (v - b) / (d - b);
    techo = min(techo, lerp(y, y2, f) - 0.24 + max(0, paso - 0.94) * 1.57);
  }
  return { dist, techo };
}

/** Seis descansos tallados en el talud. Sobre las dos pozas se retira
 * el relieve para que el agua se meta debajo de los cantos. */
function ladera(x: number, z: number) {
  const sur = smoothstep(z, 5.5, 26.8);
  const borde =
    6.4 + 0.68 * cos(x * 0.628) + 0.398 * sin(x * 1.12) - 5.8 * smoothstep(x, 12.76, 21.5) - 4.5 * smoothstep(-x, 22.64, 29);
  const mar = smoothstep(z - borde, -1.47, 0.72);
  const lomo = 1.28 * sin(x * 0.32 + 0.55 * sin(0.72 * z)) + 0.94 * cos(z * 0.74 + x * 0.155) + 0.7 * cos(0.997 * x + z * 0.412);
  const lado = smoothstep(x, 9, 23);
  const lejos = 1 - smoothstep(z, 29, 53);
  const y = lerp(
    lerp(23.6 + 1.5 * lomo, 16.7, lejos),
    16.7 * sur + 2.6 * (1 - sur) + lomo + 0.94 * lado,
    1 - smoothstep(z, 23.1, 33),
  );
  const hueco = smoothstep(x, 12.9, 22.88) * (1 - smoothstep(x, 29, 43)) * (1 - smoothstep(z, 19.71, 23.4));
  const frente = lerp(-3.21, y + 5.38 * hueco * (1 - sur), mar);
  // Despejar el horizonte al norte del aparcamiento. La pista de asfalto
  // continúa en curva entre matos bajos detrás del murete del mirador.
  const recorte = smoothstep(x, 12, 19) * (1 - smoothstep(x, 38, 43)) * smoothstep(z, 12, 19) * (1 - smoothstep(z, 33, 39));
  return lerp(frente, ALTO - 0.647 + 0.096 * lomo, recorte);
}

export function malpais(o: Obras, l: Colada) {
  const { azar, pieza } = o.t;
  const malla: XYZ[][] = [];
  const ejes = (desde: number, n: number, paso: number) => [
    -91,
    -78,
    -66,
    -55,
    -49,
    -44,
    -41,
    -38,
    ...Array.from({ length: n }, (_, i) => desde + paso * i),
    42,
    46,
    53,
    61,
    72,
    87,
  ];
  const xs = ejes(-35, 92, 0.82),
    zs = [-16, -11, -7, -5, -3, ...Array.from({ length: 53 }, (_, i) => -1 + i * 0.747), 40, 45, 51, 60, 74, 89];
  for (let i = 0; i < zs.length; i++) {
    const fila: XYZ[] = [];
    malla.push(fila);
    for (let j = 0; j < xs.length; j++) {
      const z = zs[i] + 0.291 * (azar() - 0.5),
        x = xs[j] + 0.29 * (azar() - 0.5);
      const { techo } = proximidad(x, z);
      const suelo = ladera(x, z) + 0.49 * (azar() - 0.5);
      const y = min(techo, suelo);
      const p: XYZ = [x, y, z];
      fila.push(p);
      if (!i || !j) continue;
      const fila0 = malla[i - 1];
      l.paño(
        fila0[j - 1],
        fila[j - 1],
        p,
        fila0[j],
        l.tono(y < 0.3 ? MOJADA : y > 3.1 && y < 5.43 && azar() > 0.5 ? OCRE : LAVA),
      );
    }
  }
  const guija = new T.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 1390; i++) {
    const x = -39 + azar() * 83,
      z = -1.24 + 41.23 * azar();
    const y = ladera(x, z),
      { dist, techo } = proximidad(x, z);
    if (dist < 1.17 || y < -0.51 || techo < y - 1.6 || (x > 17 && z > 21 && z < 36)) continue;
    const r = min(0.24 + azar() ** 2 * 1.72, (dist - 0.47) * 0.56) * (x > 16 && z > 15 ? 0.496 : 1);
    const alto = min(techo, y + 0.37 * r);
    if (i % 3 === 0)
      l.bloque(
        x,
        z,
        alto - 1.82 * r - 0.54,
        alto + r * (0.82 + azar()),
        r,
        r * 0.813,
        y < 0.68 ? MOJADA : y > 4 && y < 6.57 ? OCRE : LAVA,
      );
    else pieza(guija, l.tono(LAVA), x, alto - 0.132, z, r, 0.747 * r, r * 0.83, 0.64 * azar(), 5 * azar(), 0.33 * azar());
  }
  // La alfombra de callaos oscuros a la izquierda de la escala.
  for (let i = 0; i < 357; i++) {
    const x = -29 + 41 * azar(),
      z = 6.303 + azar() * 2.9;
    const { dist, techo } = proximidad(x, z);
    const r = min(0.121 + 0.38 * azar(), dist - 0.34);
    if (r < 0.1) continue;
    pieza(
      guija,
      l.tono(i % 4 ? MOJADA : LAVA),
      x,
      min(techo, ladera(x, z)) + 0.028,
      z,
      r,
      0.73 * r,
      r * 1.13,
      0.3,
      4 * azar(),
      0.46,
    );
  }
  guija.dispose();
  for (let i = 0; i < 113; i++) {
    const x = -56 + 112 * azar();
    // Dejar la canal abierta al este de las columnas.
    if (x > -27 && x < 24) continue;
    const z = 2.44 - azar() * 12.7,
      w = 0.64 + azar() * 3.24;
    l.bloque(x, z, -2, max(-0.67, 3.21 + 5.912 * sin(0.42 * x) - abs(z) * 0.6), w, w * 0.995, MOJADA);
  }
  l.fundir();
  // El extremo alto y la curva de la carretera son un continuo.
  o.cal(26.6, ALTO - 1.43, 26.05, 16.91, 2.854, 10.83, '#83736a');
  o.cal(30.41, ALTO - 0.91, 26.77, 14.57, 1.847, 4.64, '#6d6364');
}

/** Cojines gris plata y hojas rojizas entre los callaos. Las hojas se
 * mueven con el viento del resto de la isla en un único lote animado. */
export function matos(o: Obras, l: Colada) {
  const {
    t: {
      formas: { esfera, caja },
      azar,
      pieza,
      fronda,
    },
  } = o;
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.085, 0, 0, 0.071, 0, 0.04, 0.019, 0.423, 0.157, -0.085, 0, 0, 0.019, 0.423, 0.157, -0.057, 0.325, 0.123],
      3,
    ),
  );
  g.setAttribute('flexion', new T.Float32BufferAttribute([0, 0, 0.52, 0, 0.52, 0.434], 1));
  g.computeVertexNormals();
  function mata(x: number, y: number, z: number, r: number, flor: boolean) {
    const tono = flor ? ['#91a74a', '#778f48', '#88a27d'] : ['#a4b586', '#b5bb87', '#70926f'];
    pieza(esfera, '#566644', x, y + 0.087 * r, z, r * 0.871, r * 0.434, r * 0.814);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.39,
        b = r * (i % 3 === 0 ? 0.282 : 0.616);
      const u = x + b * cos(a),
        v = z + b * sin(a);
      const h = y + (0.169 + 0.368 * azar()) * r;
      pieza(esfera, tono[i % 3], u, h, v, r * 0.516, r * 0.371, r * 0.493, 0.298, a, 0.234);
      if (i % 2 && r > 0.44) fronda(g, i === 5 ? '#d9b866' : '#a7c980', u, h + 0.084, v, a);
      if (flor && i % 2 === 0) pieza(esfera, i % 3 ? '#ffc348' : '#ec7346', u, h + 0.359 * r, v, 0.119 * r, 0.094 * r, 0.113 * r);
    }
  }
  for (let i = 0; i < 184; i++) {
    const x = -9 + azar() * 47,
      z = 6.9 + azar() * 24.67;
    const { dist, techo } = proximidad(x, z);
    if (dist < 1.46 || (x > 17 && z > 20.2)) continue;
    const y = ladera(x, z);
    if (y < 3 || y > techo + 0.136) continue;
    mata(x, y - 0.092, z, min(0.281 + 0.67 * azar(), (dist - 0.45) * 0.55), i % 4 === 0);
  }
  for (const [x, z, r] of [
    [17.23, 21.704, 0.472],
    [18.69, 21.32, 0.42],
    [21.074, 21.26, 0.39],
    [22.87, 20.86, 0.41],
    [24.39, 20.84, 0.32],
    [25.56, 21.12, 0.42],
    [28.1, 21.58, 0.22],
    [31.64, 22.48, 0.29],
    [28.856, 30.46, 0.538],
    [27.87, 30.01, 0.364],
    [23.36, 29.89, 0.598],
    [20.41, 30.21, 0.51],
    [18.19, 28.739, 0.258],
    [17.792, 27.47, 0.477],
    [18.39, 26.43, 0.234],
  ]) {
    mata(x, ALTO - 0.026, z, r, true);
  }
  // El mato y el cartel se distinguen desde el primer cambio de sentido.
  for (const [x, z, r] of [
    [0.35, 23.561, 0.918],
    [0.562, 22.941, 0.614],
    [0.46, 24.49, 0.769],
    [0.84, 22.166, 0.651],
    [0.616, 24.972, 0.523],
    [1.624, 25.946, 0.664],
  ]) {
    l.bloque(x, z, 7.44, 11.081, r + 0.162, r + 0.214, LAVA);
    mata(x, 10.884, z, r, z < 23);
  }
  g.dispose();
  for (let i = 0; i < 108; i++) {
    const x = 18.583 + azar() * 15.66,
      z = 21.11 + azar() * 9.92;
    if (x > 23 && z > 24.24 && z < 29.28) continue;
    const r = azar() * 0.125;
    pieza(esfera, i % 2 ? '#80685e' : '#c8af88', x, ALTO - 0.005, z, r, 0.025, r * 0.714, 0, i, 0.22);
  }
  // Terminar la curva con una cinta continua de firme entre las coladas.
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 0.5 * i) / 17;
    pieza(
      caja,
      '#6d6364',
      37.66 + 6.334 * sin(a),
      ALTO - 0.79 - i * 0.021,
      33.104 - 6.334 * cos(a),
      1.415,
      1.609,
      4.647,
      0,
      -a,
      0,
    );
  }
  for (let i = 0; i < 8; i++) {
    l.bloque(18.34 + i * 2.098, 31.315, ALTO - 0.938, ALTO + 0.169, 0.964, 0.384);
    if (i > 2) o.cal(18.2 + i * 2.026, ALTO + 0.006, 29.938, 0.06, 0.016, 2.411, '#dad1ad');
  }
  l.fundir();
}
