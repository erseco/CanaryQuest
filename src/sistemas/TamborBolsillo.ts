import { PULSOS_LIBRES, leerCompasPozo, type Pulso } from './Coplas';
import type { Timbre } from './ToqueDelPozo';
/** Miniatura portátil. Las ocho posiciones conservan tanto los
 * acentos como el aire. Si se llenan, se puede seguir improvisando
 * sin borrar la frase o elegir un pulso concreto para cambiarlo. */
export class TamborBolsillo {
  notas: Pulso[];
  cursor: number;
  sonando = false;
  t = 0;
  golpe = -10;
  indice = -1;
  ultimo: Timbre = 'grave';
  sonidos: Timbre[] = [];
  private cuenta = 0;
  constructor(inicio?: Pulso[]) {
    this.notas = leerCompasPozo(inicio) ?? [];
    this.cursor = this.notas.length;
  }
  elegir(i: number) {
    if (!Number.isInteger(i)) return;
    this.detener();
    this.cursor = Math.max(0, Math.min(this.notas.length, i));
  }
  private sonar(p: Pulso) {
    if (!p) return;
    this.golpe = this.t;
    this.ultimo = p;
    this.sonidos.push(p);
  }
  tocar(p: Pulso) {
    this.detener();
    this.sonar(p);
    if (this.cursor >= PULSOS_LIBRES) return false;
    this.notas[this.cursor++] = p;
    return true;
  }
  deshacer() {
    this.detener();
    if (!this.notas.length) return false;
    this.cursor = Math.max(0, this.cursor - 1);
    this.notas.splice(this.cursor, 1);
    return true;
  }
  detener() {
    this.indice = -1;
    this.sonando = false;
    this.sonidos.length = 0;
  }
  escuchar() {
    if (this.sonando) {
      this.detener();
      return;
    }
    if (!this.notas.length) return;
    this.sonando = true;
    this.cuenta = 0;
    this.indice = 0;
    this.sonar(this.notas[0]);
  }
  actualizar(dt: number) {
    if (dt <= 0 || !Number.isFinite(dt)) return;
    const paso = Math.min(0.12, dt);
    this.t += paso;
    if (!this.sonando) return;
    this.cuenta += paso;
    if (this.cuenta >= 0.437) {
      this.cuenta -= 0.437;
      this.indice = (this.indice + 1) % this.notas.length;
      this.sonar(this.notas[this.indice]);
    }
  }
}
