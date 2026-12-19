import { DOMINGOS, PASEO, RONDAS, marcaDomingo, posicion, type MarcaDomingo, type Huella } from './TablasDomingo';

const { min, max, abs, sign, sqrt } = Math;
const PASO = 1 / 120,
  GRAVEDAD = 20,
  SALTO = 7.65,
  MUELLE = 11.4,
  CARRERA = 4.687;
const margen = 0.081;
const tope = (x: number, d: number) => max(-d, min(d, x));
export type SonCaja = 'salto' | 'lona' | 'carro' | 'tierra' | 'primer' | 'segundo' | 'ultimo' | 'fiesta';

interface Paso {
  destino: Huella;
  aterrizaje?: number;
}

/** Teatro de cuerda. Los pies pisan una tabla al cruzarla hacia abajo.
 * El carro arrastra al muñeco mientras lo sostiene. No hay vidas ni reloj. */
export class Domingo {
  readonly ronda: number;
  readonly datos;
  readonly sonidos: SonCaja[] = [];
  piezas: number;
  x: number;
  y = 0;
  t = 0;
  apoyo = 0;
  giro = 1;
  pausa = false;
  guia = false;
  avance = 0;
  ultima = -1;
  celebracion = 0;
  brinco = -1;
  resalto = -1;
  golpe = -1;
  paso?: Paso;
  posPieza: number[] = [];
  private vertical = 0;
  private impulso = 0;
  private espera = 0;
  private borde = 0;
  private salidaToldo = false;
  private sobrante = 0;
  private direccion = 0;
  private destino?: number;
  private tramo = 0;
  private desde = 0;
  private recogido = 0;

  constructor(marca?: MarcaDomingo, nocturna = false, guiada = false) {
    const h = marcaDomingo(marca);
    this.ronda = nocturna ? RONDAS : (h?.ronda ?? 0);
    this.piezas = nocturna ? 0 : (h?.piezas ?? 0);
    this.datos = DOMINGOS[this.ronda];
    this.x = this.datos.inicio;
    this.giro = this.x > 0 ? -1 : 1;
    this.guia = guiada;
    this.posPieza = this.datos.piezas.map(p => this.aqui(p));
  }
  get cantidad() {
    return (this.piezas & 1) + ((this.piezas >> 1) & 1) + ((this.piezas >> 2) & 1);
  }
  get salida() {
    return this.piezas === 7;
  }
  get fin() {
    return this.salida && this.ronda >= RONDAS - 1;
  }
  get jugando() {
    return !this.salida && !this.pausa;
  }
  get guardado(): MarcaDomingo | undefined {
    if (this.ronda === RONDAS || this.fin) return undefined;
    return this.salida ? { ronda: this.ronda + 1, piezas: 0 } : { ronda: this.ronda, piezas: this.piezas };
  }
  get pista() {
    return this.guia && !this.salida ? this.datos.ruta[this.tramo] : undefined;
  }
  get esperaCarro() {
    return !!this.paso && this.paso.aterrizaje === undefined && this.avance === 0;
  }
  get resorte() {
    return this.apoyo >= 0 && this.datos.tablas[this.apoyo].tipo === 'toldo';
  }
  get salto() {
    if (this.apoyo >= 0 || !this.impulso) return 0;
    const fase = min(1, ((this.t - this.desde) * GRAVEDAD) / (2 * this.impulso));
    if (this.vertical >= 0) return fase;
    // Si la próxima tabla está más alta, estira las rodillas antes de pisarla.
    let u = fase;
    for (const tabla of this.datos.tablas) {
      if (tabla.y > this.y) continue;
      const queda = (this.vertical + sqrt(this.vertical ** 2 + 2 * GRAVEDAD * (this.y - tabla.y))) / GRAVEDAD;
      if (queda > 0.294) continue;
      const x = this.x + (this.avance * queda) / PASO;
      if (abs(x - posicion(tabla, this.t + queda)) <= tabla.ancho * 0.5 + margen) u = max(u, 1 - 1.76 * queda);
    }
    return u;
  }
  get tiempoPieza() {
    return this.t - this.recogido;
  }
  aqui(p: Huella, cuando = this.t) {
    return posicion(this.datos.tablas[p.tabla], cuando) + p.centro;
  }
  tiene(i: number) {
    return !!(this.piezas & (1 << i));
  }
  mover(dir: number) {
    if (!this.jugando || this.guia) return;
    this.direccion = sign(dir || 0);
    this.destino = undefined;
  }
  ir(x: number) {
    if (!this.jugando || this.guia || !Number.isFinite(x)) return;
    this.destino = tope(x, PASEO);
    this.direccion = 0;
  }
  soltar() {
    this.direccion = 0;
    this.destino = undefined;
    this.espera = 0;
  }
  pausar() {
    if (this.salida) return;
    this.pausa = !this.pausa;
    this.soltar();
  }
  volver() {
    if (!this.jugando) return;
    this.soltar();
    this.x = this.datos.inicio;
    this.giro = this.x > 0 ? -1 : 1;
    this.y = this.tramo = this.sobrante = this.vertical = this.impulso = this.borde = this.apoyo = this.avance = 0;
    this.ultima = this.brinco = this.golpe = -1;
    this.paso = undefined;
    this.sonidos.length = 0;
  }
  ayudar() {
    if (!this.jugando) return;
    this.guia = !this.guia;
    if (this.guia) this.volver();
    else {
      this.soltar();
      this.paso = undefined;
    }
  }
  accion() {
    if (!this.jugando) return;
    if (this.guia) {
      if (!this.paso && this.pista) this.paso = { destino: this.pista };
    } else this.espera = 0.157;
  }
  private saltar(lona: boolean) {
    if (lona) {
      this.resalto = this.t;
      if (this.apoyo >= 0) this.brinco = this.apoyo;
    }
    this.desde = this.t;
    this.vertical = this.impulso = lona ? MUELLE : SALTO;
    this.apoyo = -1;
    this.borde = this.espera = 0;
    this.sonidos.push(lona ? 'lona' : 'salto');
  }

  /** En la guía se elige el despegue, no se altera la trayectoria.
   * Se espera a que el carro alcance el radio de salto. */
  private guiar(p: Paso) {
    const { destino } = p;
    if (p.aterrizaje !== undefined) return p.aterrizaje;
    const base = this.datos.tablas[this.apoyo];
    const destinoY = this.datos.tablas[destino.tabla].y;
    const impulso = this.resorte ? MUELLE : SALTO;
    const vuelo = (impulso + sqrt(impulso * impulso - 2 * GRAVEDAD * (destinoY - this.y))) / GRAVEDAD;
    const x = this.aqui(destino, this.t + vuelo);
    const centro = posicion(base, this.t);
    if (abs(x - this.x) <= CARRERA * (vuelo - 0.022)) {
      p.aterrizaje = x;
      this.saltar(this.resorte);
      return x;
    }
    return centro + tope(x - centro, base.ancho * 0.5 - 0.196);
  }
  private premio() {
    for (const [i, p] of this.datos.piezas.entries()) {
      const x = (this.posPieza[i] = this.aqui(p));
      if (this.tiene(i)) continue;
      const y = this.datos.tablas[p.tabla].y + p.alto;
      const dx = (x - this.x) / 0.535,
        dy = (y - this.y - 0.519) / 0.734;
      if (dx * dx + dy * dy > 1) continue;
      this.piezas |= 1 << i;
      this.ultima = i;
      this.recogido = this.t;
      this.sonidos.push(this.salida ? 'ultimo' : this.cantidad === 2 ? 'segundo' : 'primer');
      if (this.salida) {
        this.soltar();
        this.paso = undefined;
      }
    }
  }

  private pulso() {
    const antes = this.t;
    this.t += PASO;
    if (this.salida) {
      if (!this.celebracion) this.sonidos.push('fiesta');
      this.celebracion += PASO;
    }
    if (this.apoyo >= 0) {
      const soporte = this.datos.tablas[this.apoyo];
      this.x += posicion(soporte, this.t) - posicion(soporte, antes);
      this.borde = 0.104;
      this.salidaToldo = this.resorte;
    } else this.borde = max(0, this.borde - PASO);
    let objetivo = this.destino;
    if (this.paso) objetivo = this.guiar(this.paso);
    if (this.espera > 0 && this.borde > 0) this.saltar(this.salidaToldo);
    this.espera = max(0, this.espera - PASO);
    const v = CARRERA * PASO;
    const paso = objetivo === undefined ? this.direccion * v : tope(objetivo - this.x, v);
    if (this.destino !== undefined && abs(this.destino - this.x) <= v) this.destino = undefined;
    const anterior = this.x;
    this.x = tope(this.x + paso, PASEO);
    this.avance = this.x - anterior;
    if (abs(this.avance) > 1e-6) this.giro = sign(this.avance);
    if (this.apoyo >= 0) {
      const tabla = this.datos.tablas[this.apoyo];
      if (abs(this.x - posicion(tabla, this.t)) > tabla.ancho * 0.5 + margen) this.apoyo = -1;
    }
    if (this.apoyo < 0) {
      const cota = this.y;
      this.y += (this.vertical - GRAVEDAD * 0.5 * PASO) * PASO;
      this.vertical -= GRAVEDAD * PASO;
      if (this.vertical < 0) {
        // La altura es continua entre instantes. No se pierde el aterrizaje
        // en una pantalla lenta ni se sube a una tabla atravesada al ascender.
        for (const [i, tabla] of this.datos.tablas.entries()) {
          if (this.y > tabla.y || cota < tabla.y || abs(this.x - posicion(tabla, this.t)) > tabla.ancho * 0.5 + margen)
            continue;
          this.y = tabla.y;
          this.apoyo = i;
          this.sonidos.push(tabla.tipo === 'carro' ? 'carro' : 'tierra');
          this.golpe = this.t;
          this.vertical = this.impulso = 0;
          if (this.paso) {
            this.tramo = this.paso.destino.tabla === i ? this.tramo + 1 : 0;
            this.paso = undefined;
          }
          break;
        }
      }
    }
    if (!this.salida) this.premio();
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    this.sobrante += min(dt, 0.25);
    while (this.sobrante + 1e-10 >= PASO) {
      this.sobrante -= PASO;
      this.pulso();
    }
  }
}
