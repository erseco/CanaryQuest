/** Juego de espejos de la maqueta de Guinea. Las coordenadas crecen
 * hacia la derecha y hacia el visitante. Los rumbos van en octavos. */
export type PuntoSol = { x: number; z: number };
export type Espejo = PuntoSol & { inicio: number; meta: number };
type Tablero = {
  sol: PuntoSol & { rumbo: number };
  espejos: Espejo[];
  laja: PuntoSol;
  huellas: PuntoSol[];
};

export const LAGARTO = 'lagarto-de-madera';
export const BORDE = 2.67;
export const TOPE = 1.87;

export const SOLANAS: Tablero[] = [
  {
    sol: { x: -2, z: 1, rumbo: 0 },
    espejos: [{ x: 0, z: 1, inicio: 2, meta: 3 }],
    laja: { x: 2, z: -1 }, huellas: [],
  },
  {
    sol: { x: 2, z: 2, rumbo: 4 },
    espejos: [{ x: 0, z: 2, inicio: 3, meta: 0 }, { x: -2, z: 0, inicio: 1, meta: 3 }],
    laja: { x: -2, z: 2 }, huellas: [{ x: -0.87, z: -1.32 }],
  },
  {
    sol: { x: -2, z: -2, rumbo: 2 },
    espejos: [
      { x: -2, z: 0, inicio: 0, meta: 1 }, { x: 0, z: 2, inicio: 1, meta: 3 },
      { x: 0, z: -1, inicio: 0, meta: 3 },
    ],
    laja: { x: 2, z: 1 }, huellas: [{ x: -1.01, z: -1.46 }, { x: 0.53, z: 0.14 }],
  },
  {
    sol: { x: -2, z: 2, rumbo: 6 },
    espejos: [
      { x: -2, z: 0, inicio: 1, meta: 3 }, { x: 0, z: 2, inicio: 0, meta: 3 },
      { x: 0, z: 0, inicio: 3, meta: 2 }, { x: 2, z: -2, inicio: 3, meta: 1 },
    ],
    laja: { x: -1, z: -2 }, huellas: [{ x: 1.21, z: -1.21 }, { x: -1.07, z: 1.35 }],
  },
];

const { PI, sin, cos, abs, atan2, hypot, min, max } = Math;
const ACOPLE = PI / 4;
const limitar = (a: number) => min(TOPE, max(-TOPE, a));
export const anguloEspejo = (giro: number) => (giro + 0.5) * ACOPLE;

type Destino = 'marco' | 'laja' | 'sol' | number;
export type Reflejo = PuntoSol & { fin: Destino };

/** La misma óptica traza el haz durante el arrastre y al caer en la
 * ranura. La cara del espejo mide una unidad. Un rayo inclinado puede
 * rozar su extremo sin pasar por el eje. */
export function reflejos(tablero: Tablero, giros: number[]) {
  const { sol, espejos, laja } = tablero;
  let x = sol.x, z = sol.z, a = sol.rumbo * ACOPLE;
  const camino: Reflejo[] = [];
  for (let paso = 0; paso < 12; paso++) {
    const dx = cos(a), dz = sin(a);
    let fin: Destino = 'marco';
    let d = min((BORDE - Math.sign(dx) * x) / abs(dx), (BORDE - Math.sign(dz) * z) / abs(dz));
    for (let i = 0; i < espejos.length; i++) {
      if (camino.at(-1)?.fin === i) continue;
      const ex = espejos[i].x - x, ez = espejos[i].z - z;
      const b = anguloEspejo(giros[i]), tx = cos(b), tz = sin(b);
      const cruz = dx * tz - dz * tx;
      if (abs(cruz) < 1e-8) continue;
      const h = (ex * tz - ez * tx) / cruz;
      if (h <= 0.0001 || h >= d || abs((ex * dz - ez * dx) / cruz) > 0.5) continue;
      d = h;
      fin = i;
    }
    for (const p of [laja, sol]) {
      const px = p.x - x, pz = p.z - z, h = px * dx + pz * dz;
      if (h <= 0.001 || h >= d || abs(px * dz - pz * dx) > 0.297) continue;
      d = h;
      fin = p === laja ? 'laja' : 'sol';
    }
    x += d * dx;
    z += d * dz;
    camino.push({ x, z, fin });
    if (typeof fin !== 'number') break;
    a = 2 * anguloEspejo(giros[fin]) - a;
  }
  return camino;
}

export function solesGuardados(dato: unknown) {
  return typeof dato === 'number' && Number.isInteger(dato) && dato > 0 && dato < SOLANAS.length ? dato : 0;
}

type Fase = 'espejos' | 'pisadas' | 'mirar';

export class Solana {
  readonly indice: number;
  readonly tablero: Tablero;
  readonly giros: number[];
  fase: Fase = 'espejos';
  pausado = false;
  elegido = 0;
  huella = 0;
  apertura = 0;
  mirada = 0;
  paso = 0;
  marcha = 0;
  x: number;
  z: number;
  angulo: number;
  destino?: PuntoSol;

  tranquilo: boolean;

  constructor(ganados = 0, tranquilo = false) {
    this.tranquilo = tranquilo;
    this.indice = solesGuardados(ganados);
    this.tablero = SOLANAS[this.indice];
    this.giros = this.tablero.espejos.map(e => e.inicio);
    const nido = SOLANAS[this.indice - 1]?.laja ?? { x: 1.45, z: 1.94 };
    this.x = nido.x * 0.872;
    this.z = nido.z * 0.872;
    this.angulo = nido.x < 0 ? PI : 0;
  }
  get objetivo() {
    return this.tablero.huellas[this.huella] ?? this.tablero.laja;
  }
  get fin() {
    return this.fase === 'mirar' && this.indice === SOLANAS.length - 1;
  }
  get ganados() {
    return this.indice + Number(this.fase === 'mirar');
  }

  cambiar(sentido: number) {
    if (this.pausado || this.fase !== 'espejos') return;
    const n = this.giros.length;
    this.elegido = (this.elegido + n + Math.sign(sentido)) % n;
  }

  girar(i: number, muescas: number) {
    if (this.pausado || this.fase !== 'espejos' || this.giros[i] === undefined || !Number.isInteger(muescas)) return;
    this.elegido = i;
    this.giros[i] += muescas;
    if (reflejos(this.tablero, this.giros).at(-1)?.fin !== 'laja') return;
    this.fase = 'pisadas';
    if (this.tranquilo) this.apertura = 1;
  }

  /** Cada pulsación acerca un espejo una muesca o sigue un rastro. */
  ayudar() {
    if (this.pausado || this.fase === 'mirar') return;
    if (this.fase === 'pisadas') {
      this.irA(this.objetivo);
      return;
    }
    for (const [i, e] of this.tablero.espejos.entries()) {
      const faltan = ((e.meta - this.giros[i]) % 4 + 4) % 4;
      if (faltan) {
        this.girar(i, faltan === 3 ? -1 : 1);
        break;
      }
    }
  }

  irA(p: PuntoSol) {
    if (this.pausado || this.fase !== 'pisadas') return;
    this.destino = { x: limitar(p.x), z: limitar(p.z) };
    if (this.tranquilo) {
      this.angulo = atan2(this.destino.z - this.z, this.destino.x - this.x);
      this.x = this.destino.x;
      this.z = this.destino.z;
      this.parar();
      this.detectar();
    }
  }

  parar() {
    this.destino = undefined;
    this.marcha = 0;
  }

  pausa() {
    if (this.fase === 'mirar') return;
    this.pausado = !this.pausado;
    this.parar();
  }

  ritmo(tranquilo: boolean) {
    this.parar();
    this.tranquilo = tranquilo;
    if (tranquilo && this.fase !== 'espejos') this.apertura = 1;
    if (tranquilo && this.fase === 'mirar') this.mirada = 1;
  }

  private detectar() {
    const { x, z } = this.objetivo;
    if (hypot(this.x - limitar(x), this.z - limitar(z)) > 0.386) return;
    if (this.huella < this.tablero.huellas.length) {
      this.huella++;
      return;
    }
    this.fase = 'mirar';
    this.parar();
    if (this.tranquilo) this.mirada = 1;
  }

  avanzar(dt: number, dx = 0, dz = 0) {
    if (this.pausado || this.fase === 'espejos' || this.tranquilo) return;
    dt = max(0, min(dt, 0.1));
    if (this.fase === 'mirar') {
      this.mirada = min(1, this.mirada + dt * 1.441);
      return;
    }
    this.apertura = min(1, this.apertura + dt * 1.52);
    if (this.apertura < 1) return;
    if (dx || dz) this.destino = undefined;
    const a = this.destino ? this.destino.x - this.x : dx;
    const b = this.destino ? this.destino.z - this.z : dz;
    const d = hypot(a, b);
    if (d < 0.0001) {
      this.parar();
      return;
    }
    // El morro se adelanta. Las patas no acumulan pasos contra el marco.
    const delta = atan2(sin(atan2(b, a) - this.angulo), cos(atan2(b, a) - this.angulo));
    const giro = max(-dt * 10, min(dt * 10, delta));
    this.angulo += giro;
    const avance = min(this.destino ? d : Infinity, dt * 2.45 * max(0, cos(delta - giro)));
    const x = limitar(this.x + avance * a / d), z = limitar(this.z + avance * b / d);
    const mov = hypot(this.x - x, this.z - z) + abs(giro) * 0.108;
    if (mov < 1e-8) {
      this.marcha = 0;
      return;
    }
    this.marcha = min(1, mov / (1.53 * dt));
    this.paso += mov * 24.9;
    this.x = x;
    this.z = z;
    this.detectar();
  }
}
