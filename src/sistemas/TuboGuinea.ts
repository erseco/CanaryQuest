/** Visita con guía por el tubo de Guinea. La distancia s crece hacia el
 * jameo. La planta y el perfil son una interpretación a escala de juego. */
export const LAMINA = 'lamina-del-jameo';
export const PARADAS = [
  { s: 3.64, nombre: 'gotas', puntos: 3 },
  { s: 9.84, nombre: 'burbuja', puntos: 5 },
  { s: 16.91, nombre: 'raices', puntos: 4 },
  { s: 23.61, nombre: 'higuera', puntos: 3 },
] as const;
export type PuntoTubo = { x: number; s: number };
export type Luz = { x: number; y: number };
export type Visor = { w: number; h: number; marcas: Luz[] };
export const PASILLO = 0.608;

const { abs, sin, cos, hypot, min, max, atan2 } = Math;
const limite = (x: number, a: number, b: number) => min(b, max(a, x));
export const ejeTubo = (s: number) => 0.41 * sin(s * 0.517) + 0.177 * cos(s * 0.723 - 0.7);
export const cotaTubo = (s: number) => 0.127 * cos(s * 0.279) - 0.109 * sin(s * 0.431);

export function galeriasGuardadas(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < PARADAS.length ? n : 0;
}

/** Medimos el haz en píxeles de pantalla. Se puede barrer un arco de
 * varios puntos sin perder los que caen entre dos eventos del dedo. */
export function cruzarLuz(a: Luz, b: Luz, punto: Luz, visor: Visor) {
  const x = (punto.x - a.x) * visor.w * 0.5, y = (punto.y - a.y) * visor.h * 0.5;
  const dx = (b.x - a.x) * visor.w * 0.5, dy = (b.y - a.y) * visor.h * 0.5;
  const t = limite((x * dx + y * dy) / (dx * dx + dy * dy || 1), 0, 1);
  const radio = max(24, min(visor.w, visor.h) * 0.079);
  return hypot(x - dx * t, y - dy * t) <= radio ? t : undefined;
}

export class TuboGuinea {
  indice: number;
  s: number;
  x = -0.209;
  angulo = 0;
  pasos = 0;
  marcha = 0;
  luz: Luz = { x: 0, y: 0 };
  visto = 0;
  enfoque = 0;
  pausado = false;
  tranquilo: boolean;
  destino?: PuntoTubo;
  estoy: 'camino' | 'luz' | 'relato' = 'camino';

  constructor(ganadas = 0, tranquilo = false) {
    this.indice = galeriasGuardadas(ganadas);
    this.s = PARADAS[this.indice - 1]?.s ?? 0;
    this.tranquilo = tranquilo;
  }

  get parada() { return PARADAS[this.indice]; }
  get ganadas() { return this.indice + Number(this.estoy === 'relato'); }
  get fin() { return this.ganadas === PARADAS.length; }
  get conLuz() { return this.estoy === 'luz' && this.enfoque === 1; }

  parar() {
    this.destino = undefined;
    this.marcha = 0;
  }

  pausa() {
    if (this.estoy === 'relato') return;
    this.parar();
    this.pausado = !this.pausado;
  }

  ritmo(tranquilo: boolean) {
    this.parar();
    this.tranquilo = tranquilo;
    if (tranquilo) this.enfoque = this.estoy === 'camino' ? 0 : 1;
  }

  seguir() {
    if (this.pausado || this.fin || this.estoy !== 'relato') return;
    this.estoy = 'camino';
    this.indice++;
    this.visto = 0;
    this.angulo = 0;
    this.luz = { x: 0, y: 0 };
    if (this.tranquilo) this.enfoque = 0;
  }

  irA(p: PuntoTubo) {
    if (this.pausado || this.estoy !== 'camino') return;
    const destino = { x: limite(p.x, -PASILLO, PASILLO), s: limite(p.s, 0, this.parada.s) };
    if (this.tranquilo) {
      this.mover(destino.x, destino.s, 0);
      this.parar();
    } else this.destino = destino;
  }

  ayudar(visor: Visor) {
    if (this.pausado || this.estoy === 'relato') return;
    if (this.estoy === 'camino') {
      this.irA({ s: this.tranquilo ? this.s + 1.641 : this.parada.s, x: -0.209 });
    } else if (this.conLuz && visor.marcas[this.visto]) this.alumbrar(visor.marcas[this.visto], visor);
  }

  alumbrar(p: Luz, visor: Visor, arrastrar = false) {
    if (this.pausado || !this.conLuz) return;
    const a = arrastrar ? this.luz : p;
    const b = { x: limite(p.x, -1, 1), y: limite(p.y, -1, 1) };
    this.luz = b;
    let anterior = -1;
    while (this.visto < this.parada.puntos && visor.marcas[this.visto]) {
      const t = cruzarLuz(a, b, visor.marcas[this.visto], visor);
      if (t === undefined || t < anterior || !arrastrar && anterior >= 0) break;
      anterior = t;
      this.visto++;
    }
    if (this.visto === this.parada.puntos) {
      this.luz = visor.marcas[this.visto - 1];
      this.estoy = 'relato';
      this.parar();
    }
  }

  private mover(x: number, s: number, dt: number) {
    const dx = x - this.x + ejeTubo(s) - ejeTubo(this.s), ds = s - this.s;
    const d = hypot(dx, ds);
    this.pasos += d * 4.395;
    this.marcha = dt > 0 ? min(1, d / (dt * 2.21)) : 0;
    if (d > 0.00001) {
      const delta = atan2(dx, ds) - this.angulo;
      this.angulo += atan2(sin(delta), cos(delta)) * (dt ? 1 - Math.exp(-13 * dt) : 1);
    }
    this.x = x;
    this.s = s;
    if (this.s < this.parada.s - 0.003) return;
    this.s = this.parada.s;
    this.estoy = 'luz';
    this.parar();
    if (this.tranquilo) this.enfoque = 1;
  }

  avanzar(dt: number, dx = 0, ds = 0) {
    if (this.pausado || this.tranquilo || this.estoy === 'relato') return;
    dt = limite(dt, 0, 0.1);
    if (this.estoy === 'luz') {
      this.enfoque = min(1, this.enfoque + dt * 1.376);
      return;
    }
    this.enfoque = max(0, this.enfoque - dt * 1.91);
    if (this.enfoque > 0) return;
    if (dx || ds) this.destino = undefined;
    const x = this.destino ? this.destino.x - this.x : dx;
    const s = this.destino ? this.destino.s - this.s : ds;
    const d = hypot(x, s);
    if (d < 0.0001) {
      this.parar();
      return;
    }
    const paso = min(this.destino ? 1 : Infinity, dt * 2.645 / d);
    this.mover(limite(this.x + x * paso, -PASILLO, PASILLO), limite(this.s + s * paso, 0, this.parada.s), dt);
    if (this.destino && abs(this.destino.s - this.s) + abs(this.destino.x - this.x) < 0.0001) this.parar();
  }
}
