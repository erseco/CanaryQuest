/** La plaza del Mentidero. La masa está reposada. Cada cara conserva
 * su propio calor aunque se le dé la vuelta antes de tiempo. El reloj
 * solo avanza cuando el budare está en primer plano y sin pausar. */
export const RECETA = 'receta-de-mireya';
export const QUESO = 1,
  AGUACATE = 2;
export const PEDIDOS = [QUESO, AGUACATE, QUESO | AGUACATE] as const;
export const SECTORES = 6;
const BORDE = (1 << SECTORES) - 1;
const SEGUNDOS = [4.1, 3.65, 3.22];
export const PASADA = 1.68;
export const A_PUNTO = 1;
const IDEAL = 1.23;
export type Cara = 0 | 1;
type Sitio = Cara | 'tabla' | 'plato';
export interface TurnoArepas {
  pedido: number;
  borde: number;
  sitio: Sitio;
  calor: [number, number];
  relleno: number;
  parejas: number;
  sinPrisa: boolean;
}

export type FaseArepa = 'masa' | 'redonda' | 'asar' | 'pasada' | 'rellenar' | 'servir' | 'fin';
function inicial(sinPrisa = false, pedido = 0, parejas = 0): TurnoArepas {
  return { pedido, borde: 0, sitio: 'tabla', calor: [0, 0], relleno: 0, parejas, sinPrisa };
}
const entero = (n: unknown, max: number): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
export function recuperarTurno(d: unknown): TurnoArepas | undefined {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return;
  const { pedido, parejas, sinPrisa, borde, sitio, calor, relleno } = d as Partial<TurnoArepas>;
  if (!entero(pedido, PEDIDOS.length)) return;
  const s = inicial(sinPrisa === true, pedido, entero(parejas, pedido) ? parejas : 0);
  if (pedido === PEDIDOS.length || !entero(borde, BORDE)) return s;
  s.borde = borde;
  if (
    borde !== BORDE ||
    (sitio !== 0 && sitio !== 1 && sitio !== 'plato') ||
    !Array.isArray(calor) ||
    calor.length !== 2 ||
    !calor.every(n => Number.isFinite(n) && n >= 0 && n <= PASADA) ||
    calor[0] === undefined ||
    calor[1] === undefined
  )
    return s;
  if (sitio === 'plato') {
    if (!calor.every(n => n >= A_PUNTO && n < PASADA)) return s;
    if (entero(relleno, 3) && (relleno & PEDIDOS[pedido]) === relleno) s.relleno = relleno;
  } else if (calor[1 - sitio] === PASADA) return s;
  s.sitio = sitio;
  s.calor = [calor[0], calor[1]];
  return s;
}

export class Budare {
  readonly turno: TurnoArepas;
  constructor(d?: TurnoArepas) {
    this.turno = recuperarTurno(d) ?? inicial();
  }
  guardar(): TurnoArepas {
    return { ...this.turno, calor: [...this.turno.calor] };
  }
  get fase(): FaseArepa {
    const { pedido, borde, sitio, calor, relleno } = this.turno;
    if (pedido === PEDIDOS.length) return 'fin';
    if (sitio === 'tabla') return borde === BORDE ? 'redonda' : 'masa';
    if (sitio === 'plato') return relleno === PEDIDOS[pedido] ? 'servir' : 'rellenar';
    return calor[sitio] >= PASADA ? 'pasada' : 'asar';
  }
  get cociendo() {
    const t = this.turno;
    return typeof t.sitio === 'number' ? t.calor[t.sitio] : 0;
  }
  get doradas() {
    return this.turno.calor.every(n => n >= A_PUNTO && n < PASADA);
  }
  get parejas() {
    const [a, b] = this.turno.calor;
    return this.doradas && Math.abs(a - b) <= 0.199;
  }
  get falta() {
    const t = this.turno;
    return (PEDIDOS[t.pedido] ?? 0) & ~t.relleno;
  }
  get siguiente() {
    for (let i = 0; i < SECTORES; i++) if (!(this.turno.borde & (1 << i))) return i;
    return -1;
  }
  /** El borde recuerda dónde se ha presionado. Un segundo toque en
   * el mismo sitio no estropea el trabajo ni cuenta por otro sector. */
  palmear(i: number) {
    if (this.fase !== 'masa' || !entero(i, SECTORES - 1) || this.turno.borde & (1 << i)) return false;
    this.turno.borde |= 1 << i;
    return true;
  }
  poner() {
    if (this.fase !== 'redonda') return false;
    this.turno.sitio = 0;
    return true;
  }
  calentar(dt: number) {
    const t = this.turno,
      i = t.sitio;
    if (typeof i !== 'number' || t.sinPrisa || !Number.isFinite(dt) || dt <= 0 || this.fase !== 'asar') return;
    t.calor[i] = Math.min(PASADA, t.calor[i] + dt / SEGUNDOS[t.pedido]);
  }
  dorar() {
    const t = this.turno,
      i = t.sitio;
    if (typeof i !== 'number' || !t.sinPrisa || this.fase !== 'asar' || t.calor[i] >= A_PUNTO) return false;
    t.calor[i] = IDEAL;
    return true;
  }
  voltear() {
    const t = this.turno;
    if (typeof t.sitio !== 'number' || this.fase !== 'asar') return false;
    t.sitio = t.sitio === 0 ? 1 : 0;
    return true;
  }
  sacar() {
    if (this.fase !== 'asar' || !this.doradas) return false;
    this.turno.sitio = 'plato';
    return true;
  }
  otraMasa() {
    if (this.fase !== 'pasada') return false;
    this.turno.sitio = 'tabla';
    this.turno.calor = [0, 0];
    return true;
  }
  rellenar(que: number) {
    if (this.fase !== 'rellenar' || (que !== QUESO && que !== AGUACATE) || !(this.falta & que)) return false;
    this.turno.relleno |= que;
    return true;
  }
  servir() {
    if (this.fase !== 'servir') return false;
    const t = this.turno;
    Object.assign(t, inicial(t.sinPrisa, t.pedido + 1, t.parejas + Number(this.parejas)));
    return true;
  }
}
