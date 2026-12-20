import { marcaHornada, POR_TANDA, TAREA_DACIL } from './FloresDeDacil';

const { abs, sin, cos, atan2, PI, min, max, sign } = Math;
export const VUELTA = PI * 2;
export const SECTOR = VUELTA / POR_TANDA;
export const DORADA = 1;
export const AVISO_HORNO = 1.239;
export const LIMITE_HORNO = 1.588;
export const diferencia = (a: number) => atan2(sin(a), cos(a));
export type RuidoCocina = 'trinquete' | 'queso' | 'centrado' | 'golpe' | 'verter' | 'timbre' | 'prisa' | 'rescatar' | 'caja';
type Gesto = 'molino' | 'centrar' | 'cucharada' | 'pala';
type Animacion = { gesto: Gesto; i: number; desde: number; arco: number; largo: number; paso: number };

function aproximar(a: number) {
  const p = max(0, min(1, a));
  return p * p * (3 - 2 * p);
}
/** Posición en la fuente vista por el cocinero. El origen angular
 * coincide con el cucharón y después con el fondo del horno. */
export function posicionMolde(giro: number, i: number) {
  const a = giro + i * SECTOR;
  return { x: sin(a), y: cos(a) };
}
/** Fuera de la franja de las brasas la pala reposa en el borde y
 * no dora más. En el centro del fuego la cocción es más rápida. */
export function calorMolde(angulo: number) {
  return aproximar((cos(angulo) - 0.526) / 0.409);
}

export class Quesadillas {
  readonly etapa: number;
  hechos: number;
  giro = 0;
  pausa = false;
  guia: boolean;
  reducido: boolean;
  t = 0;
  aviso = 0;
  rescate = -1;
  movimiento?: Animacion;
  readonly servidas = [false, false, false];
  readonly calor = [0, 0, 0];
  readonly sonidos: RuidoCocina[] = [];
  private avance = 0;
  private sentido = 0;
  private anterior = -1;
  private tiempoAviso = 0;

  constructor(desde = 0, reducido = false, guia = reducido) {
    this.hechos = marcaHornada(desde) ?? 0;
    this.etapa = Math.floor(this.hechos / POR_TANDA);
    this.guia = guia;
    this.reducido = reducido;
    if (this.etapa > 0) {
      for (let i = 0; i < this.cuenta; i++) this.servidas[i] = true;
      this.giro = diferencia(SECTOR * (0.5 - this.cuenta));
    }
  }
  static paraCaja(reducido: boolean) {
    const lote = new Quesadillas(TAREA_DACIL - 1, reducido);
    lote.hechos = TAREA_DACIL;
    lote.servidas.fill(true);
    return lote;
  }
  get cuenta() {
    return this.hechos - this.etapa * POR_TANDA;
  }
  get marca() {
    return marcaHornada(this.hechos);
  }
  get completo() {
    return this.cuenta === POR_TANDA;
  }
  get fin() {
    return this.hechos === TAREA_DACIL;
  }
  get libre() {
    return !this.pausa && !this.completo && !this.movimiento;
  }
  get vuelta() {
    return abs(this.avance) / VUELTA;
  }
  get proxima() {
    let i = -1,
      d = Infinity;
    for (let n = 0; n < POR_TANDA; n++) {
      if (this.servidas[n]) continue;
      const salto = abs(diferencia(this.giro + n * SECTOR));
      if (salto < d) {
        i = n;
        d = salto;
      }
    }
    return i;
  }
  get centrada() {
    const i = this.proxima;
    return i >= 0 && abs(diferencia(this.giro + i * SECTOR)) <= 0.309 ? i : -1;
  }
  get dorada() {
    let i = -1;
    for (let n = 0; n < POR_TANDA; n++)
      if (!this.servidas[n] && this.calor[n] >= DORADA && (i < 0 || this.calor[n] > this.calor[i])) i = n;
    return i;
  }
  get caliente() {
    return this.calor.findIndex((h, n) => !this.servidas[n] && h >= AVISO_HORNO);
  }
  get alFuego() {
    const i = this.proxima;
    return i >= 0 && calorMolde(this.giro + i * SECTOR) > 0.047;
  }
  get progreso() {
    const a = this.movimiento;
    return a ? aproximar(a.paso / a.largo) : 0;
  }
  soltar() {
    this.sentido = 0;
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
  }
  cambiarGuia() {
    if (!this.libre) return;
    this.soltar();
    this.guia = !this.guia;
    this.aviso = 0;
  }
  movimientoReducido(v: boolean) {
    this.soltar();
    this.reducido = v;
    if (v) this.guia = true;
  }
  dirigir(s: number) {
    this.sentido = this.libre && !this.guia ? sign(s) : 0;
  }
  girar(delta: number) {
    if (!this.libre || this.guia || !Number.isFinite(delta)) return;
    if (!this.etapa) this.moler(diferencia(delta));
    else this.colocar(this.giro + diferencia(delta));
  }
  private colocar(a: number) {
    this.giro = diferencia(a);
    const i = this.centrada;
    if (i >= 0 && this.anterior !== i && this.tiempoAviso <= 0) {
      this.sonidos.push('centrado');
      this.tiempoAviso = 0.17;
      this.aviso = 0;
    }
    this.anterior = i;
  }
  private anotar(i: number) {
    if (this.completo) return;
    if (this.etapa > 0) this.servidas[i] = true;
    this.hechos++;
    this.aviso = 0;
    this.rescate = -1;
    this.sonidos.push(this.fin ? 'caja' : this.etapa === 0 ? 'queso' : this.etapa === 1 ? 'golpe' : 'timbre');
    if (this.completo) this.soltar();
  }
  private moler(delta: number) {
    const antes = Math.floor(8 * this.vuelta);
    this.avance += delta;
    if (abs(this.avance) >= VUELTA - 1e-7) {
      this.avance -= sign(this.avance) * VUELTA;
      if (abs(this.avance) < 1e-6) this.avance = 0;
      this.anotar(-1);
      if (this.completo) this.avance = 0;
    } else if (antes !== Math.floor(8 * this.vuelta) && this.tiempoAviso <= 0) {
      this.sonidos.push('trinquete');
      this.tiempoAviso = 0.109;
    }
    this.giro = this.avance;
  }
  private mover(gesto: Gesto, i: number, arco: number, largo: number) {
    this.soltar();
    this.aviso = 0;
    this.rescate = -1;
    this.movimiento = { gesto, i, desde: this.giro, arco, largo, paso: 0 };
    if (gesto === 'cucharada') this.sonidos.push('verter');
  }
  /** Un toque acerca una flor. Con el segundo se trabaja sobre
   * ella. No hace falta arrastrar ni acertar en un blanco pequeño. */
  tocar(angulo: number, radio: number) {
    if (!this.libre) return;
    if (!Number.isFinite(angulo) || !Number.isFinite(radio)) return;
    if (this.guia || this.etapa === 0 || radio < 0.204 || radio > 1.317) {
      this.accion();
      return;
    }
    const i = Math.round(diferencia(angulo - this.giro) / SECTOR);
    const n = (i + POR_TANDA) % POR_TANDA;
    if (this.servidas[n]) {
      this.falta();
      return;
    }
    if (this.etapa === 2 && this.calor[n] >= DORADA) {
      this.mover('pala', n, 0, 0.817);
      return;
    }
    if (n === this.centrada) this.accion();
    else this.mover('centrar', n, -diferencia(this.giro + n * SECTOR), 0.672);
  }
  accion() {
    if (!this.libre) return;
    if (!this.etapa) {
      const arco = (sign(this.avance) || 1) * min(this.guia ? VUELTA : PI / 2, VUELTA - abs(this.avance));
      this.mover('molino', -1, arco, max(0.18, abs(arco) * 0.257));
      return;
    }
    const i = this.proxima;
    if (this.etapa === 2 && this.dorada >= 0) {
      this.mover('pala', this.dorada, 0, 0.817);
    } else if (this.centrada < 0) {
      this.mover('centrar', i, -diferencia(this.giro + i * SECTOR), 0.731);
    } else if (this.etapa === 1) {
      this.mover('cucharada', i, -diferencia(this.giro + i * SECTOR), 1.276);
    } else if (this.guia) {
      this.calor[i] = DORADA;
      this.sonidos.push('timbre');
    } else this.falta();
  }
  private falta() {
    this.aviso = 1.68;
    this.rescate = -1;
    if (this.tiempoAviso <= 0) {
      this.sonidos.push('golpe');
      this.tiempoAviso = 0.231;
    }
  }
  private animar(dt: number, a: Animacion) {
    const previo = this.progreso;
    a.paso += this.reducido ? a.largo : dt;
    const f = this.progreso;
    if (a.gesto === 'molino') this.moler((f - previo) * a.arco);
    else if (a.gesto === 'centrar') this.colocar(a.desde + a.arco * f);
    else if (a.gesto === 'cucharada') this.giro = a.desde + a.arco * aproximar(f * 4);
    if (f < 1) return;
    if (a.gesto === 'cucharada' || a.gesto === 'pala') this.anotar(a.i);
    this.movimiento = undefined;
  }
  private hornear(dt: number) {
    for (let i = 0; i < POR_TANDA; i++) {
      if (this.servidas[i]) continue;
      const antes = this.calor[i];
      const h = (this.calor[i] = antes + calorMolde(this.giro + i * SECTOR) * dt * 0.226);
      if (h >= LIMITE_HORNO) {
        // Dácil rescata esta pieza. Solo se vuelve a dorar la de
        // recambio. Las que ya están en la caja no se pierden.
        this.calor[i] = 0;
        this.rescate = i;
        this.aviso = 2.415;
        this.sonidos.push('rescatar');
      } else if (antes < AVISO_HORNO && h >= AVISO_HORNO) this.sonidos.push('prisa');
      else if (antes < DORADA && h >= DORADA) this.sonidos.push('timbre');
    }
  }
  actualizar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    let resto = min(0.15, dt);
    while (resto > 1e-9) {
      const d = min(resto, 1 / 90);
      resto -= d;
      this.t += d;
      this.tiempoAviso -= d;
      this.aviso = max(0, this.aviso - d);
      if (!this.aviso) this.rescate = -1;
      if (this.movimiento) this.animar(d, this.movimiento);
      else if (this.libre && !this.guia) {
        if (this.sentido) this.girar(this.sentido * d * (this.etapa ? 1.827 : 2.891));
        if (this.etapa === 2) this.hornear(d);
      }
    }
  }
}
