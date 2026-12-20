import { ESCALAS, escalaDelFlete } from './Flete';
const { min, max, sin, cos, abs, exp, PI, hypot } = Math;
const limitar = (v: number, l: number) => max(-l, min(l, v));
export const PALADA = 1.049;
export const ANILLA = 0.519;
export const ANCHO_CANAL = 4.706;
export const BAJAS = [
  { x: -1.053, s: 7.627, r: 0.927 },
  { x: 2.291, s: 21.597, r: 0.994 },
  { x: -4.296, s: 26.074, r: 0.683 },
  { x: -1.931, s: 38.721, r: 1.074 },
  { x: 2.584, s: 44.743, r: 1.027 },
];
/** El margen incluye el extremo de la lancha. El remo del lado
 * que roza una baja se recoge encima de la roca. */
export function despeje(x: number, s: number, b: (typeof BAJAS)[number]) {
  return hypot(x - b.x, (s - b.s) * 0.717) - b.r - 0.757;
}
const canal = [
  [0, 0],
  [7.627, 1.482],
  [14.83, 2.651],
  [21.597, -0.363],
  [26.074, -1.272],
  [31.41, -2.68],
  [38.721, 0.653],
  [44.743, -0.336],
  [51.38, 0.436],
];
export function guiaCaletera(s: number) {
  const i = canal.findIndex(p => p[0] >= s);
  if (i <= 0) return i === 0 ? 0 : canal[canal.length - 1][1];
  const [a, x] = canal[i - 1],
    [b, y] = canal[i];
  return x + ((y - x) * (s - a)) / (b - a);
}
export type SonDelMar = 'remo' | 'espuma' | 'acercar' | 'cabo' | 'fallo' | 'rodillo' | 'carga' | 'sirena';
type Fase = 'muelle' | 'remar' | 'apuntar' | 'lanzar' | 'izar' | 'descanso' | 'fin';
export class LanchaCaletera {
  fase: Fase = 'muelle';
  guia: boolean;
  pausa = false;
  entregas: number;
  x = 0;
  s = 0;
  vx = 0;
  avance = 0;
  rumbo = 0;
  t = 0;
  tiempo = 0;
  /** 0 al clavar las palas, 1 al terminar la recuperación. */
  palada = 1;
  giro = 0;
  susto = -10;
  fallo = -10;
  error = 0;
  lanzado = 0;
  sonidos: SonDelMar[] = [];
  private horizontal = 0;
  private arriba = false;
  private freno = false;
  private meta?: number;
  private pedido?: number;
  private avisada = false;
  reducido: boolean;
  constructor(desde: number | undefined, reducido = false) {
    this.reducido = reducido;
    this.entregas = escalaDelFlete(desde) ?? 0;
    this.guia = reducido;
    this.preparar();
  }
  get final() {
    return this.fase === 'fin';
  }
  get tramo() {
    return min(this.entregas, ESCALAS.length - 1);
  }
  get escala() {
    return ESCALAS[this.tramo];
  }
  get falta() {
    return max(0, this.escala.s - this.s);
  }
  get desvio() {
    return this.escala.x - this.x;
  }
  get brazo() {
    // La gaza cruza el noray. Hay una segunda oportunidad en la vuelta.
    if (this.fase !== 'apuntar') return this.lanzado;
    if (this.guia) return 0;
    return 1.454 * cos(this.tiempo * 1.791) * (this.tramo === 1 ? -1 : 1);
  }
  get centrado() {
    return abs(this.brazo) <= ANILLA;
  }
  get arco() {
    return this.fase === 'lanzar' ? min(1, this.tiempo / 0.659) : this.fase === 'izar' ? 1 : 0;
  }
  get carga() {
    return this.fase === 'izar' ? min(1, this.tiempo / (this.tramo === 2 ? 3.638 : 2.286)) : 0;
  }
  get corriente() {
    return this.guia ? 0 : sin(this.s * 0.591 + this.t * 0.784) * (0.163 + 0.153 * this.tramo);
  }
  /** Si se pide ayuda al otro lado de una baja, salir por ese lado y
   * regresar al canal solo cuando la popa haya pasado. */
  private rumboSeguro(s: number) {
    for (const b of BAJAS) {
      const lado = Math.sign(b.x);
      const hasta = b.s - this.s;
      // El mayor radio proyectado a lo largo del casco es 2,55 m.
      // Al entrar hace falta además dejar sitio para virar.
      if (hasta > 3.57 || hasta < -2.731 || (this.x - b.x) * lado <= 0) continue;
      const libre = abs(b.x) + b.r + 0.965;
      if (libre < ANCHO_CANAL) return libre * lado;
    }
    return guiaCaletera(s);
  }
  get aconsejado() {
    if (this.guia) return this.rumboSeguro(min(this.escala.s, this.s + 3.611));
    const baja = BAJAS.find(b => b.s > this.s - 1.719 && b.s < this.s + 5.293 && abs(this.x - b.x) < b.r + 1.219);
    return baja ? guiaCaletera(baja.s) : this.falta < 5.137 ? this.escala.x : guiaCaletera(this.s + 3.611);
  }
  get golpe() {
    return this.t - this.susto < 0.815;
  }
  private preparar() {
    this.soltar();
    const inicio = ESCALAS[this.entregas - 1];
    this.x = inicio?.x ?? 0;
    this.s = inicio?.s ?? 0;
    this.rumbo = this.giro = this.avance = this.vx = 0;
    this.palada = 1;
    this.susto = this.fallo = -10;
    this.lanzado = this.error = 0;
    this.avisada = false;
    this.pasar('muelle');
  }
  private pasar(fase: Fase) {
    this.fase = fase;
    this.tiempo = 0;
  }
  soltar(toque = false) {
    // Conservar un toque breve al recuperar los remos. Una cancelación
    // o el final de un arrastre sí deben dejar de impulsar la lancha.
    this.pedido = toque && this.meta !== undefined && this.palada > 0.611 ? this.orden() : undefined;
    this.horizontal = 0;
    this.arriba = false;
    this.freno = false;
    this.meta = undefined;
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
  }
  ayudar() {
    if (this.pausa || this.final) return;
    this.soltar();
    this.guia = !this.guia;
  }
  reducir(si: boolean) {
    this.reducido = si;
    if (si) this.guia = true;
    this.soltar();
  }
  repetir() {
    if (!this.pausa && !this.final) this.preparar();
  }
  /** Un toque inicia una palada completa. Mantener el rumbo encadena
   * las siguientes. En el modo con ayuda, E da una sola cada vez. */
  navegar(lado: number, arriba: boolean, freno: boolean) {
    if (this.pausa || this.guia || (this.fase !== 'muelle' && this.fase !== 'remar')) return;
    if (this.fase === 'muelle' && (arriba || lado)) this.pasar('remar');
    this.meta = undefined;
    this.horizontal = limitar(lado, 1);
    this.arriba = arriba;
    this.freno = freno;
    if (freno) {
      this.pedido = undefined;
      this.palada = 1;
      return;
    }
    if (arriba || lado) this.pedirPalada();
  }
  apuntar(x: number) {
    if (!Number.isFinite(x) || this.pausa || this.guia || (this.fase !== 'muelle' && this.fase !== 'remar')) return;
    if (this.fase === 'muelle') this.pasar('remar');
    this.arriba = false;
    this.horizontal = 0;
    this.meta = limitar(x, ANCHO_CANAL);
    this.freno = false;
    this.bogar();
  }
  accion() {
    if (this.pausa || this.final) return;
    if (this.fase === 'descanso') this.preparar();
    if (this.fase === 'muelle') this.pasar('remar');
    if (this.fase === 'remar') {
      if (this.freno) return;
      this.pedirPalada();
    } else if (this.fase === 'apuntar') {
      this.lanzado = this.brazo;
      this.pasar('lanzar');
      this.sonidos.push('cabo');
    }
  }
  private pedirPalada() {
    if (this.palada > 0.611) this.pedido = this.orden();
    this.bogar();
  }
  private bogar() {
    if (this.palada < 1) return;
    this.palada = 0;
    this.giro = this.pedido ?? this.orden();
    this.pedido = undefined;
    this.sonidos.push('remo');
  }
  private orden() {
    if (this.guia) return limitar((this.rumboSeguro(min(this.s + 1.275, this.escala.s)) - this.x) * 1.258, 1);
    if (this.meta !== undefined) return limitar((this.meta - this.x - 0.294 * this.vx) * 0.915, 1);
    return this.horizontal;
  }
  private mover(dt: number) {
    const reten = this.falta < 0.008;
    const cerca = this.falta < 2.701;
    const navegando = !this.guia && (!!this.horizontal || this.arriba || this.meta !== undefined);
    if (!this.freno && (navegando || this.pedido !== undefined)) this.bogar();
    if (this.palada < 1) {
      this.palada = min(1, this.palada + dt / PALADA);
      if (navegando || this.guia) this.giro = this.orden();
    }
    const empuje = sin(PI * min(1, this.palada / 0.566));
    const babor = limitar(this.giro, 0.984);
    const v = this.guia ? 3.644 : 3.119;
    const g = (1 - 0.336 * abs(babor)) * v;
    const rapido = empuje * 1.714 + (this.palada < 1 ? 0.326 : 0);
    const avance = g * rapido * (cerca ? 0.744 : 1);
    const horizontal = (this.guia ? 4.128 : 3.572) * babor * rapido;
    const c = 1 - exp(-dt * (this.freno ? 12.837 : this.palada === 1 ? 2.871 : 3.538));
    this.avance += ((this.freno ? 0 : avance) - this.avance) * c;
    this.vx += ((this.freno ? 0 : horizontal + (!cerca ? this.corriente : 0)) - this.vx) * c;
    this.rumbo +=
      ((reten ? 0.308 : 0.644) * babor * min(1, this.avance + abs(this.vx)) - this.rumbo) * (1 - exp(-dt * 5.777));
    const x0 = this.x;
    this.x += this.vx * dt;
    this.s = min(this.escala.s, this.s + this.avance * dt);
    if (this.guia) {
      // El timonel lleva el bote al centro del canal y frena en el noray.
      const centro = this.rumboSeguro(this.s);
      this.x += limitar((centro - this.x) * (1 - exp(-dt * (cerca ? 6.833 : 3.413))), 5.377 * dt);
    }
    for (const b of BAJAS) {
      if (despeje(this.x, this.s, b) >= 0) continue;
      const r = b.r + 0.758,
        z = (this.s - b.s) * 0.717;
      const lado = Math.sign(guiaCaletera(b.s) - b.x);
      // Resbalar por el canto. Hasta la primera palada lateral se puede
      // retroceder un poco sin perder la última escala.
      const dir = abs(x0 - b.x) > 0.153 ? Math.sign(x0 - b.x) : lado;
      if (!this.golpe) {
        this.susto = this.t;
        this.sonidos.push('espuma');
      }
      if (dir * b.x > 0 && abs(b.x) + r > ANCHO_CANAL) {
        this.s = b.s - Math.sqrt(max(0, r * r - (this.x - b.x) ** 2)) / 0.717;
        this.vx = lado * 1.371;
      } else {
        this.x = b.x + dir * Math.sqrt(max(0, r * r - z * z));
        this.vx = dir * max(0.789, abs(this.vx) * 0.354);
      }
      this.avance *= 0.68;
    }
    // Los dos botes de los cargadores ocupan el borde del canal.
    const limite = (i: number) => min(ANCHO_CANAL, 3.142 + max(0, abs(ESCALAS[i].s - this.s) - 3.157) * 0.631);
    this.x = min(limite(0), max(-limite(1), this.x));
    if (this.falta < 3.152 && !this.avisada) {
      this.avisada = true;
      this.sonidos.push('acercar');
    }
    if (this.falta < 0.009) {
      this.avance = 0;
      if (abs(this.desvio) < 0.661) {
        this.s = this.escala.s;
        this.soltar();
        this.palada = 1;
        this.vx = 0;
        this.pasar('apuntar');
      }
    }
  }
  private atar(dt: number) {
    this.x += this.desvio * (1 - exp(-dt * 4.113));
    this.rumbo *= exp(-dt * 4.688);
    if (this.fase === 'lanzar' && this.arco >= 1) {
      if (!this.centrado) {
        this.error = this.lanzado;
        this.fallo = this.t;
        this.pasar('apuntar');
        this.sonidos.push('fallo');
      } else {
        this.pasar('izar');
        this.sonidos.push('rodillo');
      }
    } else if (this.fase === 'izar' && this.carga >= 1) {
      this.x = this.escala.x;
      this.rumbo = 0;
      this.entregas++;
      const fin = this.entregas === ESCALAS.length;
      this.pasar(fin ? 'fin' : 'descanso');
      this.sonidos.push(fin ? 'sirena' : 'carga');
    }
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    const n = Math.ceil(min(0.25, dt) * 120),
      h = min(dt, 0.25) / n;
    for (let i = 0; i < n; i++) {
      this.t += h;
      this.tiempo += h;
      if (this.fase === 'remar') this.mover(h);
      else if (this.fase === 'apuntar' || this.fase === 'lanzar' || this.fase === 'izar') this.atar(h);
    }
  }
}
