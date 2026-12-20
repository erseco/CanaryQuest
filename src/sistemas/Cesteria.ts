/** El dibujo se puede reconstruir a partir del último cruce que quedó preso.
 * Las partes que solo se han estirado con el dedo se sueltan al levantarlo. */
export const CESTO = 'cesto-de-los-mimbres';
export const ALZAR = 16,
  PARED = 17,
  CANA = 25,
  BORDE = 33,
  ASA = 37,
  ACABADO = 43;
export type Rumbo = 0 | 1 | 2 | 3; // arriba, derecha, abajo, izquierda
export type SonCesto = 'alto' | 'bajo' | 'suelta' | 'cruje' | 'tira' | 'dobla' | 'lazo' | 'fin';

export function recuperarTejido(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < ACABADO ? n : 0;
}
export function cruce(fila: number, columna: number) {
  return (fila + columna) % 2 === 0 ? 1 : -1;
}
export const etapa = (paso: number) =>
  paso < ALZAR ? 0 : paso < PARED ? 1 : paso < CANA ? 2 : paso < BORDE ? 3 : paso < ASA ? 4 : paso < ACABADO ? 5 : 6;
export const comienzos = [0, ALZAR, PARED, CANA, BORDE, ASA, ACABADO];
export function rumbo(paso: number): Rumbo {
  if (paso < ALZAR) return cruce(paso >> 2, paso % 4) > 0 ? 0 : 2;
  if (paso === ALZAR) return 0;
  if (paso < BORDE) return ((paso - PARED) % 4) as Rumbo;
  if (paso < ASA) return ((paso - BORDE) % 4) as Rumbo;
  return paso < ASA + 2 ? 0 : paso < ASA + 4 ? 1 : 2;
}

export class Cesteria {
  paso: number;
  forma: number;
  tiempo = 0;
  guiada = false;
  pausa = false;
  reducida: boolean;
  desliz = 0;
  acierto = 0;
  entrada = 1;
  giro = 0;
  giroDeseado = 0;
  sonidos: SonCesto[] = [];
  private estirada = 0;

  constructor(guardado?: number, reducida = false) {
    this.paso = this.forma = recuperarTejido(guardado);
    this.reducida = reducida;
  }
  get fase() {
    return etapa(this.paso);
  }
  get fin() {
    return this.paso === ACABADO;
  }
  get lista() {
    return !this.pausa && !this.fin && this.entrada >= 1;
  }
  get guia() {
    return rumbo(this.paso);
  }
  get desde() {
    return this.paso < ALZAR ? this.paso - (this.paso % 4) : comienzos[this.fase];
  }
  get anterior() {
    return etapa(this.paso - 1);
  }
  get ayuda() {
    return this.guiada || this.desliz > 0 || this.paso < 8;
  }
  /** Solo enseña el gesto. La presión, por sí sola, no completa ninguna pasada. */
  tensar(fraccion: number) {
    this.estirada = this.lista && Number.isFinite(fraccion) ? Math.min(0.94, Math.max(0, fraccion)) : 0;
  }
  soltar() {
    this.estirada = 0;
  }
  pasar(sentido: Rumbo) {
    if (!this.lista) return false;
    this.soltar();
    if (sentido !== this.guia) {
      if (this.desliz < 0.6) this.sonidos.push('suelta');
      this.desliz = 0.94;
      return false;
    }
    const fase = this.fase;
    this.sonidos.push(
      fase === 0
        ? sentido === 0
          ? 'alto'
          : 'bajo'
        : fase === 1
          ? 'cruje'
          : fase < 4
            ? 'tira'
            : fase === 4
              ? 'dobla'
              : 'lazo',
    );
    this.desliz = 0;
    this.acierto = 0.266;
    this.paso++;
    if (this.reducida) this.forma = this.paso;
    if (fase !== this.fase && !this.reducida) this.entrada = 0;
    if (this.fin) this.sonidos.push('fin');
    return true;
  }
  pausar() {
    if (this.fin) return;
    this.pausa = !this.pausa;
    this.soltar();
    this.sonidos.length = 0;
  }
  reiniciar() {
    if (!this.lista) return;
    this.paso = this.forma = this.desde;
    this.desliz = this.acierto = 0;
    this.sonidos.length = 0;
    this.soltar();
  }
  girar(radianes: number) {
    if (this.fin && Number.isFinite(radianes)) this.giroDeseado += radianes;
  }
  actualizar(dt: number) {
    if (this.pausa || dt < 0 || !Number.isFinite(dt)) return;
    dt = Math.min(0.1, dt);
    this.tiempo += dt;
    this.desliz = Math.max(0, this.desliz - dt);
    this.acierto = Math.max(0, this.acierto - dt);
    if (this.entrada < 1) {
      const duracion = this.paso === PARED ? 0.92 : this.fin ? 1.13 : 0.564;
      this.entrada = this.reducida ? 1 : Math.min(1, this.entrada + dt / duracion);
    }
    const meta = this.paso + this.estirada;
    const k = this.paso === PARED && this.entrada < 1 ? 5.42 : 20;
    this.forma =
      this.reducida || Math.abs(meta - this.forma) < 0.002 || (this.paso === PARED && this.entrada === 1)
        ? meta
        : meta + (this.forma - meta) * Math.exp(-k * dt);
    this.giro = this.reducida ? this.giroDeseado : this.giro + (this.giroDeseado - this.giro) * (1 - Math.exp(-14 * dt));
  }
}
