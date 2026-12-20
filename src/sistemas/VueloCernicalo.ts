import { marcaCernicalo, VISTAS_GOLFO } from './PlumaDelGolfo';

const { max, min, sin, cos, hypot, exp, abs } = Math;
export type PuntoAire = { s: number; x: number };
type Posadero = PuntoAire & { radio: number; segundos: number };
export const RUMBOS: readonly Posadero[] = [
  { s: 21.17, x: -5.32, radio: 2.037, segundos: 1.75 },
  { s: 43.71, x: 1.379, radio: 1.796, segundos: 2.138 },
  { s: 62.466, x: -3.912, radio: 1.58, segundos: 2.326 },
  { s: 84.137, x: -0.111, radio: 1.449, segundos: 2.562 },
];
const acotar = (v: number, a: number, b: number) => min(b, max(a, v));
const origen = { s: 0, x: 0 };
export const PROFUNDIDAD = 90;
export const margenAire = (s: number) => min(9.26, 3.892 + s * 0.51);
export type FaseAire = 'salida' | 'planeo' | 'cernido' | 'vista';
export type SonidoAire = 'salto' | 'freno' | 'centro' | 'primera' | 'segunda' | 'hallazgo' | 'premio';

/** s avanza hacia la costa, x es el desplazamiento perpendicular hacia
 * el mar. Se puede retroceder y recorrer los laterales de cada zona.
 * Cernirse abre la cola, reduce la velocidad y deja sentir el viento. */
export class VueloCernicalo {
  fase: FaseAire = 'salida';
  vistos: number;
  pausa = false;
  guia: boolean;
  reducido: boolean;
  libre = false;
  s = 0;
  x = 0;
  vx = 0;
  vs = 0;
  t = 0;
  tiempoVista = 0;
  presentacion = 1;
  freno = 1;
  fijacion = 0;
  readonly sonidos: SonidoAire[] = [];
  private dx = 0;
  private ds = 0;
  private antes = 0;
  private destino?: PuntoAire;
  private entrar = 0;
  private parte = 0;
  constructor(n = 0, reducido = false, guia = reducido) {
    this.vistos = marcaCernicalo(n) ?? 0;
    this.reducido = reducido;
    this.guia = guia;
    this.repetir();
  }
  get fin() {
    return this.vistos === VISTAS_GOLFO;
  }
  get vista() {
    return this.fase === 'vista';
  }
  get indice() {
    return max(0, min(RUMBOS.length - 1, this.vistos - Number(this.vista && !this.libre)));
  }
  get meta() {
    return RUMBOS[this.indice];
  }
  get error() {
    return hypot(this.meta.s - this.s, this.meta.x - this.x);
  }
  get cerca() {
    return !this.libre && this.error <= this.meta.radio;
  }
  get mirando() {
    return this.fase === 'cernido' && this.cerca;
  }
  get activo() {
    return !this.pausa && !this.vista;
  }
  get viento() {
    if (this.guia || this.reducido || this.vista || this.fase === 'salida') return 0;
    const n = this.indice;
    const a = sin(this.t * 0.731 + this.s * 0.13) + 0.67 * cos(this.t * 0.392 + n * 1.41);
    return (0.296 + 0.188 * n) * a;
  }
  get avance() {
    return this.vista ? 1 : min(1, this.fijacion / this.meta.segundos);
  }
  get tramo() {
    const a = this.vistos && !this.libre ? RUMBOS[this.vistos - 1].s : 0;
    return this.vista ? 1 : acotar((this.s - a) / ((this.libre ? PROFUNDIDAD : this.meta.s) - a), 0, 1);
  }
  private poner(p: PuntoAire) {
    this.x = p.x;
    this.s = p.s;
    this.vx = this.vs = 0;
    this.soltar();
  }
  soltar() {
    this.dx = this.ds = 0;
    this.destino = undefined;
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
  }
  repetir() {
    if (this.pausa || this.vista) return;
    const a = this.vistos && !this.libre ? RUMBOS[this.vistos - 1] : origen;
    this.poner(a);
    this.fase = 'salida';
    this.presentacion = 1;
    this.tiempoVista = this.fijacion = this.parte = this.entrar = this.antes = 0;
    this.freno = 1;
    this.sonidos.length = 0;
  }
  volarLibre() {
    if (this.pausa || !this.fin || this.libre) return;
    this.libre = true;
    this.guia = false;
    this.fase = 'cernido';
    this.freno = 1;
    this.soltar();
  }
  ayudar() {
    if (this.pausa || this.libre || this.vista) return;
    this.guia = !this.guia;
    this.soltar();
    this.vx = this.vs = 0;
    if (this.guia && this.fase === 'cernido' && !this.cerca) this.fase = 'salida';
    if (this.guia && this.reducido && this.fase === 'planeo') {
      this.poner(this.meta);
      this.cernir();
      this.freno = 1;
    }
  }
  reducir(v: boolean) {
    this.reducido = v;
    if (!this.libre && v) {
      this.guia = true;
      this.vx = this.vs = 0;
      if (this.fase === 'planeo' || this.fase === 'cernido') {
        this.poner(this.meta);
        this.cernir();
        this.freno = 1;
      }
    }
    this.soltar();
  }
  private get limite() {
    return !this.libre && this.vistos ? RUMBOS[this.vistos - 1].s - 1.931 : 0;
  }
  private get largo() {
    return this.libre ? PROFUNDIDAD : this.meta.s + 3.912;
  }
  private planear() {
    this.fase = 'planeo';
    this.sonidos.push('salto');
  }
  private cernir() {
    this.fase = 'cernido';
    this.sonidos.push('freno');
  }
  dirigir(x: number, s: number) {
    if (!this.activo || this.guia || !Number.isFinite(x + s)) return;
    this.soltar();
    if (this.fase === 'salida' && (x || s)) this.planear();
    const m = max(1, hypot(x, s));
    this.dx = x / m;
    this.ds = s / m;
  }
  tocar(x: number, s: number) {
    if (!this.activo || this.guia || !Number.isFinite(x + s)) return;
    this.soltar();
    const d = acotar(s, this.limite, this.largo);
    this.destino = { x: acotar(x, -margenAire(d), margenAire(d)), s: d };
    if (this.fase === 'salida' || (this.fase === 'cernido' && hypot(this.x - x, this.s - s) > 4.47)) this.planear();
  }
  accion() {
    if (this.pausa) return;
    this.soltar();
    if (this.vista) {
      if (this.fin) return;
      this.vx = this.vs = 0;
      this.fijacion = this.parte = this.entrar = this.antes = 0;
      this.planear();
    } else if (this.fase === 'salida') this.planear();
    else if (this.fase === 'planeo') {
      if (!this.guia) this.cernir();
    } else if (this.guia) {
      if (this.cerca) this.hallazgo();
      else this.planear();
    } else this.planear();
    if (this.guia && this.fase === 'planeo' && this.reducido) {
      this.poner(this.meta);
      this.cernir();
      this.freno = 1;
    }
  }

  private hallazgo() {
    this.soltar();
    this.vx = this.vs = 0;
    this.fase = 'vista';
    this.vistos++;
    this.fijacion = this.meta.segundos;
    this.tiempoVista = 0;
    this.sonidos.push(this.fin ? 'premio' : 'hallazgo');
  }
  private paso(dt: number) {
    const { meta } = this;
    const cernido = this.fase === 'cernido';
    const viento = this.viento;
    const d = this.guia ? meta : this.destino;
    let x: number, s: number;
    if (d) {
      const dx = d.x - this.x,
        ds = d.s - this.s;
      const v = hypot(dx, ds),
        k = min(4.31, (cernido ? 3.14 : 4.437) / max(0.001, v));
      x = dx * k;
      s = ds * k;
      if (v < 0.085) {
        if (!cernido) this.cernir();
        this.poner(d);
        x = s = 0;
      }
    } else if (cernido) {
      x = this.dx * 3.166;
      s = this.ds * 3.166;
    } else {
      const reducir = this.libre ? 1 : acotar((meta.s - this.s) * 0.331, 0.418, 1);
      const base = 3.365 * reducir;
      x = this.dx * 4.86;
      s = base + (this.ds >= 0 ? 2.803 : base + 2.831) * this.ds;
      if (!this.libre && this.s >= meta.s && this.ds <= 0 && s > 0) {
        this.cernir();
        s = 0;
      }
    }
    // El empuje cambia de lado. En el centro del primer remolino
    // se siente una brisa leve. Junto al mar hay que compensarla.
    x += viento * (cernido ? 0.769 : 0.466);
    s += 0.147 * viento;
    const q = 1 - exp(-dt * (cernido ? 8.371 : 5.272));
    this.vx += (x - this.vx) * q;
    this.vs += (s - this.vs) * q;
    const { largo, limite } = this;
    this.s = acotar(this.s + this.vs * dt, limite, largo);
    const lado = margenAire(this.s);
    this.x = acotar(this.x + this.vx * dt, -lado, lado);
    if ((this.s === limite && this.vs < 0) || (this.s === largo && this.vs > 0)) this.vs = 0;
    if (this.x * this.vx > 0 && abs(this.x) === lado) this.vx = 0;
    if (this.fase === 'planeo' && this.vs >= 0 && this.s === largo) this.cernir();
    if (this.libre || this.guia) return;
    if (this.mirando) {
      if (this.antes <= 0) {
        this.sonidos.push('centro');
        this.antes = 0.72;
      }
      this.entrar = 0.367;
      this.fijacion += dt * (hypot(this.vx, this.vs) < 1.936 ? 1 : 0.433);
      const p = Math.floor(3 * this.avance);
      if (p > this.parte && p < 3) this.sonidos.push(p === 1 ? 'primera' : 'segunda');
      this.parte = p;
      if (this.fijacion >= meta.segundos) this.hallazgo();
    } else {
      this.antes -= dt;
      this.entrar -= dt;
      if (this.entrar < 0) this.fijacion = max(0, this.fijacion - dt * 0.546);
    }
  }
  actualizar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    let resto = min(0.16, dt);
    while (resto > 1e-8) {
      const d = min(resto, 1 / 90);
      resto -= d;
      this.t += d;
      if (this.fase !== 'salida') this.presentacion = this.reducido ? 0 : max(0, this.presentacion - d * 0.997);
      if (this.vista) {
        this.tiempoVista = min(1.418, this.tiempoVista + d);
        const f = this.reducido ? 1 : 1 - exp(-d * 3.794);
        this.x += (this.meta.x - this.x) * f;
        this.s += (this.meta.s - this.s) * f;
      } else if (this.fase !== 'salida') {
        this.tiempoVista = this.reducido ? 0 : max(0, this.tiempoVista - 1.6 * d);
        this.paso(d);
      }
      const f = Number(this.fase !== 'planeo');
      this.freno += (f - this.freno) * (this.reducido ? 1 : 1 - exp(-d * 4.813));
    }
  }
}
