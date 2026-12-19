import {
  ANCHO,
  PLAZAS,
  avanzarCan,
  caminoCan,
  inicioCanes,
  otro,
  pistaCanes,
  pisa,
  recuperarCanes,
  type Can,
  type HuellaCanes,
  type Pareja,
} from './ParejasSantaAna';

type Aviso = 'paso' | 'reja' | 'agua' | 'pared' | 'lumbre' | 'sombra' | 'cambiar' | 'ocupado' | 'prestada';
export type SonCan = 'lumbre' | 'sombra' | 'salto' | 'bruma' | 'puente' | 'cerrojo' | 'losa' | 'pared' | 'coro' | 'fin';
export type PasoCan = {
  desde: number;
  hasta: number;
  avance: number;
  duracion: number;
  salto: boolean;
  bruma: boolean;
};

export class RondaCanes {
  readonly plaza: number;
  readonly datos;
  readonly patas: Pareja;
  readonly sonidos: SonCan[] = [];
  readonly frente: Pareja = [ANCHO, ANCHO];
  readonly huellas: number[] = [];
  turno: Can;
  guia: boolean;
  pausa = false;
  paso?: PasoCan;
  camino: number[] = [];
  aviso?: Aviso;
  t = 0;
  private hasta = 0;
  private rumbo = 0;
  private relevo = false;
  private sugerencia?: ReturnType<typeof pistaCanes>;

  constructor(estado?: HuellaCanes, guia = false) {
    const h = recuperarCanes(estado) ?? inicioCanes(0);
    this.plaza = h.plaza;
    this.datos = PLAZAS[this.plaza];
    this.turno = h.turno;
    this.patas = h.patas;
    this.guia = guia;
  }
  get salida() {
    return this.llego(0) && this.llego(1);
  }
  get fin() {
    return this.salida && this.plaza === PLAZAS.length - 1;
  }
  get jugando() {
    return !this.salida && !this.pausa;
  }
  get quieto() {
    return !this.paso && this.camino.length === 0;
  }
  get guardado(): HuellaCanes {
    if (this.salida && !this.fin) return inicioCanes(this.plaza + 1);
    return { plaza: this.plaza, patas: [...this.patas], turno: this.turno };
  }
  get pista() {
    if (!this.guia || !this.quieto || !this.jugando) return undefined;
    return (this.sugerencia ??= pistaCanes(this.datos, this.patas, this.turno));
  }
  llego(a: Can) {
    return this.patas[a] === this.datos.meta[a] && !(a === this.turno && this.paso);
  }
  activa(a: Can) {
    return pisa(this.datos, a, this.patas[a]) && !(a === this.turno && this.paso);
  }
  soltar() {
    this.rumbo = 0;
    this.camino = [];
    this.relevo = false;
  }
  detener() {
    if (this.salida) return;
    this.soltar();
    this.pausa = !this.pausa;
  }
  ayuda(b = !this.guia) {
    if (!this.jugando) return;
    this.soltar();
    this.guia = b;
    this.aviso = undefined;
  }
  private decir(a: Aviso) {
    this.aviso = a;
    this.hasta = this.t + 1.85;
  }
  private tomar(a: Can) {
    this.soltar();
    this.sugerencia = undefined;
    this.turno = a;
    this.aviso = undefined;
    this.sonidos.push(a === 0 ? 'lumbre' : 'sombra');
  }
  cambiar() {
    if (!this.jugando) return;
    this.soltar();
    if (this.paso) this.relevo = true;
    else this.tomar(otro(this.turno));
  }
  accion() {
    if (!this.jugando) return;
    if (!this.guia) {
      this.cambiar();
      return;
    }
    const p = this.pista;
    if (p) {
      if (p.quien !== this.turno) this.tomar(p.quien);
      this.camino = [...p.pasos];
      this.continuar();
    }
  }
  mover(x: number, z: number) {
    if (!this.jugando) return;
    if (Math.max(Math.abs(x), Math.abs(z)) < 0.32) {
      this.rumbo = 0;
      return;
    }
    this.camino = [];
    this.relevo = false;
    this.rumbo = Math.abs(x) >= Math.abs(z) ? Math.sign(x) : Math.sign(z) * ANCHO;
    if (!this.paso) this.continuar();
  }
  ir(i: number) {
    if (!this.jugando) return;
    if (i === this.patas[otro(this.turno)]) {
      this.cambiar();
      return;
    }
    this.soltar();
    const desde = this.paso?.hasta ?? this.patas[this.turno];
    if (i === desde) return;
    const espera = this.patas[otro(this.turno)];
    this.camino = caminoCan(this.datos, this.turno, desde, espera, i);
    if (!this.camino.length) this.impedido(i);
    else if (!this.paso) this.continuar();
  }
  private impedido(i: number) {
    const pieza = this.datos.losa[i],
      a = otro(this.turno);
    const aviso =
      pieza === '#' || !pieza
        ? 'pared'
        : i === this.patas[a]
          ? 'ocupado'
          : !this.activa(a) && this.datos.losa.includes(a === 1 ? '|' : '~')
            ? a === 1
              ? 'reja'
              : 'agua'
            : 'paso';
    if (this.aviso !== aviso) this.sonidos.push('pared');
    this.decir(aviso);
  }
  private continuar() {
    const desde = this.patas[this.turno],
      espera = this.patas[otro(this.turno)];
    if (!this.camino.length && !this.rumbo) return;
    const hasta = this.camino.shift() ?? avanzarCan(this.datos, this.turno, desde, espera, this.rumbo);
    if (hasta < 0) {
      this.frente[this.turno] = this.rumbo;
      this.impedido(desde + this.rumbo);
      this.rumbo = 0;
      return;
    }
    const doble = Math.abs(hasta - desde) === 2 || Math.abs(hasta - desde) === 2 * ANCHO;
    const pieza = doble ? this.datos.losa[(desde + hasta) / 2] : '';
    const salto = pieza === '~' && this.turno === 0,
      bruma = pieza === '|' && this.turno === 1;
    this.frente[this.turno] = (hasta - desde) / (doble ? 2 : 1);
    this.sugerencia = undefined;
    this.aviso = undefined;
    this.paso = { desde, hasta, avance: 0, duracion: salto ? 0.445 : doble ? 0.342 : 0.176, salto, bruma };
    if (salto || bruma) this.sonidos.push(salto ? 'salto' : 'bruma');
  }
  private posar(p: PasoCan) {
    const a = this.turno;
    this.paso = undefined;
    this.patas[a] = p.hasta;
    this.huellas.push(p.desde);
    if (this.huellas.length > 4) this.huellas.shift();
    if (this.salida) {
      this.soltar();
      this.sonidos.push(this.fin ? 'fin' : 'coro');
      return;
    }
    if (this.activa(a)) {
      this.sonidos.push(a === 0 ? 'puente' : 'cerrojo');
      if (this.camino.length === 0) {
        this.decir(this.llego(a) ? 'cambiar' : a === 0 ? 'lumbre' : 'sombra');
        this.rumbo = 0;
      }
    } else {
      if (pisa(this.datos, otro(a), p.hasta) && !this.camino.length) this.decir('prestada');
      this.sonidos.push('losa');
    }
    if (this.relevo) this.tomar(otro(a));
    else this.continuar();
  }
  actualizar(dt: number) {
    if (!this.jugando || !Number.isFinite(dt) || dt <= 0) return;
    this.t += dt;
    if (this.t >= this.hasta) this.aviso = undefined;
    let resto = dt;
    while (this.paso && resto > 0) {
      const p: PasoCan = this.paso,
        falta = p.duracion * (1 - p.avance);
      if (resto < falta) {
        p.avance += resto / p.duracion;
        break;
      }
      resto -= falta;
      this.posar(p);
    }
  }
}
