import { etapaGuardada, ESTRATOS } from './Nube';
import { ALTO_BARRERA, TRAMOS, RADIO, distancia, obstaculo, senda, cruce, type PuntoGota } from './Gotas';
const { min, max, abs, hypot, exp } = Math;
export type NotaNube =
  'salto' | 'suelo' | 'perla' | 'barrera' | 'abrir' | 'viaje' | 'brote' | 'lluvia' | 'salida' | 'final';
const DURACION_PORO = 0.617;
type Fase = 'inicio' | 'rodar' | 'poro' | 'llegada' | 'fin';
export class GotaDeNiebla {
  etapa: number;
  fase: Fase = 'inicio';
  pausa = false;
  guia: boolean;
  x = 0;
  z = 0;
  h = 0;
  vx = 0;
  vz = 0;
  vy = 0;
  mirada = 0;
  t = 0;
  desde = 0;
  tomas: boolean[] = [];
  brillos: number[] = [];
  sonidos: NotaNube[] = [];
  salto = -10;
  choque = -10;
  chapoteo = -10;
  cambio = -10;
  borde = -10;
  hueco = -1;
  pasos: PuntoGota[] = [];
  destino?: PuntoGota;
  private mando = { x: 0, z: 0 };
  reducido: boolean;
  constructor(n?: number, reducido = false) {
    this.reducido = reducido;
    this.etapa = etapaGuardada(n) ?? 0;
    this.guia = reducido;
    this.iniciar();
  }
  get mapa() {
    return TRAMOS[this.etapa];
  }
  get cantidad() {
    return this.tomas.filter(Boolean).length;
  }
  get abierta() {
    return this.tomas.every(Boolean);
  }
  get final() {
    return this.fase === 'fin';
  }
  get enMarcha() {
    return this.fase === 'rodar' || this.fase === 'inicio';
  }
  get enPoro() {
    return this.enMarcha && this.h < 0.035 && this.vy === 0 ? this.mapa.poro(this) : -1;
  }
  get pasoPorRoca() {
    return this.fase === 'poro' ? min(1, (this.t - this.desde) / DURACION_PORO) : 0;
  }
  get puntoVisible(): PuntoGota {
    return this.pasoPorRoca >= 0.5 ? this.mapa.poros[1 - this.hueco] : this;
  }
  /** La grieta de la segunda pantalla divide la roca en dos. Se puede
   * volver en cualquier momento, pero conviene recoger cada lado primero. */
  get gotasDeMiLado() {
    if (!this.mapa.poros.length) return 0;
    const corte = this.mapa.poros[0].z + 0.5;
    return this.mapa.perlas.filter((p, i) => !this.tomas[i] && p.z > corte === this.z > corte).length;
  }
  get zonaActual() {
    if (!this.mapa.poros.length) return undefined;
    const inferior = this.z > this.mapa.poros[0].z + 0.5;
    if (this.gotasDeMiLado) return inferior ? 'abajo' : 'arriba';
    return this.abierta && inferior ? 'salida' : 'cruzar';
  }
  get corriente() {
    return this.mapa.mapa[Math.round(this.z)]?.[Math.round(this.x)] === '>';
  }
  get accionGuia() {
    return this.pasos.length >= 2 ? cruce(this.mapa, this.pasos[0], this.pasos[1]) : 'paso';
  }
  get pasoSugerido() {
    const a = this.pasos;
    let n = 1;
    if (this.accionGuia === 'paso') {
      while (
        n + 1 < a.length &&
        cruce(this.mapa, a[n], a[n + 1]) === 'paso' &&
        a[1].x - a[0].x === a[n + 1].x - a[n].x &&
        a[1].z - a[0].z === a[n + 1].z - a[n].z
      )
        n++;
    }
    return n;
  }
  private colocar(p: PuntoGota) {
    this.x = p.x;
    this.z = p.z;
    this.h = 0;
    this.vx = this.vz = this.vy = 0;
  }
  private iniciar() {
    this.soltar();
    this.colocar(this.mapa.partida);
    this.tomas = this.mapa.perlas.map(() => false);
    this.brillos = this.tomas.map(() => -10);
    this.salto = this.choque = this.chapoteo = this.borde = this.cambio = -10;
    this.mirada = 0;
    this.hueco = -1;
    this.fase = 'inicio';
    this.desde = this.t;
    this.sonidos.length = 0;
    this.pasos = this.guia ? senda(this.mapa, this, this.tomas) : [];
  }
  repetir() {
    if (this.pausa || this.fase === 'llegada' || this.final) return;
    this.iniciar();
  }
  soltar() {
    this.destino = undefined;
    this.mando = { x: 0, z: 0 };
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
    if (!this.pausa && this.alReanudar !== undefined) {
      this.reducir(this.alReanudar);
      this.alReanudar = undefined;
    }
  }
  private alReanudar?: boolean;
  reducir(activo: boolean) {
    if (this.pausa) {
      this.alReanudar = activo;
      return;
    }
    this.reducido = activo;
    if (!activo || this.guia) return;
    if (this.enMarcha) this.alternar();
    else {
      this.guia = true;
      if (this.fase === 'poro') this.brotar();
    }
  }
  alternar() {
    if (!this.enMarcha || this.pausa) return;
    this.soltar();
    this.guia = !this.guia;
    this.pasos = [];
    if (this.guia) {
      this.colocar({ x: Math.round(this.x), z: Math.round(this.z) });
      this.recoger();
      if (this.enMarcha) this.pasos = senda(this.mapa, this, this.tomas);
    }
  }
  mover(x: number, z: number) {
    if (!this.enMarcha || this.pausa) return;
    if (!x && !z) {
      this.mando = { x: 0, z: 0 };
      return;
    }
    this.fase = 'rodar';
    this.destino = undefined;
    if (this.guia) {
      this.paso({ x: this.x + Math.sign(x), z: this.z + (x ? 0 : Math.sign(z)) });
    } else {
      const v = max(1, hypot(x, z));
      this.mando = { x: x / v, z: z / v };
    }
  }
  apuntar(p: PuntoGota) {
    if (!this.enMarcha || this.pausa || this.guia || !Number.isFinite(p.x + p.z)) return;
    this.fase = 'rodar';
    this.destino = { x: p.x, z: p.z };
    this.mando = { x: 0, z: 0 };
  }
  private atravesar(k: number) {
    this.soltar();
    this.hueco = k;
    this.colocar(this.mapa.poros[k]);
    this.fase = 'poro';
    this.desde = this.t;
    this.sonidos.push('viaje');
    if (this.guia || this.reducido) this.brotar();
  }
  private brotar() {
    this.colocar(this.mapa.poros[1 - this.hueco]);
    this.fase = 'rodar';
    this.choque = -10;
    this.cambio = this.t;
    this.sonidos.push('brote');
    if (this.guia) this.pasos = senda(this.mapa, this, this.tomas);
  }
  private paso(p: PuntoGota) {
    if (!this.mapa.piso(p.x, p.z)) {
      this.avisar();
      return;
    }
    const clase = cruce(this.mapa, this, p);
    if (clase === 'poro') {
      if (this.enPoro !== -1) this.atravesar(this.enPoro);
      return;
    }
    this.mirada = Math.atan2(p.x - this.x, p.z - this.z);
    this.colocar(p);
    this.cambio = this.t;
    if (clase === 'salto') this.sonidos.push('salto');
    this.recoger();
    this.pasos = senda(this.mapa, this, this.tomas);
  }
  accion() {
    if (this.pausa || this.final || this.fase === 'poro') return;
    if (this.fase === 'llegada') {
      this.etapa++;
      this.iniciar();
      return;
    }
    this.fase = 'rodar';
    if (this.guia) {
      const n = this.pasoSugerido;
      for (let i = 0; i < n && this.enMarcha && this.pasos[1]; i++) this.paso(this.pasos[1]);
      return;
    }
    if (this.enPoro !== -1) {
      this.atravesar(this.enPoro);
      return;
    }
    if (this.vy === 0) {
      this.vy = 5.051;
      this.choque = -10;
      this.salto = this.t;
      this.sonidos.push('salto');
    }
  }
  private recoger() {
    for (const [i, p] of this.mapa.perlas.entries()) {
      if (!this.tomas[i] && distancia(this, p) < 0.493) {
        this.tomas[i] = true;
        this.brillos[i] = this.t;
        this.sonidos.push('perla');
        if (this.abierta) this.sonidos.push('abrir');
      }
    }
    if (distancia(this, this.mapa.meta) > 0.443) return;
    if (!this.abierta) {
      this.borde = this.t;
      return;
    }
    this.colocar(this.mapa.meta);
    this.soltar();
    this.desde = this.t;
    this.fase = this.etapa === ESTRATOS - 1 ? 'fin' : 'llegada';
    this.sonidos.push(this.final ? 'final' : 'salida');
  }
  private avisar() {
    if (this.t - this.choque > 0.47) this.sonidos.push('barrera');
    this.choque = this.t;
  }

  /** Resolver cada eje conserva el deslizamiento a lo largo de una pared.
   * La gota puede posarse en una veta y bajar después por cualquiera de los lados. */
  private desplazar(eje: 'x' | 'z', dt: number) {
    const velocidad = eje === 'x' ? 'vx' : 'vz';
    const v = this[velocidad];
    if (!v) return;
    let a = this[eje] + v * dt;
    const b = eje === 'x' ? this.z : this.x;
    const t = this.mapa;
    const n = t.muros.length;
    let choca = false;
    for (let j = 0; j < n + (this.h < ALTO_BARRERA ? t.barreras.length : 0); j++) {
      const m = j < n ? t.muros[j] : t.barreras[j - n];
      const u = (eje === 'x' ? m.z0 : m.x0) - RADIO,
        w = (eje === 'x' ? m.z1 : m.x1) + RADIO;
      if (b <= u + 1e-8 || b >= w - 1e-8) continue;
      const l = (eje === 'x' ? m.x0 : m.z0) - RADIO,
        r = (eje === 'x' ? m.x1 : m.z1) + RADIO;
      if (a > l && a < r) {
        a = v > 0 ? l : r;
        choca = true;
        if (j >= n && this.vy <= 0) this.avisar();
      }
    }
    this[eje] = a;
    if (choca) this[velocidad] = abs(v) > 1.3 ? -v * 0.181 : 0;
  }
  private rodar(dt: number) {
    let u = this.mando.x,
      v = this.mando.z;
    if (this.destino) {
      const x = this.destino.x - this.x,
        z = this.destino.z - this.z;
      const k = 1 / max(this.corriente ? 0.261 : 0.397, hypot(x, z));
      u = x * k;
      v = z * k;
      if (hypot(x, z) < 0.063 && !this.vy && !this.corriente) {
        this.destino = undefined;
        this.vx = this.vz = u = v = 0;
      }
    }
    const frenado = 1 - exp(-dt * (this.vy !== 0 ? 6.36 : u || v ? 11.8 : 15.842));
    const viento = this.corriente && this.h === 0 ? 1.816 : 0;
    this.vx += (u * 3.93 + viento - this.vx) * frenado;
    this.vz += (v * 3.93 - this.vz) * frenado;
    if (hypot(this.vx, this.vz) > 0.28) this.mirada = Math.atan2(this.vx, this.vz);
    this.desplazar('x', dt);
    this.desplazar('z', dt);
    const suelo = obstaculo(this.mapa, this) ? ALTO_BARRERA : 0;
    const g = 16.48;
    this.h += dt * (this.vy - 0.5 * g * dt);
    this.vy -= g * dt;
    if (this.h <= suelo) {
      if (this.vy < -2.1) {
        this.chapoteo = this.t;
        this.sonidos.push('suelo');
      }
      this.h = suelo;
      this.vy = 0;
    }
    this.recoger();
  }
  avanzar(segundos: number) {
    if (this.pausa || !(segundos > 0)) return;
    if (this.final) {
      this.t = min(this.desde + 1.673, this.t + segundos);
      return;
    }
    let resto = min(segundos, 0.25);
    while (resto > 1e-8 && !this.final) {
      const dt = min(0.01, resto);
      this.t += dt;
      resto -= dt;
      if (this.fase === 'poro') {
        if (this.pasoPorRoca >= 1) this.brotar();
      } else if (this.fase === 'rodar' && !this.guia) this.rodar(dt);
    }
  }
}
