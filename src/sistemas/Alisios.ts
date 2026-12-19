import { CAUCES, CENTRO, X, Y, validarPasaje, type Punto, type Pasaje } from './RutaVolcanes';

const { min, max, sin, hypot, PI, exp } = Math;
const acotar = (x: number, l: number) => max(-l, min(l, x));
const origen = { x: 0, y: CENTRO, s: 0 };
type Fase = 'inicio' | 'vuelo' | 'fallo' | 'llegada';

/** El piloto corrige la deriva en dos ejes. Los remolinos empujan más
 * a medio camino y se disipan al cruzar el plano de cada anillo. */
export class Alisios {
  readonly tramo: number;
  readonly marcas;
  cruces: number;
  plumas: number;
  pos: Punto = { ...origen };
  s = 0;
  t = 0;
  estado: Fase = 'inicio';
  pausa = false;
  lento = false;
  pasos = false;
  vx = 0;
  vy = 0;
  private dx = 0;
  private dy = 0;
  destino?: Punto;
  ultimo = 0;
  centro = false;
  constructor(p?: Pasaje, pasos = false) {
    const sitio = validarPasaje(p) ?? { tramo: 0, cruces: 0, plumas: 0 };
    this.tramo = sitio.tramo;
    this.marcas = CAUCES[this.tramo];
    this.cruces = sitio.cruces;
    this.plumas = sitio.plumas;
    this.pasos = pasos;
    this.repetir();
  }
  get guardado(): Pasaje {
    return this.llegada
      ? { tramo: this.tramo + 1, cruces: 0, plumas: this.plumas }
      : { tramo: this.tramo, cruces: this.cruces, plumas: this.plumas };
  }
  get anterior() {
    return this.marcas[this.cruces - 1] ?? origen;
  }
  get meta() {
    return this.marcas[min(this.cruces, this.marcas.length - 1)];
  }
  get llegada() {
    return this.estado === 'llegada';
  }
  get fallo() {
    return this.estado === 'fallo';
  }
  get fin() {
    return this.llegada && this.tramo === CAUCES.length - 1;
  }
  get libre() {
    return !this.pausa && !this.fallo && !this.llegada;
  }
  get volando() {
    return this.libre && !this.pasos && this.estado === 'vuelo';
  }
  get error() {
    return hypot(this.pos.x - this.meta.x, this.pos.y - this.meta.y);
  }
  get alineado() {
    return this.error <= this.meta.radio;
  }
  get preciso() {
    return this.error <= this.meta.radio * 0.42;
  }
  get ritmo() {
    return (6.258 + this.tramo * 0.369) * (this.lento ? 0.47 : 1);
  }
  get mover() {
    return this.libre && (this.volando || !!this.dx || !!this.dy || !!this.destino || !!this.vx || !!this.vy);
  }
  get viento() {
    if (!this.volando) return 0;
    const u = (this.s - this.anterior.s) / (this.meta.s - this.anterior.s);
    return sin(u * PI) ** 2;
  }
  soltar() {
    this.dx = this.dy = 0;
    this.destino = undefined;
  }
  private quieto() {
    this.soltar();
    this.vx = this.vy = 0;
  }
  repetir() {
    if (this.pausa || this.llegada) return;
    const { x, y, s } = this.anterior;
    this.pos = { x, y };
    this.s = s;
    this.estado = 'inicio';
    this.ultimo = 0;
    this.quieto();
  }
  detener() {
    if (this.llegada) return;
    this.quieto();
    this.pausa = !this.pausa;
  }
  ayudar(pasos = !this.pasos) {
    if (this.pausa || this.llegada) return;
    this.pasos = pasos;
    this.repetir();
  }
  andar(dx: number, dy: number) {
    if (!this.libre) return;
    this.destino = undefined;
    const largo = max(1, hypot(dx, dy));
    this.dx = dx / largo;
    this.dy = dy / largo;
  }
  tocar(x: number, y: number) {
    if (!this.libre || !Number.isFinite(x + y)) return;
    this.soltar();
    this.destino = { x: acotar(x, X), y: CENTRO + acotar(y - CENTRO, Y) };
  }
  accion() {
    if (this.pausa || this.llegada) return;
    if (this.fallo) {
      this.repetir();
      return;
    }
    if (this.pasos) {
      this.quieto();
      if (!this.alineado) {
        this.pos = { x: this.meta.x, y: this.meta.y };
        return;
      }
      this.cruzar();
    } else if (this.estado === 'inicio') this.estado = 'vuelo';
    else this.lento = !this.lento;
  }
  private cruzar() {
    this.s = this.meta.s;
    this.destino = undefined;
    if (!this.alineado) {
      this.quieto();
      this.estado = 'fallo';
      return;
    }
    this.centro = this.preciso;
    if (this.centro) this.plumas++;
    this.cruces++;
    this.ultimo = 1;
    if (this.cruces === this.marcas.length) {
      this.estado = 'llegada';
      this.quieto();
    }
  }
  actualizar(dt: number) {
    if (!this.libre || !Number.isFinite(dt)) return;
    let resto = min(max(0, dt), 0.5);
    while (resto > 0 && this.libre) {
      const avance = this.volando ? this.ritmo : 0;
      const paso = min(resto, 1 / 120, avance ? (this.meta.s - this.s) / avance : 1);
      this.integrar(paso);
      this.s += avance * paso;
      this.t += paso;
      this.ultimo = max(0, this.ultimo - paso * 1.441);
      resto -= paso;
      if (avance && this.meta.s - this.s < 1e-8) this.cruzar();
    }
  }
  private integrar(dt: number) {
    const f = this.viento;
    let x = this.dx * 5.976 + f * this.meta.viento,
      y = this.dy * 4.596 + f * this.meta.ascenso;
    if (this.destino) {
      // Al fijar una dirección se corrige la deriva al acercarse. En teclado
      // puede hacerse planeando, o en los mismos pasos sin límite de tiempo.
      const dx = this.destino.x - this.pos.x,
        dy = this.destino.y - this.pos.y;
      const r = hypot(dx, dy);
      const v = min(7.43, 6.852 / max(0.013, r));
      x = v * dx + min(r, 1) * f * this.meta.viento;
      y = v * dy + min(r, 1) * f * this.meta.ascenso;
      if (r < 0.012 && hypot(this.vx, this.vy) < 0.071) {
        this.pos = { ...this.destino };
        this.vx = this.vy = 0;
        if (!this.volando) this.destino = undefined;
        return;
      }
    }
    const k = 1 - exp(-dt * (this.destino ? 21.039 : 16.68));
    this.vx += k * (x - this.vx);
    this.vy += k * (y - this.vy);
    const a = this.pos.x + dt * this.vx,
      b = this.pos.y + dt * this.vy;
    this.pos.x = acotar(a, X);
    this.pos.y = CENTRO + acotar(b - CENTRO, Y);
    if (Math.abs(a) > X || Math.abs(this.vx) < 1e-4) this.vx = 0;
    if (Math.abs(b - CENTRO) > Y || Math.abs(this.vy) < 1e-4) this.vy = 0;
  }
}
