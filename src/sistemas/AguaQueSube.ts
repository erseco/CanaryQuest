import { leerSalinas, type Salinas } from './Salinas';
import {
  PISOS,
  ORILLA,
  RAMPA,
  NORTE,
  SUR,
  EJES,
  BOMBAS,
  TAJOS,
  GIRO,
  ZANJA,
  PERIODOS,
  faseCorcho,
  relojCorcho,
  distancia,
  rango,
  suave,
  desvio,
  girar,
  balsa,
  cuenca,
  entreTajos,
  golpe,
  type Planta,
  type Punto,
} from './PasosDeSal';
const { min, max, abs, hypot, atan2, PI } = Math;
export type TonoSal =
  'tabla' | 'impulso' | 'cobre' | 'fuera' | 'agua' | 'roce' | 'cristal' | 'cesto' | 'salina' | 'aspas' | 'brisa';
export type Proposito =
  | { tipo: 'andar'; hasta: Planta }
  | { tipo: 'impulsar' }
  | { tipo: 'saltar'; lado: number }
  | { tipo: 'girar'; k: number }
  | { tipo: 'barrer'; k: number }
  | { tipo: 'soplar'; k: number }
  | { tipo: 'mirar' };
type Fase = 'libre' | 'bomba' | 'salto' | 'sal' | 'llave' | 'fin';
export const nivelBase = (k: number) => PISOS[k] - 0.119;
export const TRASVASE = 0.947;
const TURNO = 0.438;
const SALTO = 0.512;
const BARRER = 1.006;
const LLENAR = 1.134;
const SECAR = 2.236;
export const salida = (k: number) => (k < 2 ? BOMBAS[k] : { x: RAMPA, y: PISOS[2], z: SUR });
const puntoRueda = (k: number) => ({ x: EJES[k], z: 0 });
const puntoTajo = (i: number) => ({ x: TAJOS[i].orilla, z: TAJOS[i].z });

/** En la maqueta de Nora cada golpe termina al llegar el chorro al vaso.
 * Los corchos siguen a flote mientras cambia el nivel. La última esclusa
 * da paso a las regaderas que llevan la salmuera a los cuatro tajos. */
export class AguaQueSube {
  cruce: number;
  golpes: number;
  secos: number;
  cestos: number;
  llaves: [number, number];
  x = 0;
  z = ORILLA;
  y = 0;
  rumbo = PI;
  andar = 0;
  ritmo = 0;
  tiempo = 0;
  reloj = 0;
  viaje?: { desde: number; hasta: number; u: number; retroceder: boolean };
  fase: Fase = 'libre';
  u = 0;
  guia: boolean;
  reducido: boolean;
  pausa = false;
  sonidos: TonoSal[] = [];
  activo = 0;
  indice = 0;
  fallo = -15;
  sorpresa = -15;
  cambio = -15;
  espuma = -15;
  version = 0;
  lluvias = [0, 0, 0, 0];
  cosecha = [0, 0, 0, 0];
  recogida = [-10, -10, -10, -10];

  private puntoInicial: Punto = { x: 0, y: 0, z: 0 };
  private rastro: Planta[] = [];
  private movimiento: Planta = { x: 0, z: 0 };
  private arribo?: Proposito;
  private soplando = false;
  private guiaPendiente?: boolean;
  get hayBrisa() {
    return this.soplando;
  }
  constructor(dato?: Salinas, reducido = false) {
    const s = leerSalinas(dato);
    this.cruce = s?.cruce ?? 0;
    this.golpes = s?.golpes ?? 0;
    this.secos = s?.secos ?? 0;
    this.cestos = s?.cestos ?? 0;
    this.llaves = s?.llaves ?? [0, 0];
    this.guia = this.reducido = reducido;
    this.colocar();
  }
  private colocar() {
    const p = salida(this.cruce);
    this.x = p.x;
    this.z = p.z;
    this.y = p.y;
    if (!this.cruce && !this.golpes) this.z = ORILLA;
    this.indice = this.cruce * 3;
    this.rumbo = this.cruce === 2 || this.golpes === 2 ? PI / 2 : PI;
    this.ritmo = this.andar = this.u = this.reloj = 0;
    this.viaje = undefined;
    this.fase = 'libre';
    this.fallo = this.sorpresa = this.espuma = this.cambio = -15;
    this.guiaPendiente = undefined;
    this.soltar();
    for (let i = 0; i < 4; i++) {
      this.lluvias[i] = this.cosecha[i] = this.listo(i) ? 1 : 0;
      this.recogida[i] = -10;
    }
  }
  /** R vuelve al inicio de este tramo, sin vaciar los tajos ya recogidos. */
  repetir() {
    if (this.final || this.pausa) return;
    this.colocar();
    this.sonidos.length = 0;
  }
  get recuerdo(): Salinas | undefined {
    if (this.final) return undefined;
    return leerSalinas({
      cruce: this.cruce,
      golpes: this.golpes,
      secos: this.secos,
      cestos: this.cestos,
      llaves: this.llaves,
    });
  }
  get final() {
    return this.fase === 'fin';
  }
  get libre() {
    return this.fase === 'libre' && !this.viaje && !this.pausa;
  }
  get quieto() {
    return this.guia || this.reducido;
  }
  get anda() {
    return this.rastro.length > 0;
  }
  get enAgua() {
    return this.indice % 3 !== 0;
  }
  get cuece() {
    return desvio(this.llaves);
  }
  get recogidos() {
    return TAJOS.filter(a => this.retirado(a.id)).length;
  }
  get abierto() {
    return this.cruce === 2 && this.fase !== 'llave';
  }
  listo(i: number) {
    return (this.secos & (1 << i)) !== 0;
  }
  retirado(i: number) {
    return (this.cestos & (1 << i)) !== 0;
  }
  get tiento() {
    return this.cruce === 2 ? 0 : this.quieto ? 1 : golpe(this.tiempo, this.cruce);
  }
  get aTiempo() {
    return this.tiento >= 0.445;
  }
  get conectado() {
    return this.golpes === 2 && this.puedeSaltar(1);
  }
  get bombeo() {
    return this.golpes + (this.fase === 'bomba' ? suave((this.u - 0.347) / 0.633) : 0);
  }
  nivel(k: number) {
    const llenado = k < this.cruce ? 2 : k === this.cruce ? this.bombeo : 0;
    // El agua sale del primero al llenar el segundo. La descarga por el
    // canal va bajando el cocedero a medida que se llenan los tajos.
    const gasto =
      k === 0
        ? (this.cruce < 1 ? 0 : this.cruce === 1 ? this.bombeo : 2) * 0.184
        : this.lluvias.reduce((a, b) => a + b, 0) * 0.087;
    return nivelBase(k) + 0.396 * llenado - gasto;
  }
  plataforma(i: number, t = this.reloj) {
    return balsa(i, t, this.nivel(i > 3 ? 1 : 0), this.quieto);
  }
  private puedeSaltar(lado: number) {
    const a = this.indice,
      b = a + lado;
    if (this.cruce >= 2 || b < this.cruce * 3 || b > this.cruce * 3 + 3) return false;
    if (this.quieto) return true;
    return abs(this.plataforma(a).z - this.plataforma(b).z) < 0.822;
  }
  // La flecha apunta al siguiente atraque. Solo se puede saltar allí
  // cuando ambas tablas están alineadas, sea cual sea el sentido.
  private alinear(lado: number) {
    const base = this.cruce * 3;
    const paso = min(this.indice, this.indice + lado) - base;
    const extremo = paso === 1 ? this.cruce === 1 : !this.cruce && paso === 2;
    this.reloj = extremo ? PERIODOS[this.cruce] * 0.5 : 0;
  }
  cercaDeRueda() {
    return EJES.findIndex((_, k) => distancia(this, puntoRueda(k)) < 0.761);
  }
  cercaDeTajo() {
    return TAJOS.findIndex(a => distancia(this, puntoTajo(a.id)) < 0.837);
  }
  private objetivo(p: Planta, a: Proposito): Proposito {
    return distancia(p, this) > 0.147 ? { tipo: 'andar', hasta: p } : a;
  }
  private siguienteTajo(): Proposito {
    const i = this.cuece,
      k = i >> 1;
    if (!this.listo(i)) return { tipo: 'soplar', k: i };
    if (!this.retirado(i)) return this.objetivo(puntoTajo(i), { tipo: 'barrer', k: i });
    const otro = i ^ 1;
    const n = k === 1 && !this.retirado(otro) ? 1 : 0;
    return this.objetivo(puntoRueda(n), { tipo: 'girar', k: n });
  }
  get sugerencia(): Proposito {
    if (this.final) return { tipo: 'mirar' };
    if (this.cruce < 2) {
      if (this.golpes === 2) return { tipo: 'saltar', lado: 1 };
      return this.objetivo(BOMBAS[this.cruce], { tipo: 'impulsar' });
    }
    return this.siguienteTajo();
  }
  get accionLocal(): Proposito {
    if (this.guia || this.final || this.cruce < 2) return this.sugerencia;
    const k = this.cercaDeRueda();
    if (k !== -1) return { tipo: 'girar', k };
    const i = this.cercaDeTajo();
    if (i !== -1 && !this.retirado(i) && this.listo(i)) return { tipo: 'barrer', k: i };
    return this.siguienteTajo();
  }

  soltar() {
    this.movimiento = { x: 0, z: 0 };
    this.rastro = [];
    this.arribo = undefined;
    this.soplando = false;
  }
  pausar() {
    this.mover(0, 0);
    this.pausa = !this.pausa;
  }
  alternar() {
    if (this.pausa || this.final) return;
    this.soltar();
    this.ponerGuia(!(this.guiaPendiente ?? this.guia));
  }
  private ponerGuia(valor: boolean) {
    if (this.fase === 'salto') {
      this.guiaPendiente = valor;
      return;
    }
    this.guia = valor;
    this.viaje = undefined;
    if (this.quieto && this.cruce < 2 && this.golpes === 2) {
      this.atracar();
    }
    if (this.quieto && this.abierto) this.regar(LLENAR + SECAR);
  }
  reducir(valor: boolean) {
    this.reducido = valor;
    // Mantener el destino elegido con el dedo aunque cambie la preferencia.
    this.mover(0, 0);
    if (valor) {
      if (this.pausa) this.guiaPendiente = true;
      else this.ponerGuia(true);
    }
  }
  mover(x: number, z: number) {
    if (!x && !z) {
      this.movimiento = { x: 0, z: 0 };
      return;
    }
    if (!this.libre) return;
    this.soltar();
    if (this.cruce < 2) {
      if (this.golpes === 2) {
        if (x) this.ejecutar({ tipo: 'saltar', lado: Math.sign(x) });
        return;
      }
      if (!this.cruce && this.quieto && z) {
        this.caminar({ x: 0, z: z > 0 ? ORILLA : 0 });
        return;
      }
    } else if (this.quieto) {
      const linea = [RAMPA, ...EJES];
      const a = linea.reduce((a, b) => (abs(a - this.x) < abs(b - this.x) ? a : b));
      const b = z === 0 ? 0 : this.z * z < -0.01 ? 0 : z > 0 ? SUR : a === RAMPA ? 0 : NORTE;
      const hacia = rango(linea.indexOf(a) + Math.sign(x), 0, 2);
      this.caminar({ x: linea[hacia], z: b });
      return;
    }
    this.movimiento = { x, z };
  }
  private caminar(p: Planta, alLlegar?: Proposito) {
    this.rastro = this.cruce === 2 ? entreTajos(this, p) : [p];
    this.arribo = alLlegar;
    if (this.reducido || !this.rastro.length) this.llegar();
  }
  private llegar() {
    for (const p of this.rastro) this.orientar(p.x, p.z);
    const paso = this.arribo;
    this.soltar();
    if (paso) this.ejecutar(paso);
  }
  private orientar(x: number, z: number) {
    if (hypot(z - this.z, x - this.x) > 0.0001) this.rumbo = atan2(x - this.x, z - this.z);
    this.x = x;
    this.z = z;
  }
  tocar(p: Planta) {
    if (!this.libre) return;
    if (this.guia) {
      this.accion();
      return;
    }
    this.soltar();
    if (this.cruce < 2) {
      if (this.golpes === 2) {
        this.ejecutar({ tipo: 'saltar', lado: this.enAgua && p.x < this.x - 1 ? -1 : 1 });
        return;
      }
      if (!this.cruce && p.z > 1 && abs(p.x) < 0.811) {
        this.caminar({ x: 0, z: rango(p.z, 0, ORILLA) });
        return;
      }
      this.accion();
      return;
    }
    const tajo = TAJOS.find(a => abs(a.x - p.x) < 1.675 && abs(a.z - p.z) < 1.671);
    if (tajo) {
      if (tajo.id === this.cuece && !this.listo(tajo.id)) {
        this.ejecutar({ tipo: 'soplar', k: tajo.id });
        return;
      }
      this.caminar(puntoTajo(tajo.id), { tipo: 'barrer', k: tajo.id });
      return;
    }
    const k = EJES.findIndex(x => hypot(x + GIRO - p.x, p.z + ZANJA) < 0.797);
    if (k !== -1) {
      this.caminar(puntoRueda(k), { tipo: 'girar', k });
      return;
    }
    this.caminar(p);
  }
  accion() {
    if (!this.libre || this.anda || this.soplando) return;
    this.ejecutar(this.accionLocal);
  }
  private denegar() {
    this.fallo = this.tiempo;
    this.sonidos.push('fuera');
  }
  private ejecutar(a: Proposito) {
    this.soltar();
    this.fallo = -15;
    switch (a.tipo) {
      case 'andar':
        this.caminar(a.hasta);
        return;
      case 'soplar':
        this.soplando = true;
        if (this.quieto) this.regar(LLENAR + SECAR);
        else this.sonidos.push('brisa');
        return;
      case 'impulsar':
        if (!this.aTiempo) {
          this.denegar();
          return;
        }
        this.x = BOMBAS[this.cruce].x;
        this.z = BOMBAS[this.cruce].z;
        this.rumbo = PI;
        this.fase = 'bomba';
        this.sonidos.push('impulso');
        break;
      case 'girar':
        this.activo = a.k;
        this.rumbo = 2.315;
        this.fase = 'llave';
        this.sonidos.push('cobre');
        break;
      case 'saltar': {
        if (!this.puedeSaltar(a.lado)) {
          this.denegar();
          return;
        }
        if (this.quieto && a.lado < 0) {
          this.atracar(-1);
          if (this.viaje) return;
        }
        this.puntoInicial = this.plataforma(this.indice);
        this.activo = this.indice + a.lado;
        this.fase = 'salto';
        this.sonidos.push('tabla');
        this.rumbo = atan2(a.lado * 2.045, this.plataforma(this.activo).z - this.z);
        break;
      }
      case 'barrer':
        if (!this.listo(a.k) || this.retirado(a.k)) {
          this.denegar();
          return;
        }
        this.activo = a.k;
        this.rumbo = PI / 2;
        this.fase = 'sal';
        this.sonidos.push('roce');
        break;
      case 'mirar':
        return;
    }
    this.u = 0;
    this.ritmo = 0;
    if (this.reducido) {
      this.animar(2);
      this.regar(LLENAR + SECAR);
    }
  }

  private ocupar() {
    const p = this.plataforma(this.indice);
    this.x = p.x;
    this.z = p.z;
    this.y = p.y;
  }
  private atracar(lado = 1) {
    if (!this.quieto || this.cruce === 2 || this.golpes !== 2) return;
    const a = this.reloj;
    this.alinear(lado);
    const b = this.reloj;
    const desde = faseCorcho(a, this.cruce),
      hasta = faseCorcho(b, this.cruce);
    if (!this.reducido && abs(desde - hasta) > 0.007) {
      this.reloj = a;
      this.viaje = { desde, hasta, u: 0, retroceder: lado < 0 };
    }
    this.ocupar();
  }
  private regar(dt: number) {
    if (!this.abierto || this.final) return;
    for (let i = 0; i < 4; i++) {
      if (this.listo(i)) continue;
      let resto = dt;
      if (this.lluvias[i] < 1) {
        if (i !== this.cuece) continue;
        resto = max(0, dt - LLENAR * (1 - this.lluvias[i]));
        this.lluvias[i] = min(1, this.lluvias[i] + dt / LLENAR);
        if (this.lluvias[i] === 1) this.sonidos.push('agua');
      }
      if (this.lluvias[i] === 1) {
        this.cosecha[i] = min(1, this.cosecha[i] + ((this.soplando && i === this.cuece ? 2.45 : 1) * resto) / SECAR);
        if (this.cosecha[i] > 1 - 1e-8) {
          this.secos |= 1 << i;
          this.version++;
          this.sonidos.push('cristal');
          this.sorpresa = this.tiempo;
          if (i === this.cuece) this.soplando = false;
        }
      }
    }
  }
  private animar(dt: number) {
    if (this.final || this.fase === 'libre') return;
    const paso =
      this.fase === 'bomba' ? TRASVASE : this.fase === 'llave' ? TURNO : this.fase === 'sal' ? BARRER : SALTO;
    const u = this.u;
    this.u = min(1, this.u + dt / paso);
    if (this.fase === 'bomba' && u < 0.379 && this.u >= 0.379) this.sonidos.push('agua');
    if (this.fase === 'salto') {
      const p = this.puntoInicial,
        b = this.plataforma(this.activo);
      this.x = p.x + (b.x - p.x) * this.u;
      this.y = p.y + (b.y - p.y) * this.u + 3.517 * this.u * (1 - this.u);
      this.z = p.z + (b.z - p.z) * this.u;
    }
    if (this.u < 1) return;
    const antes = this.fase;
    this.fase = 'libre';
    this.u = 0;
    if (antes === 'bomba') {
      this.golpes++;
      this.version++;
      this.espuma = this.tiempo;
      if (this.golpes === 2) {
        this.sonidos.push('cobre');
        this.rumbo = PI / 2;
        this.reloj = 0;
      }
    } else if (antes === 'salto') {
      this.sonidos.push('tabla');
      this.indice = this.activo;
      this.ocupar();
      if (this.indice === this.cruce * 3 + 3) {
        this.cruce++;
        this.golpes = 0;
        this.version++;
        this.cambio = this.tiempo;
        this.sonidos.push('cobre');
        this.rumbo = PI;
      }
      // Al reducir el movimiento la vista puede quedar en reposo en
      // este mismo fotograma. La guía debe estar lista antes del toque.
      if (this.guiaPendiente === undefined) this.atracar();
      else this.aplicarGuia();
    } else if (antes === 'llave') {
      this.llaves = girar(this.llaves, this.activo);
      this.version++;
    } else {
      this.cestos |= 1 << this.activo;
      this.recogida[this.activo] = this.tiempo;
      this.version++;
      if (this.cestos === 15) this.fase = 'fin';
      this.sonidos.push(this.final ? 'salina' : 'cesto');
    }
  }
  private pasear(dt: number) {
    const p = this.rastro[0];
    const a = p ? p.x - this.x : this.movimiento.x,
      b = p ? p.z - this.z : this.movimiento.z,
      l = hypot(a, b);
    let andado = 0;
    if (l > 0.00001 && (this.cruce === 2 || (!this.cruce && this.golpes !== 2))) {
      const d = min(p ? l : Infinity, dt * 3.746) / l;
      let x = this.x + a * d,
        z = this.z + b * d;
      if (!p) {
        if (!this.cruce) {
          x = 0;
          z = rango(z, 0, ORILLA);
        } else {
          if (!cuenca(x, this.z)) x = this.x;
          if (!cuenca(x, z)) z = this.z;
        }
      }
      andado = hypot(x - this.x, z - this.z);
      this.orientar(x, z);
    }
    this.ritmo += ((andado > 0.00001 ? 1 : 0) - this.ritmo) * (1 - Math.exp(-dt * 21));
    this.andar += andado * 4.549;
    if (p && distancia(this, p) < 0.005) {
      this.orientar(p.x, p.z);
      this.rastro.shift();
      if (!this.rastro.length) this.llegar();
    }
  }
  private aplicarGuia() {
    const valor = this.guiaPendiente;
    if (valor === undefined || this.fase === 'salto') return;
    this.guiaPendiente = undefined;
    this.ponerGuia(valor);
  }
  private pulso(dt: number) {
    this.tiempo += dt;
    this.aplicarGuia();
    if (this.reducido && this.rastro.length) this.llegar();
    if (this.viaje) {
      const v = this.viaje;
      v.u = min(1, v.u + dt / (0.317 + 0.679 * abs(v.hasta - v.desde)));
      this.reloj = relojCorcho(v.desde + (v.hasta - v.desde) * v.u, this.cruce);
      if (v.u >= 1 || this.reducido) {
        this.reloj = v.hasta * PERIODOS[this.cruce] * 0.5;
        this.viaje = undefined;
      }
      this.ocupar();
      if (!this.viaje && v.retroceder) this.ejecutar({ tipo: 'saltar', lado: -1 });
      return;
    }
    if (!this.quieto) this.reloj += dt * (this.fase === 'salto' ? 0.394 : 1);
    if (this.libre) {
      if (this.enAgua) this.ocupar();
      else this.pasear(dt);
    } else if (!this.final) this.animar(this.reducido ? 2 : dt);
    if (this.abierto) this.regar(this.quieto ? LLENAR + SECAR : dt);
  }
  avanzar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    let resto = min(0.15, dt);
    while (resto > 1e-8) {
      const paso = min(resto, 0.025);
      this.pulso(paso);
      resto -= paso;
    }
  }
}
