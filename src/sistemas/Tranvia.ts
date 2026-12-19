/** Distancias en metros de la maqueta, desde el tope delantero. Las tres
 * paradas del juego y el puesto de flores son una licencia del recorrido. */
export const PASAJE_TRIANA = 'pasaje-de-triana';
export const ANDENES = [21, 48, 79] as const;
export const FLORES = 33;
export const MARGEN = 1.38;
const ANTES = 4.384,
  FRENO = 1.739;
export type Palanca = -1 | 0 | 1;
type Fase = 'salida' | 'marcha' | 'paso' | 'cruce' | 'alcance' | 'pasada' | 'anden' | 'fin';
export interface Talon {
  tramos: number;
  sellos: number;
}

/** Solo se reanuda en un andén. Las marcas de precisión son acumulables
 * entre viajes. Una partida que ya tiene el pasaje siempre lo conserva. */
export function leerTalon(dato: unknown, conPasaje: boolean): Talon | undefined {
  const { tramos, sellos } = (dato ?? {}) as Partial<Talon>;
  const hechos = conPasaje ? 3 : tramos === 1 || tramos === 2 ? tramos : 0;
  if (!hechos) return;
  return {
    tramos: hechos,
    sellos:
      typeof sellos === 'number' && Number.isInteger(sellos) && sellos >= 0 && sellos < 8
        ? sellos & ((1 << hechos) - 1)
        : 0,
  };
}

export function sellar(viejo: Talon | undefined, nuevo: Talon): Talon {
  return { tramos: Math.max(viejo?.tramos ?? 0, nuevo.tramos), sellos: (viejo?.sellos ?? 0) | nuevo.sellos };
}

export function marchaGuia(metros: number) {
  if (metros < ANDENES[0]) return 1.772;
  if (metros < ANDENES[1]) return metros < FLORES ? 1.397 : 1.961;
  return 1.642 + 0.442 * Math.sin((metros - 48) * 0.429) + 0.203 * Math.cos(metros * 0.373);
}

export class Tranvia {
  etapa: number;
  fase: Fase = 'salida';
  pausa = false;
  porPasos: boolean;
  mando: Palanca = 0;
  frente: number;
  guia: number;
  ritmo = 0;
  velocidad = 0;
  tiempo = 0;
  pasoCarro = 0;
  silbido = 0;
  avisos = 0;
  sellos: number;
  fino = false;
  constructor(talon?: Talon, porPasos = false) {
    this.etapa = talon?.tramos === 1 || talon?.tramos === 2 ? talon.tramos : 0;
    this.sellos = this.etapa ? (talon?.sellos ?? 0) : 0;
    this.porPasos = porPasos;
    this.frente = this.inicio;
    this.guia = this.frente + ANTES;
  }
  get inicio() {
    return ANDENES[this.etapa - 1] ?? 0;
  }
  get parada() {
    return ANDENES[this.etapa];
  }
  get esperaCarro() {
    return this.etapa === 1 && this.pasoCarro < 1;
  }
  get objetivo() {
    return this.esperaCarro ? FLORES : this.parada;
  }
  get distancia() {
    return this.objetivo - this.frente;
  }
  get hueco() {
    return this.guia - this.frente;
  }
  get llegada() {
    return this.fase === 'anden' || this.fase === 'fin';
  }
  get completado() {
    return this.fase === 'fin';
  }
  get marcha() {
    return !this.pausa && this.fase === 'marcha';
  }
  get talon(): Talon {
    return { tramos: this.etapa + Number(this.llegada), sellos: this.sellos };
  }
  get frenada() {
    return this.velocidad ** 2 / (2 * FRENO);
  }
  get enZona() {
    return Math.abs(this.distancia) <= MARGEN;
  }
  get consejo(): Palanca {
    // Proyectar también el avance durante un cambio de palanca. En modo
    // por pasos hay que poder detenerse en el siguiente turno.
    const hasta = this.distancia - this.frenada;
    const paso = this.porPasos ? 1.475 : 0.594;
    if (hasta <= this.velocidad * paso * 0.61 + 0.21) return -1;
    if (this.hueco < 2.616 + this.velocidad * 0.362 && this.velocidad > 1.343) return -1;
    if (this.velocidad < 0.324) return 1;
    const objetivo = marchaGuia(this.guia - ANTES) + 0.43 * (this.hueco - ANTES);
    if (this.velocidad > objetivo + 0.561) return -1;
    if (this.velocidad < objetivo - (this.porPasos ? 0.359 : 0.146) && hasta > this.velocidad * paso + 0.488) return 1;
    return 0;
  }
  /** Señal de salida y aviso al cruzar el carro. En marcha se puede pitar libremente. */
  pitar() {
    if (this.pausa || this.completado) return false;
    if (this.fase === 'pasada') {
      this.reintentar();
      return false;
    }
    if (this.fase === 'cruce') return false;
    if (this.fase === 'anden') {
      this.etapa++;
      this.avisos = 0;
      this.fino = false;
    }
    if (this.fase === 'paso') {
      this.fase = 'cruce';
      if (this.porPasos) this.avanzar(3.2);
    } else if (!this.marcha) {
      this.fase = 'marcha';
    } else if (this.silbido > 0.189) return false;
    this.silbido = 0.715;
    return true;
  }
  detener(pausa: boolean) {
    this.pausa = pausa;
    this.mando = 0;
    if (this.porPasos && !pausa && this.fase === 'cruce') this.avanzar(3.2);
  }
  ayudar(porPasos: boolean) {
    this.porPasos = porPasos;
    this.mando = 0;
    if (porPasos && !this.pausa && this.fase === 'cruce') this.avanzar(3.2);
  }
  reintentar() {
    if (this.llegada || this.pausa) return;
    this.fase = 'salida';
    this.frente = this.inicio;
    this.guia = this.frente + ANTES;
    this.pasoCarro = this.avisos = this.ritmo = this.velocidad = this.mando = this.silbido = 0;
  }
  mover(mando: Palanca) {
    if (!this.marcha) return;
    this.mando = mando;
    if (!this.porPasos) return;
    this.avanzar(mando === -1 ? Math.max(0.82, this.velocidad / FRENO + 0.017) : 1.475);
    this.mando = 0;
  }
  actualizar(dt: number) {
    if (this.pausa || this.porPasos || dt <= 0 || !Number.isFinite(dt)) return;
    this.avanzar(Math.min(dt, 0.1));
  }
  private avanzar(dt: number) {
    const detectar = this.porPasos && this.distancia > this.frenada + 0.032;
    const n = Math.ceil(dt * 120);
    const delta = dt / n;
    for (let i = 0; i < n; i++) {
      this.tiempo += delta;
      this.silbido = Math.max(0, this.silbido - delta);
      if (this.fase === 'cruce') {
        // Antes de que el puesto de flores cruce los raíles, el empleado
        // avanza hasta dejar libre la bocacalle.
        this.guia = Math.min(FLORES + ANTES, this.guia + 2.646 * delta);
        this.pasoCarro = Math.min(1, this.pasoCarro + delta / 3);
        if (this.pasoCarro === 1) {
          this.fase = 'marcha';
          this.mando = 0;
          break;
        }
      } else if (this.marcha) {
        this.integrar(delta);
        // En modo por pasos, al llegar al punto de corte se puede decidir
        // si se tira del freno sin que el impulso consuma el turno entero.
        if (detectar && this.mando !== -1 && this.distancia <= this.frenada + 0.032) break;
      }
    }
  }
  private parar(fase: Fase) {
    this.velocidad = this.ritmo = this.mando = 0;
    this.fase = fase;
  }
  private integrar(dt: number) {
    // El empleado echa a andar delante del tope y espera si el coche
    // se queda atrás. Al final se detiene más allá de la franja de parada.
    const hastaElFinal = this.objetivo + ANTES - this.guia;
    const ritmo = Math.min(
      marchaGuia(this.guia - ANTES),
      Math.max(0, (6.781 - this.hueco) * 1.718),
      Math.sqrt(4.32 * Math.max(0, hastaElFinal)),
    );
    this.ritmo += Math.max(-2.163 * dt, Math.min(1.724 * dt, ritmo - this.ritmo));
    this.guia += Math.max(0, Math.min(hastaElFinal, this.ritmo * dt));
    const a = this.mando === -1 ? -FRENO : (this.mando === 1 ? 1.193 : 0) - 0.111 - this.velocidad * 0.136;
    const v = Math.max(0, Math.min(3.44, this.velocidad + a * dt));
    this.frente += (v + this.velocidad) * dt * 0.5;
    this.velocidad = v;
    if (this.distancia < -MARGEN) {
      this.parar('pasada');
    } else if (this.hueco < 2.048 && v > 0.146) {
      // La señal corta la marcha antes de que el tranvía alcance al guía.
      this.avisos++;
      this.parar('alcance');
    } else if (v === 0 && this.enZona) {
      if (this.esperaCarro) {
        this.parar('paso');
        return;
      }
      this.fino = Math.abs(this.distancia) < 0.584 && !this.avisos;
      if (this.fino) this.sellos |= 1 << this.etapa;
      this.parar(this.etapa === ANDENES.length - 1 ? 'fin' : 'anden');
    }
  }
}
