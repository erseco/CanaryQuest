/** Corte jugable del relieve. X recorre la cresta, Y apunta a la superficie.
 * El tamaño de los peces y las distancias se han adaptado al visor de Rizo. */
export type Agua = { x: number; y: number };
export type Perfil = [number, number][];
type Corte = { rocas: Perfil[]; ruta: Agua[]; envio: number };
const { cos, sin, exp, PI, hypot, min, max, atan2 } = Math;
export const RADIO = 0.516,
  ANCHO = 5.163,
  ALTO = 3.814;
export const corte = (n: number) => CORTES[n];
export const limite = (v: number, a: number, b: number) => min(b, max(a, v));
export const suave = (t: number) => {
  const a = limite(t, 0, 1);
  return a * a * (3 - 2 * a);
};
export const distancia = (a: Agua, b: Agua) => hypot(a.x - b.x, a.y - b.y);
export const rumbo = (a: Agua, b: Agua) => atan2(b.y - a.y, b.x - a.x);
export const giro = (a: number, b: number) => atan2(sin(b - a), cos(b - a));
const puntos = (...pares: [number, number][]) => pares.map(([x, y]) => ({ x, y }));
const CORTES: Corte[] = [
  {
    rocas: [
      [
        [0.17, -6.9],
        [0.62, -2.21],
        [1.39, 1.72],
        [2.28, 2.82],
        [3.14, 2.66],
        [4.32, 0.81],
        [5.48, -6.9],
      ],
      [
        [-8, -7],
        [-8, -3.26],
        [-6.12, -2.21],
        [-4.47, -3.55],
        [-3.97, -7],
      ],
      [
        [-2.63, -7],
        [-1.85, -3.34],
        [-0.81, -2.85],
        [0.82, -3.08],
        [2.12, -7],
      ],
    ],
    ruta: puntos([-4.39, 2.746], [-1.16, 1.18], [-3.48, -1.85]),
    envio: -0.47,
  },
  {
    rocas: [
      [
        [-8.75, -7],
        [-7.91, -0.43],
        [-4.68, 2.25],
        [-3.8, 2.01],
        [-3.01, 0.57],
        [-2.39, -1.09],
        [-1.69, -7],
      ],
      [
        [1.98, -7],
        [2.36, -1.08],
        [2.975, 0.91],
        [4.1, 1.85],
        [4.79, 1.53],
        [6.79, -0.67],
        [7.8, -7],
      ],
      [
        [-3.98, -7],
        [-2.808, -3.91],
        [-1.15, -3.551],
        [2.122, -3.73],
        [4.1, -7],
      ],
    ],
    ruta: puntos([-2.84, 3.407], [1.54, 2.413], [-1.38, -0.2], [0.14, -2.525]),
    envio: PI * 0.5,
  },
  {
    rocas: [
      [
        [-8.39, -7],
        [-7.535, -1.17],
        [-5.47, 1.513],
        [-4.08, 1.785],
        [-3.392, 1.18],
        [-2.41, -2.09],
        [-2.04, -7],
      ],
      [
        [4.16, -7],
        [4.126, -0.09],
        [4.877, 1.06],
        [6.127, 1.379],
        [7.52, 0.715],
        [9.81, -7],
      ],
      [
        [-5.52, -7],
        [-1.711, -4.24],
        [0.14, -3.56],
        [2.985, -3.68],
        [6.91, -5.517],
        [8.65, -7],
      ],
    ],
    ruta: puntos([-1.188, -2.815], [2.653, -2.167], [0.23, 0.264], [3.536, 2.4], [0.128, 3.228]),
    envio: -PI * 0.49,
  },
];
// La misma poligonal que forma el basalto sirve de límite. El borde
// más próximo deja deslizar la carcasa también en los vértices.
export function deslizar(n: number, p: Agua) {
  const x0 = p.x,
    y0 = p.y;
  for (let k = 0; k < 12; k++) {
    const a = p.x,
      b = p.y;
    p.x = limite(a, -ANCHO, ANCHO);
    p.y = limite(b, -ALTO, ALTO);
    for (const r of corte(n).rocas) {
      let mejor = Infinity,
        nx = 0,
        ny = 0,
        dentro = true;
      for (let i = 0; i < r.length; i++) {
        const [x, y] = r[i],
          [u, v] = r[(i + 1) % r.length];
        const dx = u - x,
          dy = v - y,
          xp = p.x - x,
          yp = p.y - y;
        if (dx * yp > dy * xp) dentro = false;
        const t = limite((xp * dx + yp * dy) / (dx * dx + dy * dy), 0, 1);
        const ax = xp - t * dx,
          ay = yp - t * dy,
          d = ax * ax + ay * ay;
        if (d >= mejor) continue;
        mejor = d;
        if (d < 1e-14) {
          nx = -dy / hypot(dx, dy);
          ny = dx / hypot(dx, dy);
        } else {
          nx = ax / Math.sqrt(d);
          ny = ay / Math.sqrt(d);
        }
      }
      const d = Math.sqrt(mejor);
      if (!dentro && d >= RADIO) continue;
      const salir = dentro && d >= 1e-7 ? -RADIO - d : RADIO - d;
      p.x += nx * salir;
      p.y += ny * salir;
      // Si el talud y el marco se tocan, desplaza la carcasa sobre la
      // tangente hasta el margen. Limitar solo X la encajaría en la roca.
      if (Math.abs(p.x) > ANCHO && ny > 0) {
        const borde = limite(p.x, -ANCHO, ANCHO);
        p.y += ((p.x - borde) * nx) / ny;
        p.x = borde;
      }
    }
    if (Math.abs(p.x - a) + Math.abs(p.y - b) < 1e-7) break;
  }
  return hypot(x0 - p.x, y0 - p.y) > 1e-5;
}
/** El modo por pasos parte del propio casco. Si otra cresta tapa el
 * remolino, busca un tramo horizontal de agua libre sobre ella. */
export function rodear(n: number, a: Agua, b: Agua): Agua[] {
  const escalas: Agua[] = [];
  const pasos = Math.ceil(distancia(a, b) / 0.045);
  for (let i = 1; i < pasos; i++) {
    const t = i / pasos;
    const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    if (!deslizar(n, p)) continue;
    const y = ALTO - 0.155;
    if (a.y < y) escalas.push({ x: a.x, y });
    if (b.y < y) escalas.push({ x: b.x, y });
    break;
  }
  return escalas;
}

/** Un hilo ascendente junto a la pared y remolinos cada vez más intensos.
 * El centro queda en calma. Las motas usan este mismo campo. */
export function corriente(n: number, x: number, y: number, t: number): Agua {
  const vel = 0.55 + n * 0.31;
  let vx = 0.29 * sin(y * 1.17 + t * 0.515) + 0.15 * cos(t * 0.85 + x * 0.22),
    vy = 0.21 * cos(x * 1.21 - t * 0.725) + (0.78 + n * 0.21) * exp(-((x - [0.4, -0.115, -1.925][n]) ** 2) * 0.992);
  const { ruta } = corte(n);
  for (let i = 1; i < ruta.length - 1; i++) {
    const dx = x - ruta[i].x,
      dy = y - ruta[i].y;
    const fuerza =
      (i % 2 === 1 ? 1 : -1) * vel * (1.938 + 0.18 * cos(t * 0.773 + i)) * exp(-0.444 * (dx * dx + dy * dy));
    vx -= dy * fuerza;
    vy += dx * fuerza;
  }
  return { x: vx, y: vy };
}

// El visor y los peces usan las mismas coordenadas. El cambio de rumbo
// del banco y la media vuelta del mero duran un instante tras cada lectura.
export const BOCA = { x: 1.482, y: -0.525 };
export function animal(zona: number, ecos: number, t: number, desde: number, reducido = false) {
  const u = reducido ? 0 : t;
  const k = reducido ? 1 : suave(desde / (zona === 1 ? 1.693 : 1.168));
  const transicion = (v: number[]) => {
    const i = min(v.length - 1, ecos);
    const previo = min(v.length - 1, max(0, ecos - 1));
    return (1 - k) * v[previo] + k * v[i];
  };
  if (zona === 0) {
    const estirar = transicion([0.453, 1.377]) + 0.076 * sin(u * 1.35);
    return {
      x: BOCA.x - estirar,
      y: BOCA.y + 0.165 + 0.258 * estirar + 0.067 * cos(u * 1.842),
      giro: PI + 0.2,
      inclina: -0.22,
    };
  }
  if (zona === 1) {
    const nado = !reducido && ecos >= 2 ? suave(desde - 1) : 0;
    return {
      x: transicion([-1.073, 1.039]) + 0.508 * sin(0.948 * u) + nado * 1.159 * cos(u * 0.882),
      y: transicion([0.182, 2.411]) + 0.198 * cos(1.536 * u) + nado * 0.438 * sin(u),
      giro: transicion([0, PI]) + 0.35 * sin(0.951 * u) + nado * 0.475 * sin((desde - 1) * 0.92),
      inclina: 0.132 * sin(u * 1.71) + (!reducido && ecos === 1 ? 0.456 * sin(PI * k) : 0),
    };
  }
  return {
    x: transicion([-0.452, 1.169, -0.35, 0.13]) + 0.654 * sin(u * 0.836),
    y: transicion([-0.791, 0.156, -1.188, 0.02]) + 0.285 * sin(u * 1.347 - 1.6),
    giro: transicion([PI - 0.23, 0.174, 0.338, PI - 0.64]) + 0.184 * sin(0.972 * u),
    inclina: 0.044 + 0.111 * cos(u * 0.934),
  };
}
export type Animal = ReturnType<typeof animal>;
export function lectura(zona: number, ecos: number, a: Animal) {
  if (zona !== 2) return { x: a.x, y: a.y };
  const dx = [1.161, 0.111, -1.186, 0][ecos];
  return { x: a.x + dx * cos(a.giro), y: a.y + dx * sin(a.inclina) + [0.026, 0.196, 0.035, 0][ecos] };
}
