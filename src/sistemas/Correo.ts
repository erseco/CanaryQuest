/** Juego de la sala de máquinas. Los números son muescas del juguete.
 * El puente pide una marcha y la palanca devuelve la confirmación.
 * El tramo en curso solo se guarda al llegar a la señal siguiente. */
export const CAMPANA = 'campana-del-correillo';
export const PASO_MANDO = Math.PI / 6;
export const ORDENES = [
  { marcha: 3, duracion: 3.64, velocidad: 4.82 },
  { marcha: 2, duracion: 3.55, velocidad: 3.12 },
  { marcha: 1, duracion: 3.68, velocidad: 1.48 },
  { marcha: -1, duracion: 2.67, velocidad: -0.74 },
  { marcha: 0, duracion: 1.88, velocidad: 0 },
] as const;
export type FaseCorreo = 'orden' | 'marcha' | 'ancla' | 'encuentro' | 'fin';
const { min, max, abs, atan2, round, sign } = Math;
const INSTANTE = 2.17;
const VELOCIDAD = [0, ...ORDENES.map(o => o.velocidad)];
const SALIDA = [0];
for (const [i, tramo] of ORDENES.entries())
  SALIDA.push(SALIDA[i] + (VELOCIDAD[i] + tramo.velocidad) * 0.5 * tramo.duracion);
export const FONDEADERO = SALIDA[ORDENES.length];
export const VUELTAS = 3;

export function ordenesCumplidas(valor: unknown) {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0 && valor <= ORDENES.length ? valor : 0;
}

/** Ángulo desde la vertical, positivo hacia avante. El semicírculo
 * inferior y el eje de la palanca no dan órdenes accidentales. */
export function muesca(x: number, y: number) {
  const d = Math.hypot(x, y);
  if (!Number.isFinite(d) || d < 0.215 || d > 1.427 || y > 0.241) return;
  // Bajo el eje solo se admite media muesca de margen junto a los dos
  // extremos. Un arrastre vertical por el centro no cambia de marcha.
  if (y > d * Math.sin(PASO_MANDO / 2)) return;
  return max(-3, min(3, round(atan2(x, -y) / PASO_MANDO))) || 0;
}

export class Correo {
  cumplidas: number;
  fase: FaseCorreo;
  tranquilo: boolean;
  pausado = false;
  palanca: number;
  volante: number;
  aguja: number;
  tiempo = 0;
  vueltas = 0;
  cadena = 0;
  seguidas = 0;
  llegada = 0;
  private anticipo = false;
  private respuesta = false;

  constructor(guardado: unknown, tranquilo = false) {
    this.cumplidas = ordenesCumplidas(guardado);
    this.fase = this.cumplidas === ORDENES.length ? 'ancla' : 'orden';
    this.tranquilo = tranquilo;
    this.volante = this.palanca = ORDENES[this.cumplidas - 1]?.marcha ?? 0;
    this.aguja = this.orden;
  }

  get indice() { return this.cumplidas + Number(this.anticipo); }
  get orden() { return ORDENES[this.indice]?.marcha ?? 0; }
  get pidiendo() { return this.fase === 'orden' || (this.fase === 'marcha' && this.anticipo && !this.respuesta); }
  get coincide() { return this.orden === this.palanca; }
  get diferencias() { return this.orden - this.palanca; }
  get s() {
    if (this.fase !== 'marcha') return SALIDA[this.cumplidas];
    // Integrar una aceleración constante evita saltos al cambiar de marcha.
    const v = VELOCIDAD[this.cumplidas];
    const tramo = ORDENES[this.cumplidas];
    return SALIDA[this.cumplidas] + this.tiempo * (v + (tramo.velocidad - v) * 0.5 * this.tiempo / tramo.duracion);
  }
  get velocidad() {
    if (this.fase !== 'marcha') return 0;
    const v = VELOCIDAD[this.cumplidas], tramo = ORDENES[this.cumplidas];
    return v + (tramo.velocidad - v) * this.tiempo / tramo.duracion;
  }

  seleccionar(paso: number) {
    if (!this.pidiendo || this.pausado || !Number.isInteger(paso)) return;
    this.palanca = max(-3, min(3, paso));
  }
  girar(lado: -1 | 1) { this.seleccionar(this.palanca + lado); }

  accion() {
    if (this.pausado) {
      this.pausado = false;
      return;
    }
    if (this.fase === 'ancla') {
      if (this.vueltas < VUELTAS) this.vueltas++;
      return;
    }
    if (!this.pidiendo) return;
    if (!this.coincide) {
      this.girar(this.diferencias > 0 ? 1 : -1);
      return;
    }
    if (this.anticipo) this.respuesta = true;
    else this.fase = 'marcha';
  }

  pausa() {
    if (this.fase !== 'fin') this.pausado = !this.pausado;
  }

  avanzar(dt: number, reducido = false) {
    if (this.pausado || this.fase === 'fin' || !Number.isFinite(dt) || dt < 0) return;
    const t = min(0.1, dt);
    const mover = (de: number, a: number, paso: number) =>
      reducido || abs(de - a) <= paso ? a : de + sign(a - de) * paso;
    this.volante = mover(this.volante, this.palanca, t * 10);
    this.aguja = mover(this.aguja, this.orden, t * 8);
    if (this.fase === 'marcha') {
      const tramo = ORDENES[this.cumplidas];
      this.tiempo += t;
      if (this.tiempo >= tramo.duracion || reducido) {
        this.cumplidas++;
        this.tiempo = 0;
        if (this.respuesta) this.seguidas++;
        this.fase = this.cumplidas === ORDENES.length ? 'ancla' : this.respuesta ? 'marcha' : 'orden';
        this.anticipo = this.respuesta = false;
      } else if (!this.tranquilo && this.cumplidas + 1 < ORDENES.length && this.tiempo >= tramo.duracion - INSTANTE) {
        // Si se cambia de ritmo a mitad de una señal se conserva la orden
        // y también una respuesta que ya haya salido de máquinas.
        this.anticipo = true;
      }
    } else if (this.fase === 'ancla') {
      this.cadena = mover(this.cadena, this.vueltas, t * 2.58);
      if (this.cadena === VUELTAS) this.fase = 'encuentro';
    } else if (this.fase === 'encuentro') {
      this.llegada = mover(this.llegada, 1, t / 3.84);
      if (this.llegada === 1) this.fase = 'fin';
    }
    if (reducido) this.aguja = this.orden;
  }
}
