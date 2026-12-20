import { TRAMOS_CALMAS, tramoGueldes } from './EscamaTacoron';

const { max, min, sin, abs, exp } = Math;
export type Entrada = 'grieta' | 'aguja' | 'sombra';
export type Canal = { x: number; s: number; tipo: Entrada };
export const ANCHO_AGUA = 4.624,
  ABIERTO = 1.347,
  JUNTO = 0.176;
// Distancias desde el centro hasta el borde del bajón, con el banco más largo.
const PROA = 1.663,
  COLA = 1.617;
// Los gueldes navegan hacia +s. La cámara no gira al doblar una roca.
const bajos: [number, Entrada][][] = [
  [
    [-0.923, 'grieta'],
    [0.915, 'aguja'],
    [1.818, 'grieta'],
    [-0.255, 'aguja'],
  ],
  [
    [0.686, 'aguja'],
    [-1.574, 'grieta'],
    [0.119, 'sombra'],
    [1.89, 'grieta'],
    [-0.861, 'aguja'],
  ],
  [
    [1.521, 'grieta'],
    [-1.378, 'aguja'],
    [0.188, 'sombra'],
    [1.217, 'aguja'],
    [-1.977, 'grieta'],
    [0.448, 'sombra'],
  ],
];
export const BAJONES: readonly Canal[][] = bajos.map(fila =>
  fila.map(([x, tipo], i) => ({ x, tipo, s: 4.683 + i * 6.38 })),
);
export function bocas(c: Canal) {
  return c.tipo === 'grieta' ? [c.x] : [c.x - ABIERTO, c.x + ABIERTO];
}
export const amplitud = (tipo: Entrada) => (tipo === 'grieta' ? 1.24 : tipo === 'aguja' ? 0.922 : 1.04);
export type EcoAgua = 'arrancar' | 'abrir' | 'juntar' | 'aviso' | 'corriente' | 'sumar' | 'susto' | 'alivio' | 'movil';
type Parte = 'lista' | 'nadar' | 'respiro' | 'llegada';
type Orden = 'abrir' | 'juntar' | 'izquierda' | 'derecha' | 'bien';

export class BancoDeGueldes {
  parte: Parte = 'lista';
  guia: boolean;
  pausa = false;
  tramos: number;
  paso = 0;
  x = 0;
  s = 0;
  vx = 0;
  t = 0;
  ultimo = -10;
  sobresalto = -10;
  espera = false;
  cruzando = false;
  abrir = false;
  a = 0;
  olas: EcoAgua[] = [];
  private guiado = false;
  private avisado = false;
  private desde = 0;
  private meta?: number;
  private reten = 0;
  private horizontal = 0;
  private vertical = 0;

  reducido: boolean;
  constructor(desde: number | undefined, reducido: boolean) {
    this.reducido = reducido;
    this.tramos = tramoGueldes(desde) ?? 0;
    this.guia = reducido;
  }
  get tramo() {
    return this.tramos - Number(this.parte === 'respiro' || this.final);
  }
  get canales() {
    return BAJONES[this.tramo];
  }
  get siguiente() {
    return this.canales[min(this.canales.length - 1, this.paso)];
  }
  get distancia() {
    return this.siguiente.s - this.s;
  }
  get hueco() {
    return JUNTO + (ABIERTO - JUNTO) * this.a;
  }
  get final() {
    return this.parte === 'llegada';
  }
  get nadando() {
    return this.parte === 'nadar';
  }
  get corriente() {
    return this.guia || this.cruzando || this.espera || !this.nadando
      ? 0
      : (0.11 + 0.29 * this.tramo) * sin(this.s * 0.768 + this.tramo * 1.684);
  }
  get orden(): Orden {
    const c = this.siguiente;
    if (this.abrir !== (c.tipo !== 'grieta')) return this.abrir ? 'juntar' : 'abrir';
    if (this.guia) return 'bien';
    const dx = c.x - this.x;
    return abs(dx) <= this.margen ? 'bien' : dx > 0 ? 'derecha' : 'izquierda';
  }
  get margen() {
    return amplitud(this.siguiente.tipo) - (this.siguiente.tipo === 'grieta' ? 0.57 : 0.379);
  }
  get faltan() {
    return this.canales.length - this.paso;
  }
  get enPaso() {
    return this.cruzando || (this.guia && this.guiado);
  }
  soltar() {
    this.horizontal = 0;
    this.vertical = 0;
    this.meta = undefined;
  }
  rumbo(x: number, ritmo = 0) {
    if (!this.nadando || this.guia || this.pausa) return;
    this.horizontal = max(-1, min(1, x));
    this.vertical = max(-1, min(1, ritmo));
    if (x) this.meta = undefined;
  }
  apuntar(x: number) {
    if (!this.nadando || this.guia || this.pausa || !Number.isFinite(x)) return;
    this.horizontal = 0;
    this.meta = max(-ANCHO_AGUA, min(ANCHO_AGUA, x));
  }
  pausar() {
    this.pausa = !this.pausa;
    this.soltar();
    this.olas.length = 0;
  }
  ayudar(activar = !this.guia) {
    this.guia = activar;
    this.guiado = false;
    this.soltar();
  }
  reducir(activar: boolean) {
    this.reducido = activar;
    if (activar) this.ayudar(true);
  }
  repetir() {
    if (!this.nadando || this.pausa) return;
    this.arrancar();
  }
  private arrancar() {
    this.parte = 'nadar';
    this.paso = 0;
    this.x = this.s = this.vx = 0;
    this.abrir = this.avisado = this.guiado = this.cruzando = this.espera = false;
    this.reten = this.a = 0;
    this.ultimo = this.sobresalto = -10;
    this.soltar();
    this.olas.length = 0;
    this.olas.push('arrancar');
  }
  accion() {
    if (this.pausa || this.final || this.cruzando) return;
    if (!this.nadando) return this.arrancar();
    // En modo por turnos, confirmar un paso ya alineado no deshace la formación.
    if (this.guia) {
      if (this.guiado) return;
      if (this.orden === 'bien') {
        this.guiado = true;
        return;
      }
      this.guiado = true;
    }
    this.abrir = !this.abrir;
    this.olas.push(this.abrir ? 'abrir' : 'juntar');
  }
  private ganar() {
    this.ultimo = this.t;
    this.paso++;
    this.olas.push('sumar');
    this.espera = this.avisado = this.guiado = this.cruzando = false;
    this.reten = 0;
    if (this.paso !== this.canales.length) return;
    this.tramos++;
    this.soltar();
    this.parte = this.tramos === TRAMOS_CALMAS ? 'llegada' : 'respiro';
    this.olas.push(this.final ? 'movil' : 'alivio');
  }

  private mover(dt: number) {
    if (this.cruzando) {
      this.s += dt * 2.613;
      const u = min(1, (PROA - this.distancia) / (PROA + COLA));
      this.x = this.desde + (this.siguiente.x - this.desde) * u * u * (3 - 2 * u);
      if (this.distancia <= -COLA) this.ganar();
      return;
    }
    const objetivo = this.guia ? this.siguiente.x : this.meta;
    const alPunto = objetivo !== undefined;
    const dx = alPunto ? objetivo - this.x : 0;
    const empuje = alPunto ? max(-4.937, min(4.937, dx * 9.237)) : 4.33 * this.horizontal + this.corriente;
    this.vx += (empuje - this.vx) * (1 - exp(-16.176 * dt));
    const objetivoA = Number(this.abrir);
    this.a += max(-dt * 3.23, min(dt * 3.23, objetivoA - this.a));
    // Durante el giro los últimos peces aún llevan el rumbo anterior.
    const limite = ANCHO_AGUA - this.hueco - 0.882 - 0.334 * sin(Math.PI * this.a);
    const siguiente = this.x + this.vx * dt;
    this.x = max(-limite, min(limite, siguiente));
    if (alPunto && abs(dx) < 0.009) {
      this.x = max(-limite, min(limite, objetivo));
      this.vx = 0;
    }
    const rapido = this.vertical >= 0 ? 1 + 0.457 * this.vertical : 1 + 0.69 * this.vertical;
    const avance = this.guia ? 2.391 : (1.471 + this.tramo * 0.237) * rapido;
    if (!this.avisado && this.distancia < 3.19 && this.siguiente.tipo === 'sombra') {
      this.avisado = true;
      this.olas.push('aviso');
    }
    this.s = min(this.siguiente.s - PROA, this.s + dt * avance);
    if (this.distancia > PROA + 0.0001) return;
    const listo = this.orden === 'bien' && abs(this.x - this.siguiente.x) <= this.margen && this.a === objetivoA;
    if (!listo || (this.guia && !this.guiado)) {
      if (!this.espera) {
        this.espera = true;
        if (!this.guia) {
          this.sobresalto = this.t;
          this.olas.push('susto');
        }
      }
      this.reten = 0;
      return;
    }
    // Frenar con espacio para el morro y esperar al último pez.
    this.reten += dt;
    if (this.reten < (this.espera ? 0.12 : 0.04)) return;
    this.cruzando = true;
    this.espera = false;
    this.vx = 0;
    this.desde = this.x;
    if (this.siguiente.tipo === 'sombra') this.olas.push('corriente');
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    const n = Math.ceil(min(dt, 0.25) * 90);
    const h = min(dt, 0.25) / n;
    for (let i = 0; i < n; i++) {
      this.t += h;
      if (this.nadando) this.mover(h);
    }
  }
}
