import { AGUADAS, aCubierto, columna, fila, frena, recuperarSurco, type Surco } from './Surcos';

export type SonAguada = 'paso' | 'plantar' | 'recoger' | 'seco' | 'canal' | 'lluvia';
type Gesto = 'plantar' | 'recoger' | 'piedra' | 'lleno';
const { min, max, abs, atan2, cos, sin, sign } = Math;

/** Se conservan tantos aciertos del jugador como sea posible. Hay varias
 * soluciones. Si sobran matos fuera de los cruces, primero se recuperan. */
function sugerir(ronda: number, matos: number[]) {
  const { macetas, vientos, plantas } = AGUADAS[ronda];
  let mejor: number[] = [];
  let comunes = -1;
  const elegidas: number[] = [];
  function buscar(inicio: number, n: number) {
    const faltan = plantas - elegidas.length;
    if (n + faltan <= comunes) return;
    if (!faltan) {
      if (aCubierto(vientos, elegidas)) {
        mejor = [...elegidas];
        comunes = n;
      }
      return;
    }
    for (let i = inicio; i <= macetas.length - faltan; i++) {
      elegidas.push(macetas[i]);
      buscar(i + 1, n + Number(matos.includes(macetas[i])));
      elegidas.pop();
    }
  }
  buscar(0, 0);
  return matos.find(i => !mejor.includes(i)) ?? mejor.find(i => !matos.includes(i));
}

export class Aguadas {
  readonly ronda: number;
  readonly matos: number[];
  readonly sonidos: SonAguada[] = [];
  readonly cortes = Array<number>(8).fill(4);
  readonly agua = Array<number>(8).fill(0);
  readonly brotes = Array<number>(16).fill(0);
  celda: number;
  guiada = false;
  pausa = false;
  reservado = false;
  reducida = false;
  x: number;
  z: number;
  giro = -2.36;
  t = 0;
  paso = 0;
  andando = false;
  mano = 0;
  lluvia = 0;
  completa = false;
  limpios = 0;
  cambios = 0;
  aviso?: Gesto | 'doblado';
  pista?: number;
  private pie = 0;
  constructor(inicio?: Surco, guiada = false, reducida = false) {
    const marca = recuperarSurco(inicio);
    this.ronda = marca?.ronda ?? 0;
    this.matos = marca?.matos ?? [];
    this.celda = marca?.celda ?? this.plano.inicio;
    this.x = columna(this.celda);
    this.z = fila(this.celda);
    this.guiada = guiada;
    this.reducida = reducida;
    this.actualizarCanales();
    this.asentar(1);
  }
  get plano() {
    return AGUADAS[this.ronda];
  }
  get activa() {
    return !this.pausa && !this.completa;
  }
  get fin() {
    return this.completa && this.ronda === AGUADAS.length - 1;
  }
  get libres() {
    return this.plano.plantas - this.matos.length;
  }
  get foco() {
    return this.guiada && this.pista !== undefined ? this.pista : this.celda;
  }
  get marca(): Surco | undefined {
    if (this.fin) return undefined;
    if (this.completa) return { ronda: this.ronda + 1, matos: [], celda: AGUADAS[this.ronda + 1].inicio };
    return { ronda: this.ronda, matos: [...this.matos], celda: this.celda };
  }
  gesto(i = this.foco): Gesto {
    if (!this.plano.macetas.includes(i)) return 'piedra';
    if (this.matos.includes(i)) return 'recoger';
    return this.libres ? 'plantar' : 'lleno';
  }
  private actualizarCanales() {
    let limpios = 0;
    this.cortes.fill(4);
    for (const v of this.plano.vientos) {
      for (const i of this.matos) if (frena(i, v)) this.cortes[v] = min(this.cortes[v], v < 4 ? columna(i) : fila(i));
      if (this.cortes[v] < 4) limpios++;
    }
    this.limpios = limpios;
    this.completa = limpios === this.plano.vientos.length;
    this.pista = this.completa ? undefined : sugerir(this.ronda, this.matos);
  }
  mover(dx: number, dz: number) {
    if (!this.activa || this.guiada || !Number.isInteger(dx) || !Number.isInteger(dz)) return;
    const x = columna(this.celda) + sign(dx),
      z = fila(this.celda) + sign(dz);
    if (x >= 0 && x < 4 && z >= 0 && z < 4) this.ir(4 * z + x, false);
  }
  ir(i: number, accion = true) {
    if (!this.activa || !Number.isInteger(i) || i < 0 || i > 15) return;
    if (this.guiada && i !== this.pista) return;
    this.aviso = undefined;
    this.celda = i;
    this.reservado = accion;
    this.andar(0);
  }
  accion() {
    if (!this.reservado) this.ir(this.foco);
  }
  cambiarGuia() {
    if (!this.activa) return;
    this.guiada = !this.guiada;
    this.reservado = false;
    this.aviso = undefined;
  }
  private colocar() {
    this.reservado = false;
    this.aviso = this.gesto(this.celda);
    if (this.aviso === 'lleno' || this.aviso === 'piedra') {
      this.sonidos.push('seco');
      return;
    }
    if (this.aviso === 'plantar') this.matos.push(this.celda);
    else this.matos.splice(this.matos.indexOf(this.celda), 1);
    this.sonidos.push(this.aviso);
    this.mano = this.reducida ? 0 : 1;
    this.cambios++;
    const antes = this.limpios;
    this.actualizarCanales();
    if (this.completa) this.sonidos.push('lluvia');
    else if (this.limpios > antes) this.sonidos.push('canal');
    else if (this.aviso === 'plantar') this.aviso = 'doblado';
    if (this.reducida) {
      this.asentar(1);
      if (this.completa) this.lluvia = 2.45;
    }
  }
  pausar() {
    if (!this.completa) {
      this.pausa = !this.pausa;
      this.sonidos.length = 0;
    }
  }
  /** Los caminos discurren junto a las macetas. Al cambiar de dirección
   * se termina el paso transversal para no atravesar el mato en diagonal. */
  private andar(dt: number) {
    const dx = columna(this.celda) - this.x,
      dz = fila(this.celda) - this.z;
    const porX = Number.isInteger(this.z) && dx !== 0;
    const delta = porX ? dx : dz;
    const paso = sign(delta) * min(abs(delta), this.reducida ? 4 : dt * 5.61);
    if (porX) this.x += paso;
    else this.z += paso;
    if (this.reducida) {
      this.x = columna(this.celda);
      this.z = fila(this.celda);
    }
    this.andando = this.x !== columna(this.celda) || this.z !== fila(this.celda);
    const a = this.andando ? atan2(porX ? dx : 0, porX ? 0 : dz) : this.fin && this.lluvia > 0.62 ? 0.77 : -2.36;
    if (this.reducida) this.giro = a;
    else this.giro += atan2(sin(a - this.giro), cos(a - this.giro)) * min(1, dt * 19);
    if (!this.reducida) this.paso += abs(paso) * 8.67;
    if (this.andando && Math.floor(this.paso / Math.PI) > this.pie) {
      this.pie = Math.floor(this.paso / Math.PI);
      this.sonidos.push('paso');
    }
    if (!this.andando && this.reservado) this.colocar();
  }
  private asentar(dt: number) {
    const mover = (a: number, b: number, k: number) => a + sign(b - a) * min(abs(b - a), dt * k);
    for (const v of this.plano.vientos) this.agua[v] = mover(this.agua[v], Number(this.cortes[v] < 4), 1.81);
    for (const i of this.plano.macetas) this.brotes[i] = mover(this.brotes[i], Number(this.matos.includes(i)), 3.53);
    this.mano = max(0, this.mano - dt * 2.7);
  }
  actualizar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    dt = min(dt, 0.1);
    if (!this.reducida) this.t += dt;
    this.andar(dt);
    this.asentar(this.reducida ? 1 : dt);
    if (this.completa) this.lluvia = this.reducida ? 2.45 : min(2.45, this.lluvia + dt);
  }
}
