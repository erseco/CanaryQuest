/** Descarga de una falúa. Todas las magnitudes están a escala de la
 * maqueta. La carga se guarda al apoyarse en el muelle, nunca en el aire. */
export const MANIFIESTO = 'manifiesto-de-la-punta';
export const FLETES = [
  { id: 'legumbres', banco: 1.23, destino: 1.18, margen: 0.53, freno: 2.45 },
  { id: 'tejas', banco: -1.23, destino: 3.78, margen: 0.39, freno: 1.88 },
  { id: 'cemento', banco: 0, destino: 2.48, margen: 0.42, freno: 1.37 },
] as const;
export type Mercancia = typeof FLETES[number]['id'];
export const RADIO_PLUMA = 5.56, EJE_PLUMA = -4.25, POLEA = 5.64;
export const PISO = 1.05, AMARRE = 1.07, GANCHO = 3.54;
export const PASO_GRUA = 0.42;
const limite = (x: number) => Math.max(-4.39, Math.min(4.28, x));
const suave = (f: number) => f * f * (3 - 2 * f);
const mezclar = (a: number, b: number, f: number) => a + (b - a) * f;
export const arcoPluma = (x: number) => EJE_PLUMA + Math.sqrt(RADIO_PLUMA ** 2 - x * x);
export function contarFletes(valor: unknown) {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0 && valor <= FLETES.length ? valor : 0;
}

/** El eje largo de la barca es tangente al arco que describe la pluma. */
export function posicionFalua(t: number, calma: boolean) {
  const x = -2.72 + (calma ? 0 : 0.37 * Math.sin(1.37 * t) + 0.09 * Math.sin(2.84 * t));
  const y = 0.51 + (calma ? 0 : 0.109 * Math.sin(2.3 * t) + 0.049 * Math.sin(3.37 * t));
  const giro = Math.asin(x / RADIO_PLUMA);
  const escora = calma ? 0 : 0.067 * Math.sin(t * 2.1);
  return { x, y, z: arcoPluma(x), giro, escora };
}
type Punto = { x: number; y: number; z: number };
export type FaseGrua = 'buscar' | 'enganchar' | 'izar' | 'llevar' | 'depositar' | 'recoger' | 'listo';
export type GuiaGrua = 'izquierda' | 'derecha' | 'frenar' | 'centro';
const DURACION = { enganchar: 0.65, izar: 1.11, depositar: 1.02, recoger: 0.67 };

export class Pescante {
  entregas: number;
  fase: FaseGrua;
  /** Abscisa del extremo de la pluma. El gancho oscila por debajo. */
  pluma = 0.36;
  objetivo = this.pluma;
  tiempo = 0;
  tranquilo: boolean;
  private velocidad = 0;
  private angulo = 0;
  private vaiven = 0;
  private progreso = 0;
  private partida: Punto = { x: 0, y: 0, z: 0 };

  constructor(entregas = 0, tranquilo = false) {
    this.entregas = contarFletes(entregas);
    this.fase = this.entregas === FLETES.length ? 'listo' : 'buscar';
    this.tranquilo = tranquilo;
  }

  get flete() { return FLETES[Math.min(this.entregas, FLETES.length - 1)]; }
  get libre() { return this.fase === 'buscar' || this.fase === 'llevar'; }
  get suspendido() { return this.fase === 'izar' || this.fase === 'llevar' || this.fase === 'depositar'; }
  get barca() { return posicionFalua(this.tiempo, this.tranquilo); }

  sobreBarca(i: number): Punto {
    const { x, y, z, giro, escora } = this.barca;
    const banco = FLETES[i].banco;
    const u = banco * Math.cos(escora) - AMARRE * Math.sin(escora);
    return {
      x: x + u * Math.cos(giro), y: y + AMARRE * Math.cos(escora) + banco * Math.sin(escora),
      z: z - u * Math.sin(giro),
    };
  }
  enTierra(i: number): Punto {
    const x = FLETES[i].destino;
    return { x, y: PISO + AMARRE, z: arcoPluma(x) };
  }

  get blanco(): Punto {
    const i = Math.min(this.entregas, FLETES.length - 1);
    return this.fase === 'buscar' || this.fase === 'enganchar' ? this.sobreBarca(i) : this.enTierra(i);
  }
  get gancho(): Punto {
    const largo = POLEA - GANCHO;
    const x = this.pluma + largo * Math.sin(this.angulo);
    const y = POLEA - largo * Math.cos(this.angulo);
    const z = arcoPluma(this.pluma);
    if (this.libre || this.fase === 'listo') return { x, y, z };
    const f = suave(this.progreso);
    const fin = this.fase === 'enganchar' || this.fase === 'depositar' ? this.blanco : { x, y, z };
    return {
      x: mezclar(this.partida.x, fin.x, f), y: mezclar(this.partida.y, fin.y, f),
      z: mezclar(this.partida.z, fin.z, f),
    };
  }
  get guia(): GuiaGrua {
    const dx = this.blanco.x - this.gancho.x;
    const margen = this.tranquilo ? 0.47 : this.flete.margen;
    if (Math.abs(dx) > margen) return dx > 0 ? 'derecha' : 'izquierda';
    if (Math.abs(this.velocidad) > 0.67 || Math.abs(this.vaiven) > 0.53 ||
      Math.abs(this.objetivo - this.pluma) > 0.19) return 'frenar';
    return 'centro';
  }

  apuntar(x: number) {
    if (!this.libre || !Number.isFinite(x)) return;
    this.objetivo = limite(x);
    if (this.tranquilo) this.pluma = this.objetivo;
  }

  mover(pasos: number) { this.apuntar(this.objetivo + pasos * PASO_GRUA); }

  sinPrisa(activar: boolean) {
    this.tranquilo = activar;
    if (!activar) return;
    this.detener();
    if (!this.libre && this.fase !== 'listo') this.terminarManiobra();
  }

  private detener() {
    this.objetivo = this.pluma;
    this.velocidad = this.angulo = this.vaiven = 0;
  }

  /** Solo se acciona el torno cuando la eslinga está encima y sin impulso.
   * El torno eleva antes de permitir que el brazo cruce el pretil. */
  accionar(): boolean {
    if (!this.libre || this.guia !== 'centro') return false;
    this.partida = this.gancho;
    this.fase = this.fase === 'buscar' ? 'enganchar' : 'depositar';
    this.progreso = 0;
    this.detener();
    if (this.tranquilo) this.terminarManiobra();
    return true;
  }

  private terminarManiobra() {
    this.progreso = 1;
    this.partida = this.gancho;
    this.progreso = 0;
    switch (this.fase) {
      case 'enganchar': this.fase = this.tranquilo ? 'llevar' : 'izar'; break;
      case 'izar': this.fase = 'llevar'; break;
      case 'depositar':
        this.entregas++;
        this.fase = this.tranquilo ? this.siguiente() : 'recoger';
        break;
      case 'recoger': this.fase = this.siguiente(); break;
    }
  }

  private siguiente() { return this.entregas === FLETES.length ? 'listo' : 'buscar'; }

  actualizar(dt: number) {
    if (this.tranquilo || !Number.isFinite(dt) || dt <= 0) return;
    // Subpasos para que una caída de fotogramas no impulse el péndulo.
    let pendiente = Math.min(0.25, dt);
    while (pendiente > 1e-8) {
      const paso = Math.min(1 / 120, pendiente);
      pendiente -= paso;
      this.tiempo += paso;
      const fase = this.fase;
      if (fase === 'listo') continue;
      if (fase !== 'buscar' && fase !== 'llevar') {
        this.progreso += paso / DURACION[fase];
        if (this.progreso >= 1 - 1e-8) this.terminarManiobra();
        continue;
      }
      const velocidad = this.velocidad;
      const limite = fase === 'buscar' ? 2.78 : 2.29;
      const orden = Math.min(limite, Math.max(-limite, (this.objetivo - this.pluma) * 7));
      this.velocidad += (orden - this.velocidad) * (1 - Math.exp(-paso * 12));
      this.pluma += this.velocidad * paso;
      // Péndulo amortiguado con aceleración horizontal del punto de suspensión.
      const largo = POLEA - GANCHO, freno = this.suspendido ? this.flete.freno : 2.3;
      this.vaiven -= (this.velocidad - velocidad) * Math.cos(this.angulo) / largo;
      this.vaiven -= paso * (9.81 / largo * Math.sin(this.angulo) + freno * this.vaiven);
      this.angulo = Math.max(-0.49, Math.min(0.49, this.angulo + this.vaiven * paso));
    }
  }
}
