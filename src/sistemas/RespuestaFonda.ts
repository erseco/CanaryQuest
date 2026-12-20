import { marcaCoplas, VERSOS_POZO, type Pulso } from './Coplas';
import type { Timbre } from './ToqueDelPozo';
export type Evento = Timbre | 'entrada' | 'falta' | 'verso' | 'copla';
type Parte = 'lista' | 'nela' | 'preparar' | 'eco' | 'ensayo' | 'verso' | 'final';
type Puntada = 'pendiente' | 'bien' | 'aire' | 'sobra' | 'falta';
type Ronda = { paso: number; notas: Pulso[] };
const g = 'grave',
  a = 'abierto',
  s = 'seco',
  v = null;
/** Cuatro respuestas originales. El primer dibujo deja pasar una
 * pulsación entre el acento y la pareja. Se añaden silencios y
 * contratiempos. Se puede marcar el pulso sin distinguir timbres. */
export const RESPUESTAS: Ronda[] = [
  { paso: 0.682, notas: [g, v, a, s] },
  { paso: 0.601, notas: [g, v, a, s, v, g] },
  { paso: 0.549, notas: [g, a, v, s, v, a, g] },
  { paso: 0.498, notas: [g, v, a, s, g, v, a, s] },
];
export class RespuestaFonda {
  indice: number;
  resueltas: number;
  parte: Parte = 'lista';
  pausa = false;
  turnos: boolean;
  reducido: boolean;
  t = 0;
  reloj = 0;
  cursor = 0;
  muestra = -1;
  marcas: Puntada[] = [];
  sonidos: Evento[] = [];
  mano = -10;
  respuesta = -10;
  premio = -10;
  ultima: Timbre = 'grave';
  private siguiente = 0;
  private entrada = 0;
  constructor(inicio?: number, reducido = false) {
    this.indice = this.resueltas = marcaCoplas(inicio) ?? 0;
    this.reducido = this.turnos = reducido;
    this.limpiar();
  }
  get notas() {
    return RESPUESTAS[this.indice].notas;
  }
  get paso() {
    return RESPUESTAS[this.indice].paso;
  }
  get final() {
    return this.parte === 'final';
  }
  get fallos() {
    return this.marcas.filter(m => m === 'sobra' || m === 'falta').length;
  }
  get espera() {
    return this.parte === 'eco' && this.turnos;
  }
  get suena() {
    return this.parte === 'eco' || this.parte === 'nela' || this.parte === 'preparar';
  }
  get punto() {
    return this.parte === 'nela' ? Math.round(this.reloj / this.paso) : this.cursor;
  }
  get avance() {
    if (this.espera) return 0.5;
    return Math.min(1, Math.max(0, 0.5 + this.reloj / this.paso - this.punto));
  }
  get falta() {
    return this.notas[this.cursor] === null;
  }
  get aviso() {
    return Math.max(1, Math.ceil(this.cursor - this.reloj / this.paso - 0.5));
  }
  private limpiar() {
    this.reloj = -this.paso * 1.25;
    this.cursor = this.siguiente = this.entrada = 0;
    this.muestra = -1;
    this.mano = this.respuesta = this.premio = -10;
    this.marcas = this.notas.map(() => 'pendiente');
    this.sonidos.length = 0;
  }
  repetir() {
    if (this.pausa || this.final) return;
    this.limpiar();
    this.parte = 'nela';
  }
  ayudar() {
    if (this.pausa || this.final) return;
    this.turnos = !this.turnos;
    if (this.parte === 'eco') {
      // Continuar por la misma puntada. Para salir del ensayo por
      // turnos se dejan dos pulsos de aviso antes de la siguiente.
      if (!this.turnos) this.reloj = (this.cursor - 2.5) * this.paso;
      else if (this.marcas[this.cursor] !== 'pendiente') this.pasar();
      else this.reloj = this.cursor * this.paso;
      if (!this.turnos) {
        this.parte = 'preparar';
        this.entrada = 0;
      }
    }
  }
  pausar() {
    this.pausa = !this.pausa;
    this.sonidos.length = 0;
  }
  reducir(activo: boolean) {
    this.reducido = activo;
    if (activo && !this.turnos) {
      this.turnos = true;
      if (this.parte === 'eco') {
        if (this.marcas[this.cursor] !== 'pendiente') this.pasar();
        else this.reloj = this.cursor * this.paso;
      }
    }
  }

  /** Se acepta un único golpe por hueco. En tiempo real, el centro
   * de cada intervalo coincide con la llegada del aro a la piel. */
  tocar(zona?: Timbre) {
    if (this.pausa || this.final) return;
    if (this.parte === 'lista' || this.parte === 'ensayo' || this.parte === 'verso') {
      if (this.parte === 'verso') this.indice = this.resueltas;
      this.repetir();
      return;
    }
    if (this.parte !== 'eco' || this.marcas[this.cursor] !== 'pendiente') return;
    const golpe = this.notas[this.cursor];
    this.ultima = zona ?? golpe ?? 'seco';
    this.respuesta = this.t;
    this.sonidos.push(this.ultima);
    this.marcas[this.cursor] = golpe ? 'bien' : 'sobra';
    if (this.turnos) this.pasar();
  }
  aire() {
    if (!this.pausa && this.espera) this.pasar();
  }
  private pasar() {
    if (this.marcas[this.cursor] === 'pendiente') {
      this.marcas[this.cursor] = this.falta ? 'aire' : 'falta';
    }
    if (++this.cursor < this.notas.length) {
      if (this.turnos) this.reloj = this.cursor * this.paso;
      return;
    }
    this.cursor = this.notas.length - 1;
    this.premio = this.t;
    if (this.fallos) {
      this.parte = 'ensayo';
      this.sonidos.push('falta');
      return;
    }
    this.resueltas = this.indice + 1;
    this.parte = this.resueltas === VERSOS_POZO ? 'final' : 'verso';
    this.sonidos.push(this.final ? 'copla' : 'verso');
  }
  /** Paso normalizado de la mano de Nela. Se alcanza el punto de
   * contacto en el mismo fotograma en el que se emite la muestra. */
  get gesto() {
    if (this.parte !== 'nela') return 0;
    const d = this.siguiente * this.paso - this.reloj;
    const sube = this.notas[this.siguiente] ? 1 - d / 0.245 : 0;
    return Math.max(0, sube, 1 - (this.t - this.mano) / 0.232) ** 0.681;
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(0.12, dt);
    this.t += dt;
    if (!this.suena || this.espera) return;
    this.reloj += dt;
    if (this.parte === 'nela') {
      if (this.siguiente < this.notas.length && this.reloj >= this.siguiente * this.paso) {
        this.muestra = this.siguiente++;
        const timbre = this.notas[this.muestra];
        if (timbre) {
          this.sonidos.push(timbre);
          this.mano = this.t;
        }
      }
      if (this.reloj >= (this.notas.length - 0.5) * this.paso) {
        this.parte = 'preparar';
        this.reloj -= (this.notas.length + 2) * this.paso;
      }
    }
    if (this.parte === 'preparar') {
      if (this.entrada < 2 && this.reloj >= (this.cursor - 2 + this.entrada) * this.paso) {
        this.entrada++;
        this.sonidos.push('entrada');
      }
      if (this.reloj >= (this.cursor - 0.5) * this.paso) {
        this.parte = 'eco';
        if (this.turnos) this.reloj = this.cursor * this.paso;
      }
    }
    if (this.parte === 'eco' && !this.turnos && this.reloj >= (this.cursor + 0.5) * this.paso) this.pasar();
  }
}
