/** Las tres marcas son un juego de la visita, no están en las piezas reales.
 * El orden de descubrimiento es libre y el giro no se guarda. */
export const POSTAL = 'postal-de-puntagrande';
export const PIEZAS = ['arturo', 'brujula', 'telegrafo'] as const;
export type PiezaNaval = typeof PIEZAS[number];
export const VISTAS = [...PIEZAS, 'postal'] as const;
export type VistaNaval = typeof VISTAS[number];
const { PI, sin, cos, atan2, abs, sign, min } = Math;
const INICIO = { arturo: 0.398, brujula: -1.997, telegrafo: 2.26, postal: 0 };
const META = { arturo: PI, brujula: 0, telegrafo: 0, postal: 0 };
const normalizar = (radianes: number) => atan2(sin(radianes), cos(radianes));
export const PASO = PI / 8;

export function sellosValidos(dato: unknown): PiezaNaval[] {
  return Array.isArray(dato) ? PIEZAS.filter(p => dato.includes(p)) : [];
}

export class Postal {
  readonly sellos: PiezaNaval[];
  vista: VistaNaval;
  angulo: number;
  private destino: number;

  constructor(sellos: unknown, vista?: VistaNaval) {
    this.sellos = sellosValidos(sellos);
    this.vista = vista === 'postal' && !this.completa ? this.siguiente : vista ?? this.siguiente;
    this.destino = this.angulo = INICIO[this.vista];
  }
  get completa() { return this.sellos.length === PIEZAS.length; }
  get siguiente(): VistaNaval { return PIEZAS.find(p => !this.sellos.includes(p)) ?? 'postal'; }
  get encontrada() { return this.vista !== 'postal' && this.sellos.includes(this.vista); }
  get girando() { return this.destino !== this.angulo; }
  get falta() { return normalizar(META[this.vista] - this.angulo); }
  get alineada() { return !this.girando && abs(this.falta) <= PASO * 0.53; }

  elegir(vista: VistaNaval) {
    if (vista === 'postal' && !this.completa) return;
    this.vista = vista;
    this.destino = this.angulo = INICIO[vista];
  }

  girar(delta: number) {
    if (this.vista === 'postal' || !Number.isFinite(delta)) return;
    this.destino = normalizar(this.destino + delta);
    if (!this.encontrada && abs(normalizar(this.destino - META[this.vista])) <= PASO * 0.53)
      this.destino = META[this.vista];
  }

  arrastrar(delta: number) {
    if (this.vista === 'postal' || !Number.isFinite(delta)) return;
    this.destino = this.angulo = normalizar(this.angulo + delta);
  }

  /** Un paso asistido por el arco corto. Acepta teclado con un solo pulsador. */
  acercar() {
    if (this.girando || this.alineada || this.vista === 'postal') return;
    this.girar(sign(this.falta) * min(abs(this.falta), 2 * PASO));
  }

  avanzar(dt: number, reducido = false) {
    if (!this.girando || !Number.isFinite(dt)) return;
    const falta = normalizar(this.destino - this.angulo);
    const paso = Math.max(0, min(0.1, dt)) * 5.84;
    this.angulo = reducido || abs(falta) <= paso
      ? this.destino : normalizar(this.angulo + sign(falta) * paso);
  }

  sellar() {
    if (this.vista === 'postal' || this.encontrada || !this.alineada) return false;
    this.destino = this.angulo = META[this.vista];
    this.sellos.push(this.vista);
    return true;
  }
}
