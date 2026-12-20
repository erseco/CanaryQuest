import { DIA_SIDEREO, MERAK, DUBHE, proyectar, prolongar, type PuntoCielo } from './CartaPolar';

export const CARTA_POLAR = 'carta-del-norte';
export const HORA_CARRO = 4.25;
export const TRANSCURSO = 3;
export const MARCAS = 5;
export const CANDIDATAS = [0, 2, 4, 5];
export const DIVISION = Math.PI / 12;
export const FIN_NORTE = 5;
const inicial = [0, 5, 0, 2, 17, 29];
const limites = [30, 23, 7, CANDIDATAS.length - 1, 20, 95];
const metas = [HORA_CARRO * 4, 11, MARCAS, 0, 10];
const { min, max, atan2, cos, sin, hypot } = Math;
export type TimbreNorte = 'rueda' | 'aguja' | 'tramo' | 'sal' | 'encaje' | 'norte';

export function recuperarRumbo(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < FIN_NORTE ? n : 0;
}
const origen = proyectar(MERAK, HORA_CARRO),
  fijo = proyectar(DUBHE, HORA_CARRO);
const angulo = atan2(fijo.y - origen.y, fijo.x - origen.x);
const radio = hypot(fijo.x - origen.x, fijo.y - origen.y);
export function puntaAguja(n: number): PuntoCielo {
  const a = angulo + (n - metas[1]) * DIVISION;
  return { x: origen.x + radio * cos(a), y: origen.y + radio * sin(a) };
}
export function divisionAguja(p: PuntoCielo) {
  return metas[1] + (atan2(p.y - origen.y, p.x - origen.x) - angulo) / DIVISION;
}
export function divisionRegla(p: PuntoCielo) {
  let mejor = 0,
    cerca = Infinity;
  for (let n = 0; n <= limites[2]; n++) {
    const marca = prolongar(n, HORA_CARRO);
    const d = hypot(marca.x - p.x, marca.y - p.y);
    if (d < cerca) {
      cerca = d;
      mejor = n;
    }
  }
  return mejor;
}
export function baliza(n: number) {
  return (n - metas[4]) * 0.049;
}
export function divisionMar(x: number) {
  return x / 0.049 + metas[4];
}

/** Cinco operaciones de la carta. Guardar solo la cara completada:
 * las posiciones en la esfera se reconstruyen al reanudar. */
export class RumboNorte {
  fase: number;
  valor: number;
  movimiento: number;
  tiempo = 0;
  transicion = 1;
  aviso = 0;
  guiar = false;
  pausa = false;
  reducida: boolean;
  figuras = true;
  sonidos: TimbreNorte[] = [];
  private cielo = 0;
  private silencio = 0;
  constructor(paso?: number, reducida = false, carta = false) {
    this.fase = carta ? FIN_NORTE : recuperarRumbo(paso);
    this.valor = this.movimiento = inicial[this.fase];
    this.reducida = reducida;
  }
  get fin() {
    return this.fase === FIN_NORTE;
  }
  get libre() {
    return !this.pausa && this.transicion >= 1;
  }
  get coincide() {
    return !this.fin && this.valor === metas[this.fase];
  }
  get meta() {
    return metas[this.fase];
  }
  get maximo() {
    return limites[this.fase];
  }
  get vuelta() {
    return this.fin || this.fase === 1;
  }
  get horas() {
    if (this.fin) return (this.movimiento * DIA_SIDEREO) / 96;
    if (this.fase === 0) return this.movimiento / 4;
    if (this.fase === 3) return HORA_CARRO + TRANSCURSO * (this.reducida ? 1 : this.cielo);
    return HORA_CARRO + (this.fase >= 4 ? TRANSCURSO : 0);
  }
  get indice() {
    return CANDIDATAS[this.valor];
  }
  get giro() {
    if (!this.vuelta) return this.valor - this.movimiento;
    const n = this.maximo + 1,
      d = (this.valor - this.movimiento) % n;
    return d > n / 2 ? d - n : d < -n / 2 ? d + n : d;
  }
  ajustar(n: number, directo = false) {
    if (!this.libre || !Number.isFinite(n)) return;
    const total = this.maximo + 1;
    const v = this.vuelta ? ((Math.round(n) % total) + total) % total : max(0, min(this.maximo, Math.round(n)));
    if (directo || this.reducida) this.movimiento = v;
    if (v === this.valor) return;
    this.valor = v;
    this.aviso = 0;
    if (this.silencio <= 0 || this.coincide) {
      this.sonidos.push(
        this.coincide ? 'encaje' : this.fase === 2 ? 'tramo' : this.fase === 1 || this.fase === 3 ? 'aguja' : 'rueda',
      );
      this.silencio = 0.081;
    }
  }
  mover(d: number) {
    this.ajustar(this.valor + d);
  }
  ayuda() {
    if (!this.libre) return;
    if (this.fin) {
      this.figuras = !this.figuras;
      return;
    }
    this.guiar = !this.guiar;
    this.aviso = 0;
    if (this.guiar) this.ajustar(this.meta);
  }
  confirmar() {
    if (!this.libre || this.fin) return false;
    if (this.guiar && !this.coincide) {
      this.ajustar(this.meta);
      return false;
    }
    if (!this.coincide) {
      if (this.aviso < 1.6) this.sonidos.push('sal');
      this.aviso = 2.1;
      return false;
    }
    this.fase++;
    this.recolocar();
    this.sonidos.push(this.fin ? 'norte' : 'encaje');
    this.transicion = this.reducida ? 1 : 0;
    return true;
  }
  private recolocar() {
    this.cielo = this.aviso = this.silencio = 0;
    this.valor = this.movimiento = inicial[this.fase];
    if (this.guiar && !this.fin) this.valor = this.meta;
    if (this.reducida) this.movimiento = this.valor;
  }
  reiniciar() {
    if (!this.libre) return;
    if (this.fin) this.fase = 0;
    this.guiar = false;
    this.figuras = true;
    this.sonidos.length = 0;
    this.recolocar();
  }
  pausar() {
    this.pausa = !this.pausa;
    this.sonidos.length = 0;
  }
  actualizar(dt: number) {
    if (this.pausa || dt < 0 || !Number.isFinite(dt)) return;
    this.aviso = max(0, this.aviso - dt);
    this.silencio = max(0, this.silencio - dt);
    if (this.reducida) {
      this.movimiento = this.valor;
      this.transicion = this.cielo = 1;
      return;
    }
    this.tiempo += dt;
    this.transicion = min(1, this.transicion + dt * 2.7);
    if (this.fase === 3 && this.libre) this.cielo = min(1, this.cielo + dt / 4.5);
    this.movimiento += this.giro * (1 - Math.exp(-19 * dt));
    if (Math.abs(this.giro) < 0.008) this.movimiento = this.valor;
  }
}
