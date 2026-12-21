import { leerVuelo, type EscalaVuelo } from './PlumaDePlata';

const { min, max, cos, sin, hypot, atan2, PI, exp } = Math;
const limite = (n: number, a: number, b: number) => min(b, max(a, n));
export const suave = (valor: number, a: number, b: number) => {
  const t = limite((valor - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export type PuntoVuelo = { x: number; y: number };
export type VozVuelo = 'cernido' | 'roce' | 'chapuzon' | 'presa' | 'pliegue' | 'arco' | 'pluma';
export const MAR_ABIERTO = 13.7;
export const ALTURA = 2.28;
export const CENTROS = [
  { x: -2.268, y: 2.414 },
  { x: 4.768, y: 1.066 },
];
export const duracion = { picado: 2.19, paso: 3.26, agua: 0.873, viento: 0.638 };
type Maniobra = {
  tipo: keyof typeof duracion;
  t: number;
  origen: PuntoVuelo;
  meta: PuntoVuelo;
  rumbo: number;
  distancia: number;
};
const separacion = (a: PuntoVuelo, b: PuntoVuelo) => hypot(a.x - b.x, a.y - b.y);

// En el agua se lleva la sombra hacia delante y atrás. Al levantar
// la vista la misma palanca cambia la altura frente a la pared.
export class VueloBonanza {
  fase = 0;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  rumbo = 0;
  tiempo = 0;
  pausa = false;
  guia = false;
  reducido = false;
  sonidos: VozVuelo[] = [];
  maniobra?: Maniobra;
  private mano = { x: 0, y: 0 };
  private destino?: PuntoVuelo;
  private siguiendo = false;
  private reloj = 0;
  private inicio = 0;
  private fallo = 0;
  private antes = false;

  constructor(guardado?: EscalaVuelo, reducido = false) {
    this.fase = leerVuelo(guardado) ?? 0;
    this.reducido = this.guia = reducido;
    this.colocar();
  }
  get final() {
    return this.fase === 4;
  }
  get hallazgo() {
    return this.final;
  }
  get registro() {
    return leerVuelo(this.fase);
  }
  get cara() {
    return this.fase < 2 ? 1 : -1;
  }
  get pesca() {
    return !this.final && this.fase % 2 === 0;
  }
  get ocupado() {
    return !!this.maniobra;
  }
  get aviso() {
    return this.fallo > 0;
  }
  get quieto() {
    return this.guia || this.reducido;
  }
  get oleaje() {
    return this.reloj;
  }
  get distancia() {
    if (this.pesca) return MAR_ABIERTO - this.y;
    return 6.236 + 6.028 * (1 - suave(this.reloj, 0, 6.245));
  }
  get foco(): PuntoVuelo {
    const t = this.reloj;
    if (!this.pesca) {
      const p = CENTROS[this.cara > 0 ? 0 : 1];
      return { x: p.x * this.cara, y: p.y };
    }
    if (this.cara > 0) return { x: 1.239 + 2.436 * cos(0.565 * t), y: 0.35 + 1.805 * sin(0.767 * t + 0.14) };
    return { x: -0.791 + 3.156 * sin(0.685 * t + 0.727), y: 1.988 * cos(0.767 * t + 2.644) - 0.183 };
  }
  get radio() {
    return [1.046, 0.947, 0.89, 0.693][min(3, this.fase)];
  }
  get centrado() {
    return !this.ocupado && !this.final && separacion(this, this.foco) <= this.radio;
  }
  get progreso() {
    const a = this.maniobra;
    return a ? min(a.t / duracion[a.tipo], 1) : 0;
  }
  private parar(conservarDireccion = false) {
    this.vx = this.vy = 0;
    if (!conservarDireccion) this.mano.x = this.mano.y = 0;
    this.destino = undefined;
    this.siguiendo = false;
  }
  private colocar(conservarDireccion = false) {
    this.parar(conservarDireccion);
    this.fallo = this.reloj = 0;
    this.maniobra = undefined;
    this.inicio = this.tiempo;
    this.antes = false;
    const p = [
      [-3.72, -1.981],
      [2.645, 5.342],
      [-CENTROS[0].x, 0],
      [1.495, 4.942],
      [-CENTROS[1].x, CENTROS[1].y],
    ][this.fase];
    this.x = p[0];
    this.y = p[1];
    this.rumbo = this.pesca && this.cara > 0 ? 0.461 : PI * 0.5;
  }
  pausar() {
    this.pausa = !this.pausa;
    this.mano.x = this.mano.y = 0;
    this.sonidos.length = 0;
  }
  reducir(si: boolean) {
    if (si === this.reducido) return;
    this.reducido = si;
    if (si) {
      this.guia = true;
      if (this.maniobra) this.terminar();
      this.parar();
    }
    this.sonidos.length = 0;
  }
  alternar() {
    if (this.pausa || this.ocupado || this.final) return;
    this.guia = !this.guia;
    this.parar();
    this.fallo = 0;
  }
  volver() {
    if (this.pausa || this.ocupado || this.final) return;
    this.colocar();
    this.sonidos.push('roce');
  }
  private acotar() {
    this.x = limite(this.x, -5.533, 5.533);
    this.y = this.pesca ? limite(this.y, -3.457, 3.457) : limite(this.y, 0.768, 6.382);
  }
  mover(x: number, y: number) {
    if (this.pausa || this.final || (this.quieto && this.ocupado)) return;
    const largo = max(1, hypot(x, y));
    this.mano.x = x / largo;
    this.mano.y = y / largo;
    // Durante la maniobra solo se registra la dirección que sigue pulsada.
    if (this.ocupado || (!x && !y)) return;
    this.siguiendo = false;
    this.destino = undefined;
    if (this.quieto) {
      this.parar();
      this.x += (0.636 * x) / largo;
      this.y += (0.636 * y) / largo;
      if (this.pesca) this.rumbo = atan2(y, x);
      this.acotar();
      this.avisar();
    }
  }
  ir(p: PuntoVuelo) {
    if (this.pausa || this.ocupado || this.final || !Number.isFinite(p.x + p.y)) return;
    this.mano.x = this.mano.y = 0;
    const foco = this.foco;
    this.siguiendo = separacion(p, foco) < max(1.02, this.radio * 1.35);
    const meta = this.siguiendo ? foco : p;
    if (this.quieto) {
      if (this.pesca) this.rumbo = atan2(meta.y - this.y, meta.x - this.x);
      this.x = meta.x;
      this.y = meta.y;
      this.acotar();
      this.avisar();
    } else
      this.destino = {
        x: limite(meta.x, -5.533, 5.533),
        y: this.pesca ? limite(meta.y, -3.457, 3.457) : limite(meta.y, 0.768, 6.382),
      };
  }
  private avisar() {
    if (!this.antes && this.centrado) {
      this.fallo = 0;
      this.sonidos.push('cernido');
    }
    this.antes = this.centrado;
  }
  accion() {
    if (this.pausa || this.ocupado || this.final) return;
    if (this.guia && !this.centrado) {
      this.ir(this.foco);
      return;
    }
    const bien = this.centrado;
    const tipo = this.pesca ? (bien ? 'picado' : 'agua') : bien ? 'paso' : 'viento';
    this.maniobra = {
      tipo,
      t: 0,
      origen: { x: this.x, y: this.y },
      meta: bien ? this.foco : { x: this.x, y: this.y },
      rumbo: this.rumbo,
      distancia: this.distancia,
    };
    this.parar(!this.quieto);
    this.fallo = 0;
    if (this.reducido) {
      this.terminar();
      return;
    }
    this.sonidos.push(this.pesca ? 'roce' : bien ? 'pliegue' : 'roce');
  }
  private terminar() {
    const a = this.maniobra;
    if (!a) return;
    this.maniobra = undefined;
    if (a.tipo === 'picado' || a.tipo === 'paso') {
      this.fase++;
      this.colocar(!this.quieto && !this.final);
      if (this.final) this.sonidos.push('pluma');
      else if (a.tipo === 'picado') this.sonidos.push('presa');
      else if (this.reducido) this.sonidos.push('arco');
    } else {
      this.fallo = 2.59;
      this.antes = false;
      this.sonidos.push('roce');
    }
  }

  get transcurrido() {
    return this.tiempo - this.inicio;
  }
  avanzar(dt: number) {
    if (this.pausa || dt <= 0 || !Number.isFinite(dt)) return;
    this.fallo = max(0, this.fallo - dt);
    if (this.reducido) return;
    let resto = min(0.25, dt);
    while (resto > 0) {
      const paso = min(resto, 1 / 90);
      this.instante(paso);
      resto -= paso;
    }
  }
  private instante(dt: number) {
    this.tiempo += dt;
    const a = this.maniobra;
    if (a) {
      const antes = this.progreso;
      a.t += dt;
      if (this.pesca && antes < 0.31 && this.progreso >= 0.31) this.sonidos.push('chapuzon');
      if (a.tipo === 'paso' && antes < 0.497 && this.progreso >= 0.497) this.sonidos.push('arco');
      if (a.t + 1e-8 >= duracion[a.tipo]) this.terminar();
      return;
    }
    if (this.final || this.guia) return;
    this.reloj += dt;
    const foco = this.foco;
    let u = this.mano.x * 4.827,
      v = this.mano.y * 4.221;
    const cerca = separacion(foco, this);
    if (this.siguiendo) this.destino = foco;
    if (this.destino) {
      const d = separacion(this.destino, this);
      const impulso = min(5, 5.261 / max(0.01, d));
      u = (this.destino.x - this.x) * impulso;
      v = (this.destino.y - this.y) * impulso;
      if (!this.siguiendo && d < 0.058) this.destino = undefined;
    } else if (!u && !v && cerca < this.radio * 0.81) {
      // Cernido. Con las flechas sueltas, el charrán compensa la deriva.
      u = (foco.x - this.x) * 6.282;
      v = (foco.y - this.y) * 6.282;
    } else {
      const brisa = this.pesca ? 0.311 : this.fase === 1 ? 0.59 : 0.924;
      u += brisa * sin(this.reloj * 1.911);
      v += brisa * 0.573 * sin(this.reloj * 2.381 + 0.36);
    }

    const peso = 1 - exp(-11.482 * dt);
    this.vx += (u - this.vx) * peso;
    this.vy += (v - this.vy) * peso;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.acotar();
    if (this.pesca && hypot(this.vx, this.vy) > 0.61) {
      const d = atan2(this.vy, this.vx) - this.rumbo;
      this.rumbo += atan2(sin(d), cos(d)) * (1 - exp(-9.85 * dt));
    }
    this.avisar();
  }
}
