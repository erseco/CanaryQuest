import { RAYOS } from './CorazonTeide';
import { LUCES } from './AgujaTeide';
import { dSol, type PuntoSol } from './Galerias';
const { hypot, min, max, sin, cos, PI } = Math;
export const Z_CENTRO = 4.26,
  RX = 5.32,
  RZ = 3.78,
  RADIO_LUZ = 1.016;
export const FOCOS = [1, 5, 0, 3, 6, 2, 4].map((h, i) => {
  const a = (h * 2 * PI) / RAYOS;
  return { isla: LUCES[i].isla, x: -3.849 * sin(a), z: Z_CENTRO + 2.406 * cos(a), a };
});
export const BOCA = { x: 0, z: -0.396 };
const CENTRO = { x: 0, z: Z_CENTRO };
export function dentroDeRosa(p: PuntoSol): PuntoSol {
  const n = max(1, hypot(p.x / (RX - 0.289), (p.z - Z_CENTRO) / (RZ - 0.289)));
  return { x: p.x / n, z: Z_CENTRO + (p.z - Z_CENTRO) / n };
}
type Grieta = PuntoSol & { r: number; edad: number; ardio: boolean };
type Pulso = 'salto' | 'aviso' | 'grieta' | 'quemadura' | 'soplo' | 'escudo' | 'fallo' | 'golpe' | 'devuelto' | 'libre';
export const ROTURA = 1.062;
export const CHOQUE = 0.524;
export const VUELTA = 1.112;
export const SALTO = 0.326;
export const PARADA = 0.934;
const acercar = (a: number, b: number, q: number) => a + (b - a) * q;
export class Guayota {
  luces: number;
  pos: PuntoSol = { ...CENTRO };
  rumbo: PuntoSol = { x: 0, z: -1 };
  direccion: PuntoSol = { x: 0, z: 0 };
  destino?: PuntoSol;
  guia: boolean;
  pausa = false;
  sonidos: Pulso[] = [];
  t = 0;
  fallos = 0;
  golpes = 0;
  intento = 0;
  marcas: Grieta[] = [];
  compas = 0;
  salto = 0;
  dolor = 0;
  escudo = 0;
  choque = 0;
  desviado = false;
  estado: 'entrada' | 'ataque' | 'rebote' | 'despertar' = 'entrada';
  private preparadas = 0;
  private impulso = { x: 0, z: 0 };
  private empuje = { x: 0, z: 0 };
  constructor(n = 0, guia = false) {
    this.guia = guia;
    this.luces = Number.isInteger(n) && n >= 0 && n <= RAYOS ? n : 0;
    if (this.luces === RAYOS) this.estado = 'despertar';
  }
  get jugando() {
    return !this.pausa && this.estado !== 'despertar';
  }
  get meta() {
    return FOCOS[min(this.luces, RAYOS - 1)];
  }
  get dentro() {
    return dSol(this.pos, this.meta) <= RADIO_LUZ;
  }
  get velocidad() {
    return 4.65;
  }
  get fase() {
    return this.luces < 2 ? 0 : this.luces < 4 ? 1 : 2;
  }
  get intervalo() {
    return [3.994, 3.54, 3.35][this.fase] + min(2, this.intento) * 0.426;
  }
  get ventana() {
    return PARADA + min(2, this.intento) * 0.131;
  }
  get resta() {
    return this.intervalo - this.compas;
  }
  get lista() {
    return this.estado === 'ataque' && this.resta <= this.ventana;
  }
  get protegida() {
    return this.escudo > 0 && this.dentro;
  }
  get fin() {
    return this.estado === 'despertar';
  }
  get vuelo() {
    return this.estado === 'ataque' ? max(0, 1 - this.resta / 1.716) : 0;
  }
  /** Al liberar a Magec, deja a la vista la última figura y vuelve al centro. */
  enElTablero(quieto: boolean): PuntoSol {
    if (!this.fin) return this.pos;
    const paso = quieto ? 1 : min(1, this.choque / 0.962);
    const u = paso * paso * (3 - 2 * paso);
    return { x: this.pos.x * (1 - u), z: acercar(this.pos.z, Z_CENTRO, u) };
  }
  get fiesta() {
    return this.fin ? min(1, this.choque / 1.6) : 0;
  }
  /** El disco encuentra la brasa encima del aro y vuelve a la mano tras el golpe. */
  get brasa() {
    const tiro = this.estado === 'rebote' ? 1 - min(1, this.choque / CHOQUE) : this.vuelo;
    const u = tiro * tiro * (2 - tiro);
    return {
      x: acercar(BOCA.x, this.meta.x, u),
      z: acercar(BOCA.z, this.meta.z, u),
      y: acercar(1.297, 1.017, u) + sin(PI * u) * 1.462,
    };
  }
  soltar() {
    this.destino = undefined;
    this.direccion = { x: 0, z: 0 };
  }
  detener() {
    this.soltar();
    if (!this.fin) this.pausa = !this.pausa;
  }
  private lanzar() {
    this.estado = 'ataque';
    this.compas = 0;
    this.marcas = [];
    this.preparadas = 0;
    this.desviado = false;
  }
  private orientar(x: number, z: number) {
    const n = hypot(x, z);
    if (n > 0.00001) this.rumbo = { x: x / n, z: z / n };
  }
  reiniciar() {
    if (!this.jugando || this.estado === 'rebote') return;
    this.soltar();
    this.pos = { ...CENTRO };
    this.escudo = this.salto = this.dolor = 0;
    this.lanzar();
    this.estado = 'entrada';
    this.rumbo = { x: 0, z: -1 };
  }
  ayuda(b = !this.guia) {
    if (!this.jugando) return;
    this.guia = b;
    this.soltar();
    if (this.estado === 'ataque') {
      this.escudo = this.dolor = this.salto = 0;
      this.lanzar();
    }
  }
  mover(x: number, z: number) {
    if (!this.jugando || this.estado === 'rebote' || !Number.isFinite(x) || !Number.isFinite(z)) return;
    const n = max(1, hypot(x, z));
    this.direccion = { x: x / n, z: z / n };
    if (x || z) {
      this.destino = undefined;
      if (this.estado === 'entrada') this.lanzar();
    }
  }
  ir(p: PuntoSol) {
    if (!this.jugando || this.estado === 'rebote' || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return;
    this.soltar();
    if (this.estado === 'entrada') this.lanzar();
    this.destino = dentroDeRosa(p);
  }
  /** En el aro el disco hace de escudo. Fuera permite saltar una grieta. */
  accion() {
    if (!this.jugando || this.estado === 'rebote') return;
    if (this.estado === 'entrada') this.lanzar();
    if (this.escudo > 0 || this.salto > 0 || this.dolor > 0.5) return;
    if (!this.dentro) {
      if (this.guia) {
        this.ir(this.meta);
        return;
      }
      const { x, z } = this.direccion;
      const objetivo = this.destino ?? this.meta,
        dirigido = hypot(x, z) > 0.01;
      const dx = dirigido ? x : objetivo.x - this.pos.x;
      const dz = dirigido ? z : objetivo.z - this.pos.z;
      this.orientar(dx, dz);
      const salto = dirigido ? 1.933 : min(1.933, hypot(dx, dz));
      this.impulso = { x: this.rumbo.x * salto, z: this.rumbo.z * salto };
      this.salto = SALTO;
      this.sonidos.push('salto');
      return;
    }
    this.soltar();
    this.orientar(-this.pos.x, BOCA.z - this.pos.z);
    this.escudo = this.ventana + 0.048;
    if (this.guia) this.compas = max(this.compas, this.intervalo - 0.556);
    this.sonidos.push('escudo');
  }
  private caminar(dt: number) {
    const antes = this.salto;
    this.salto = max(0, this.salto - dt);
    this.dolor = max(0, this.dolor - dt);
    if (this.escudo > 0) {
      this.escudo = max(0, this.escudo - dt);
      if (!this.escudo) this.desviado = true;
      return;
    }
    let dx: number, dz: number;
    if (antes > 0) {
      const f = 0.5 * (cos((PI * this.salto) / SALTO) - cos((PI * antes) / SALTO));
      dx = this.impulso.x * f;
      dz = this.impulso.z * f;
    } else if (this.dolor > 0.46) {
      dx = this.empuje.x * dt;
      dz = this.empuje.z * dt;
    } else if (this.destino) {
      const d = dSol(this.pos, this.destino),
        u = min(1, (dt * this.velocidad) / max(0.000001, d));
      dx = (this.destino.x - this.pos.x) * u;
      dz = (this.destino.z - this.pos.z) * u;
      this.orientar(dx, dz);
      if (u === 1) this.destino = undefined;
    } else {
      dx = this.direccion.x * dt * this.velocidad;
      dz = this.direccion.z * dt * this.velocidad;
      this.orientar(dx, dz);
    }
    if (dx || dz) this.pos = dentroDeRosa({ x: this.pos.x + dx, z: this.pos.z + dz });
  }
  private calcinar(q: PuntoSol) {
    if (this.guia || this.salto || this.dolor || this.protegida) return;
    const dx = this.pos.x - q.x,
      dz = this.pos.z - q.z;
    const n = hypot(dx, dz);
    this.empuje = n > 0.01 ? { x: (dx * 4) / n, z: (dz * 4) / n } : { x: 0, z: 3.85 };
    this.dolor = 0.779;
    this.sonidos.push('quemadura');
    this.golpes++;
  }
  private abrirGrietas(dt: number) {
    if (this.guia) return;
    if (this.preparadas < this.fase && this.compas >= 0.211 + this.preparadas * 0.947) {
      this.preparadas++;
      this.marcas.push({ ...this.pos, r: this.fase === 2 ? 1.268 : 1.101, edad: 0, ardio: false });
      this.sonidos.push('aviso');
    }
    for (const g of this.marcas) {
      g.edad += dt;
      if (g.edad >= ROTURA && !g.ardio) {
        this.sonidos.push('grieta');
        g.ardio = true;
        if (dSol(this.pos, g) <= g.r) this.calcinar(g);
      }
    }
  }
  private recibir(dt: number) {
    if (this.guia && !this.escudo) return;
    const antes = this.resta;
    this.compas += dt;
    if (antes > 1.716 && this.resta <= 1.716) this.sonidos.push('soplo');
    this.abrirGrietas(dt);
    if (this.resta > 0) return;
    if (this.protegida) {
      this.estado = 'rebote';
      this.choque = 0;
      this.dolor = this.salto = this.escudo = 0;
      this.marcas = [];
      this.soltar();
      this.sonidos.push('golpe');
      return;
    }
    if (this.dentro) this.calcinar(this.meta);
    this.fallos++;
    this.intento++;
    this.sonidos.push('fallo');
    this.lanzar();
  }
  private devolver(dt: number) {
    const antes = this.choque;
    this.choque += dt;
    if (antes < CHOQUE && this.choque >= CHOQUE) this.sonidos.push('devuelto');
    if (this.choque < VUELTA) return;
    this.luces++;
    this.choque = this.intento = 0;
    if (this.luces < RAYOS) this.lanzar();
    else {
      this.estado = 'despertar';
      this.sonidos.push('libre');
    }
  }
  actualizar(segundos: number) {
    if (this.pausa || !(segundos > 0) || !Number.isFinite(segundos)) return;
    for (let n = min(0.25, segundos); n > 1e-10;) {
      const dt = min(n, 1 / 120);
      n -= dt;
      this.t += dt;
      if (this.fin) this.choque = min(6, this.choque + dt);
      else if (this.estado === 'rebote') this.devolver(dt);
      else if (this.estado === 'ataque') {
        this.caminar(dt);
        this.recibir(dt);
      }
    }
  }
}
