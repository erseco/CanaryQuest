export type PuntoSol = { x: number; z: number };
type Plataforma = [izquierda: number, arriba: number, derecha: number, abajo: number, llave?: number];
export type Campana = PuntoSol & { eco?: boolean; llama?: PuntoSol };
type Carbon = { a: PuntoSol; b: PuntoSol; periodo: number; fase: number };
type Galeria = { salida: PuntoSol; entrada: PuntoSol; suelo: Plataforma[]; campanas: Campana[]; carbones: Carbon[] };
export const SOL = 'sol-de-madera';
export const ANCHO = 13;
export const FONDO = 9;
export const ALCANCE = 3.721;
export const RADIO = 0.259;

/** Cada rectángulo representa el centro de las losas de las dos esquinas.
 * Los puentes tienen un diente de bronce con el número de la campana que los levanta. */
export const GALERIAS: Galeria[] = [
  {
    entrada: { x: 3, z: 7 },
    salida: { x: 10, z: 1 },
    suelo: [
      [1, 6, 3, 7],
      [1, 5, 2, 5],
      [2, 3, 3, 4, 0],
      [2, 1, 4, 2],
      [4, 3, 4, 3],
      [5, 2, 7, 2, 1],
      [8, 2, 8, 6],
      [9, 4, 10, 6],
      [9, 2, 9, 3, 2],
      [10, 1, 11, 2],
    ],
    campanas: [
      { x: 6, z: 7 },
      { x: 0, z: 1 },
      { x: 12, z: 5 },
    ],
    carbones: [{ a: { x: 8, z: 2 }, b: { x: 8, z: 5.86 }, periodo: 4.758, fase: 0.61 }],
  },
  {
    entrada: { x: 10, z: 7 },
    salida: { x: 2, z: 1 },
    suelo: [
      [9, 6, 11, 7],
      [10, 5, 11, 5],
      [10, 3, 10, 4, 0],
      [8, 1, 11, 2],
      [8, 3, 9, 3],
      [6, 3, 7, 3, 1],
      [4, 3, 5, 6],
      [2, 5, 3, 7],
      [6, 5, 6, 6],
      [2, 2, 2, 4, 2],
      [1, 1, 3, 1],
    ],
    campanas: [
      { x: 7, z: 7, eco: true },
      { x: 6, z: 1, eco: true },
      { x: 0, z: 6, eco: true },
    ],
    carbones: [
      { a: { x: 8, z: 2 }, b: { x: 11, z: 2 }, periodo: 3.794, fase: 0.03 },
      { a: { x: 4, z: 3 }, b: { x: 4, z: 6 }, periodo: 4.618, fase: 0.57 },
    ],
  },
  {
    entrada: { x: 1, z: 4 },
    salida: { x: 11, z: 1 },
    suelo: [
      [1, 3, 2, 6],
      [3, 4, 4, 5],
      [3, 6, 3, 7, 0],
      [4, 7, 6, 7],
      [5, 6, 7, 6],
      [5, 5, 5, 5],
      [6, 5, 7, 5],
      [8, 6, 9, 6, 1],
      [10, 4, 11, 7],
      [9, 4, 9, 5],
      [10, 2, 10, 3, 2],
      [9, 1, 11, 1],
    ],
    campanas: [
      { x: 3, z: 1, llama: { x: 3, z: 2.326 } },
      { x: 5.857, z: 1.322, llama: { x: 5.974, z: 3.213 } },
      { x: 7, z: 3, llama: { x: 8.327, z: 3.884 } },
    ],
    carbones: [
      { a: { x: 1, z: 4 }, b: { x: 4, z: 4 }, periodo: 4.273, fase: 0.55 },
      { a: { x: 6, z: 5 }, b: { x: 6, z: 7 }, periodo: 3.623, fase: 0.91 },
      { a: { x: 9, z: 5 }, b: { x: 11, z: 5 }, periodo: 3.831, fase: 0.217 },
    ],
  },
];
export const dSol = (a: PuntoSol, b: PuntoSol) => Math.hypot(a.x - b.x, a.z - b.z);
export const casillaSol = (p: PuntoSol) => Math.round(p.z) * ANCHO + Math.round(p.x);
export const puntoSol = (n: number) => ({ x: n % ANCHO, z: Math.floor(n / ANCHO) });
export const claveSol = (i: number) => 1 << i;
export const metaSol = (sala: number) => claveSol(GALERIAS[sala].campanas.length) - 1;
export const sustrato = GALERIAS.map(s => {
  const t = new Int8Array(ANCHO * FONDO).fill(-2);
  for (const [x0, z0, x1, z1, l = -1] of s.suelo)
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) t[z * ANCHO + x] = l;
  return t;
});
export function enPie(sala: number, luces: number, x: number, z: number) {
  if (x < -0.5 || z < -0.5 || x >= ANCHO - 0.5 || z >= FONDO - 0.5) return false;
  const k = sustrato[sala][Math.round(x) + ANCHO * Math.round(z)];
  return k === -1 || (k >= 0 && (luces & claveSol(k)) !== 0);
}
export function cabeSol(sala: number, luces: number, x: number, z: number) {
  return (
    enPie(sala, luces, x - RADIO, z - RADIO) &&
    enPie(sala, luces, x + RADIO, z - RADIO) &&
    enPie(sala, luces, x - RADIO, z + RADIO) &&
    enPie(sala, luces, x + RADIO, z + RADIO)
  );
}

/** Los cuatro vértices del apoyo cambian de losa solo al cruzar
 * una junta. Comprobar cada intervalo evita atajos por las esquinas. */
export function rectaSol(sala: number, luces: number, a: PuntoSol, b: PuntoSol) {
  const ts = [0, 1];
  function cortes(u: number, v: number) {
    if (Math.abs(u - v) < 1e-8) return;
    for (let k = Math.floor(Math.min(u, v)) - 1; k < Math.ceil(Math.max(u, v)) + 1; k++) {
      for (const signo of [-1, 1]) {
        const t = (k + 0.5 + signo * RADIO - u) / (v - u);
        if (t > 0 && t < 1) ts.push(t);
      }
    }
  }
  cortes(a.x, b.x);
  cortes(a.z, b.z);
  ts.sort((a, b) => a - b);
  for (let i = 1; i < ts.length; i++) {
    const t = (ts[i] + ts[i - 1]) * 0.5;
    if (!cabeSol(sala, luces, a.x + t * (b.x - a.x), a.z + t * (b.z - a.z))) return false;
  }
  return cabeSol(sala, luces, b.x, b.z);
}
function accesibles(sala: number, luces: number, desde: PuntoSol) {
  const inicial = casillaSol(desde),
    lista = [inicial];
  const padres = new Int16Array(ANCHO * FONDO).fill(-1);
  padres[inicial] = inicial;
  for (let i = 0; i < lista.length; i++) {
    const n = lista[i];
    for (const v of [n - ANCHO, n + ANCHO, n - 1, n + 1]) {
      if (padres[v] !== -1) continue;
      const p = puntoSol(v);
      if (Math.abs(p.x - (n % ANCHO)) > 1 || !enPie(sala, luces, p.x, p.z)) continue;
      padres[v] = n;
      lista.push(v);
    }
  }
  return { lista, padres };
}
/** Un toque fuera del borde va al centro de la losa más cercana. */
export function rutaSol(sala: number, luces: number, desde: PuntoSol, hasta: PuntoSol): PuntoSol[] {
  const { lista, padres } = accesibles(sala, luces, desde);
  let n = lista[0],
    dist = Infinity;
  for (const k of lista) {
    const d = dSol(hasta, puntoSol(k));
    if (d < dist) {
      dist = d;
      n = k;
    }
  }
  const final = casillaSol(hasta) === n && cabeSol(sala, luces, hasta.x, hasta.z) ? hasta : puntoSol(n);
  if (rectaSol(sala, luces, desde, final)) return [final];
  const pasos = [final];
  while (n !== padres[n]) {
    pasos.push(puntoSol(n));
    n = padres[n];
  }
  pasos.push(puntoSol(n));
  const ruta: PuntoSol[] = [];
  let actual = desde;
  while (pasos.length) {
    const k = pasos.findIndex(p => rectaSol(sala, luces, actual, p));
    actual = pasos[k < 0 ? pasos.length - 1 : k];
    ruta.push(actual);
    pasos.length = k < 0 ? pasos.length - 1 : k;
  }
  return ruta;
}
export function aTiro(desde: PuntoSol, c: Campana) {
  const d = dSol(desde, c);
  if (d > ALCANCE + 0.014) return false;
  if (!c.llama) return true;
  const dx = c.x - desde.x,
    dz = c.z - desde.z;
  const u = ((c.llama.x - desde.x) * dx + (c.llama.z - desde.z) * dz) / (d * d || 1);
  return u > 0 && u < 1 && dSol(c.llama, { x: desde.x + dx * u, z: desde.z + dz * u }) <= 0.402;
}

/** Para la ayuda se busca un lanzamiento real alcanzable desde la
 * orilla actual. El propio disco debe completar la jugada. */
export function pistaSol(sala: number, luces: number, desde: PuntoSol) {
  const s = GALERIAS[sala];
  if (luces === metaSol(sala)) {
    return { indice: -1, punto: s.salida, camino: rutaSol(sala, luces, desde, s.salida) };
  }
  const { lista } = accesibles(sala, luces, desde);
  for (const p of [desde, ...lista.map(puntoSol)]) {
    const indice = s.campanas.findIndex((c, i) => !(luces & claveSol(i)) && aTiro(p, c));
    if (indice !== -1) return { indice, punto: p, camino: dSol(desde, p) < 0.005 ? [] : rutaSol(sala, luces, desde, p) };
  }
  return null;
}
export type HuellaSol = { sala: number; luces: number; celda: number };
export function recuperarSol(dato: unknown): HuellaSol | undefined {
  if (!dato || typeof dato !== 'object') return;
  const { sala, luces, celda } = dato as HuellaSol;
  if (!Number.isInteger(sala) || sala < 0 || sala >= GALERIAS.length) return;
  if (!Number.isInteger(luces) || luces < 0 || luces > metaSol(sala)) return;
  const entrada = GALERIAS[sala].entrada;
  const posicion =
    Number.isInteger(celda) && accesibles(sala, luces, entrada).lista.includes(celda) ? celda : casillaSol(entrada);
  return { sala, luces, celda: posicion };
}
