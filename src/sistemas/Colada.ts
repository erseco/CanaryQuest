/** Juego inventado para los lavaderos. Medidas locales sobre la tela,
 * con el borde de Lola al norte. Los nudos frenan igual en ambos modos. */
export const PANUELO = 'panuelo-de-las-dos-coladas';
export const ANCHO = 1.475, FONDO = 1.57, RADIO = 0.091, CORDON = 0.044;
export interface PuntoPano { x: number; z: number }
export const OJALES = [
  { x: -0.21, z: -0.555 },
  { x: -0.715, z: 0.548 },
  { x: 0.384, z: 0.618 },
];
export const POZO = { x: 1.091, z: -1.174 };
export const NUDOS = [
  [{ x: -0.975, z: -0.015 }, { x: -0.422, z: 0.026 }],
  [{ x: -0.177, z: 0.893 }, { x: -0.099, z: 0.339 }],
  [{ x: 0.153, z: 0.16 }, { x: 0.864, z: 0.125 }],
  [{ x: 0.811, z: -0.358 }, { x: 0.913, z: -0.806 }],
];
const { min, max, abs, sin, cos, hypot, exp, sign, ceil } = Math;
const TOPE_X = ANCHO - RADIO - 0.063, TOPE_Z = FONDO - RADIO - 0.063;
const distancia = (a: PuntoPano, b: PuntoPano) => hypot(a.x - b.x, a.z - b.z);
const CONTACTO = CORDON + RADIO, PASO = 0.261;
const SALIDA = { x: 0, z: 1.258 };

export function puntadasValidas(dato: unknown): number[] {
  return Array.isArray(dato) ? [...new Set(dato.filter(i => Number.isInteger(i) && i >= 0 && i < OJALES.length))] : [];
}

function proyeccion(p: PuntoPano, a: PuntoPano, b: PuntoPano) {
  const x = b.x - a.x, z = b.z - a.z;
  const u = min(1, max(0, ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1)));
  return { x: a.x + x * u, z: a.z + z * u };
}

function lado(p: PuntoPano, a: PuntoPano, b: PuntoPano) {
  return (b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x);
}

function libre(a: PuntoPano, b: PuntoPano) {
  return NUDOS.every(([c, d]) => {
    if (lado(a, c, d) * lado(b, c, d) < 0 && lado(c, a, b) * lado(d, a, b) < 0) return false;
    return min(distancia(a, proyeccion(a, c, d)), distancia(b, proyeccion(b, c, d)),
      distancia(c, proyeccion(c, a, b)), distancia(d, proyeccion(d, a, b))) >= CONTACTO - 1e-8;
  });
}

// Pasos de ayuda con un solo botón. Buscar primero el ojal de camino
// más corto, rodeando el extremo de cada cordón sin atravesar el relieve.
const PASOS = [
  [-1.2, -0.26], [-1.22, 0], [-0.232, 0.035], [-0.38, 0.24], [0.063, -0.06], [0.14, 0.383],
  [-0.39, 1.025], [-0.166, 1.12], [0.056, 1.031], [1.124, 0.113], [0.798, -0.117],
  [0.579, -0.353], [1.057, -0.382], [0.682, -0.913], [0.966, -1.019], [1.177, -0.839],
].map(([x, z]) => ({ x, z }));

function haciaOjal(p: PuntoPano, pendientes: PuntoPano[]) {
  // En coma flotante la última fracción de un paso puede quedar a unas
  // millonésimas del desvío que ya se ha alcanzado.
  const nodos = [p, ...pendientes, ...PASOS.filter(q => distancia(p, q) > 1e-6)];
  const coste = nodos.map(() => Infinity), visto = new Set<number>();
  const primero: PuntoPano[] = [];
  coste[0] = 0;
  for (;;) {
    let n = -1;
    for (let i = 0; i < coste.length; i++)
      if (!visto.has(i) && coste[i] < (coste[n] ?? Infinity)) n = i;
    if (n < 0) return;
    if (n && n <= pendientes.length) return primero[n];
    visto.add(n);
    for (let i = 1; i < nodos.length; i++) {
      const d = coste[n] + distancia(nodos[n], nodos[i]);
      if (visto.has(i) || d >= coste[i] || !libre(nodos[n], nodos[i])) continue;
      coste[i] = d;
      primero[i] = n ? primero[n] : nodos[i];
    }
  }
}

export class Colada {
  readonly puntadas: number[];
  x: number;
  z: number;
  vx = 0;
  vz = 0;
  inclinacionX = 0;
  inclinacionZ = 0;
  tiempo = 0;
  golpe = 0;
  fin = false;
  pausado = false;
  tranquilo: boolean;

  constructor(guardadas: unknown, tranquilo = false) {
    this.puntadas = puntadasValidas(guardadas);
    const desde = OJALES[this.puntadas[this.puntadas.length - 1]] ?? SALIDA;
    this.x = desde.x;
    this.z = desde.z;
    this.tranquilo = tranquilo;
  }

  get alPozo() { return this.puntadas.length === OJALES.length; }

  pausa() {
    if (!this.fin) this.pausado = !this.pausado;
  }

  ritmo(tranquilo: boolean) {
    this.tranquilo = tranquilo;
    this.parar();
  }

  private parar() {
    this.vx = this.vz = this.inclinacionX = this.inclinacionZ = 0;
  }

  private rodar(dx: number, dz: number) {
    this.x += dx;
    this.z += dz;
    if (abs(this.x) > TOPE_X) {
      this.x = sign(this.x) * TOPE_X;
      this.golpe = max(this.golpe, abs(this.vx));
      this.vx *= -0.43;
    }
    if (abs(this.z) > TOPE_Z) {
      this.z = sign(this.z) * TOPE_Z;
      this.golpe = max(this.golpe, abs(this.vz));
      this.vz *= -0.43;
    }
    for (const [a, b] of NUDOS) {
      const punto = proyeccion(this, a, b);
      const d = distancia(this, punto);
      if (d >= CONTACTO) continue;
      const nx = (this.x - punto.x) / d, nz = (this.z - punto.z) / d;
      this.x += nx * (CONTACTO - d);
      this.z += nz * (CONTACTO - d);
      const v = min(0, nx * this.vx + nz * this.vz);
      this.golpe = max(this.golpe, -v);
      this.vx -= 1.38 * v * nx;
      this.vz -= 1.38 * v * nz;
    }
    if (this.alPozo && distancia(this, POZO) <= 0.152) {
      this.x = POZO.x;
      this.z = POZO.z;
      this.parar();
      this.fin = true;
    } else {
      const i = OJALES.findIndex(p => distancia(this, p) <= 0.177);
      if (i !== -1 && !this.puntadas.includes(i)) this.puntadas.push(i);
    }
  }

  paso(x: number, z: number) {
    if (this.fin || this.pausado) return;
    const d = hypot(x, z);
    if (!Number.isFinite(d) || !d) return;
    this.parar();
    // El desplazamiento completo podría saltarse el cordón de una vez.
    const n = 12, f = min(d, PASO) / (n * d);
    for (let i = 0; i < n && !this.fin; i++) this.rodar(f * x, f * z);
  }

  ayudar() {
    if (this.fin || this.pausado) return;
    const meta = haciaOjal(this, this.alPozo ? [POZO] : OJALES.filter((_, i) => !this.puntadas.includes(i)));
    if (meta) this.paso(meta.x - this.x, meta.z - this.z);
  }

  avanzar(dt: number, dx: number, dz: number) {
    if (this.fin || this.pausado || this.tranquilo || !(dt > 0) || !Number.isFinite(dt + dx + dz)) return;
    this.golpe = 0;
    const d = max(1, hypot(dx, dz));
    const s = min(dt, 0.1), n = ceil(s * 120), h = s / n;
    const respuesta = 1 - exp(-h * 13);
    for (let i = 0; i < n && !this.fin; i++) {
      this.tiempo += h;
      this.inclinacionX += (dx / d - this.inclinacionX) * respuesta;
      this.inclinacionZ += (dz / d - this.inclinacionZ) * respuesta;
      const viento = 0.73 * sin(this.tiempo * 2.4) * cos(this.tiempo * 0.93);
      // El viento solo empuja cuando se levanta la tela. Al soltar,
      // la canica se asienta en el hueco que deja su propio peso.
      const entrada = min(1, hypot(dx, dz));
      const roce = exp(-(7.4 - entrada * 4.26) * h);
      this.vx = roce * (this.vx + h * (6.59 * this.inclinacionX + viento * entrada));
      this.vz = roce * (this.vz + h * (6.59 * this.inclinacionZ - 0.38 * viento * entrada));
      this.rodar(this.vx * h, this.vz * h);
    }
  }
}
