/** Réplica de juguete de la plaza. Cada paso corresponde a cinco
 * minutos. Doce muescas mueven la aguja corta una hora entera. */
export const RELOJ = 'reloj-de-los-vencejos';
export const HORAS = [
  { salida: 7 * 12, meta: 7 * 12 + 3, golpes: [1], periodo: 3.38 },
  { salida: 11 * 12 + 7, meta: 12 * 12, golpes: [-1, 1], periodo: 2.92 },
  { salida: 7 * 12 + 2, meta: 6 * 12 + 9, golpes: [1, -1, 1], periodo: 2.44 },
] as const;
export type Cuerda = { etapa: number; paso: number; golpes: number };
export type Lado = -1 | 1;
export const ANGULO_MARCA = Math.PI / 6;
const { abs, sin, min, max, round, PI } = Math;

export function cuerdaValida(valor: unknown): Cuerda | undefined {
  if (!valor || typeof valor !== 'object') return;
  const { etapa, paso, golpes } = valor as Cuerda;
  if (![etapa, paso, golpes].every(Number.isInteger) || etapa < 0 || etapa >= HORAS.length) return;
  const hora = HORAS[etapa];
  if (abs(hora.meta - paso) > 12 || golpes < 0 || golpes >= hora.golpes.length) return;
  if (paso !== hora.meta && golpes) return;
  return { etapa, paso, golpes };
}

export function pasosEntre(inicio: number, final: number) {
  const d = (final - inicio) % 12;
  return d < -6 ? d + 12 : d > 6 ? d - 12 : d;
}

export function horaVisible(paso: number) {
  const hora = Math.floor(paso / 12) % 12 || 12;
  return String(hora) + ':' + String(paso % 12 * 5).padStart(2, '0');
}

export class Reloj {
  readonly etapa: number;
  paso: number;
  golpes: number;
  pausado = false;
  tranquilo: boolean;
  /** 0 por delante, 1 por detrás, sin interpolación al reducir movimiento. */
  vuelta = 0;
  fase = 0;
  error = false;
  ultimo?: Lado;
  resonancia = 0;

  constructor(guardado?: Cuerda, tranquilo = false) {
    const sano = cuerdaValida(guardado);
    this.etapa = sano?.etapa ?? 0;
    this.paso = sano?.paso ?? this.hora.salida;
    this.golpes = sano?.golpes ?? 0;
    this.tranquilo = tranquilo;
    this.vuelta = this.enHora ? 1 : 0;
    this.fase = this.lado === -1 ? PI : 0;
  }

  get hora() { return HORAS[this.etapa]; }
  get enHora() { return this.paso === this.hora.meta; }
  get mirar() { return this.golpes === this.hora.golpes.length; }
  get fin() { return this.mirar && this.etapa === HORAS.length - 1; }
  get lado() { return this.hora.golpes[this.golpes]; }
  get barrido() { return sin(this.fase); }
  get aTiro() { return !this.mirar && this.vuelta === 1 && this.barrido * this.lado >= 0.776; }

  /** Guarda también el último toque acertado. Al reabrir tras el texto
   * se empieza ya en la hora siguiente. El objeto acredita el final. */
  guardar(): Cuerda | undefined {
    if (this.fin) return;
    if (this.mirar) {
      const etapa = this.etapa + 1;
      return { etapa, paso: HORAS[etapa].salida, golpes: 0 };
    }
    return { etapa: this.etapa, paso: this.paso, golpes: this.golpes };
  }

  ritmo(tranquilo: boolean) {
    this.tranquilo = tranquilo;
    if (!tranquilo) return;
    this.vuelta = this.enHora && !this.mirar ? 1 : 0;
    this.resonancia = 0;
    this.error = false;
    // Un número entero de octavos permite recorrer el arco con una tecla.
    this.fase = round(this.fase / (PI / 4)) * PI / 4;
  }
  pausa() {
    if (!this.mirar) this.pausado = !this.pausado;
  }
  limitar(paso: number) {
    return min(this.hora.meta + 12, max(this.hora.meta - 12, paso));
  }
  girar(pasos: number) {
    if (this.enHora || this.pausado || !Number.isFinite(pasos)) return;
    this.paso = this.limitar(this.paso + round(pasos));
    if (this.enHora && this.tranquilo) this.vuelta = 1;
  }
  avanzar(dt: number) {
    if (this.pausado || this.tranquilo || !this.enHora) return;
    this.resonancia = max(0, this.resonancia - dt * 1.65);
    if (this.mirar) {
      if (this.resonancia <= 0.26) this.vuelta = max(0, this.vuelta - dt * 1.36);
    } else if (this.vuelta < 1) this.vuelta = min(1, this.vuelta + dt * 1.36);
    else {
      this.fase += dt * (2 * PI / this.hora.periodo);
      if (this.aTiro) this.error = false;
    }
  }

  tocar() {
    if (!this.enHora || this.pausado || this.mirar || this.vuelta < 1) return;
    if (!this.aTiro) {
      if (this.tranquilo) {
        this.fase += PI / 4;
        this.error = false;
      } else this.error = true;
      return;
    }
    this.error = false;
    this.ultimo = this.lado;
    this.golpes++;
    this.resonancia = this.tranquilo ? 0 : 1;
    if (this.mirar && this.tranquilo) this.vuelta = 0;
    return this.ultimo;
  }

  ayudar() {
    if (this.pausado || this.mirar) return;
    if (!this.enHora) this.girar(Math.sign(this.hora.meta - this.paso));
    else {
      if (!this.tranquilo && !this.aTiro) this.ritmo(true);
      return this.tocar();
    }
  }
}
