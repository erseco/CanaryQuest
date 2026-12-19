/** Carta de Orión centrada en Alnilam. El buscador con prisma muestra
 * el norte arriba y el este a la izquierda. Aproximación plana en grados
 * para este campo pequeño. La primera columna son minutos después de 5 h. */
function punto(minutos: number, dec: number) {
  return { x: (36.213 - minutos) * 0.25, y: dec + 1.202 };
}
export const ORION = {
  alnilam: punto(36.213, -1.202),
  alnitak: punto(40.759, -1.943),
  mintaka: punto(32.007, -0.299),
  betelgeuse: punto(55.17, 7.407),
  bellatrix: punto(25.13, 6.35),
  rigel: punto(14.54, -8.202),
  saiph: punto(47.756, -9.67),
  meissa: punto(35.14, 9.934),
  nebulosa: punto(35.4, -5.45),
};
export const ASTROS = [ORION.alnilam, ORION.betelgeuse, ORION.rigel, ORION.nebulosa];
export const RADIO_CAMPO = 6.62;
export const RETICULO = 0.497;
export const LENTE = 'lente';
export const ID_LENTE = 'lente-del-observatorio';
export interface Observacion {
  /** 0 al enfocar. 1 a 4 durante el barrido. */
  paso: number;
  foco: number;
  x: number;
  y: number;
}
const limite = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max));

export function recuperarObservacion(dato: unknown): Observacion | undefined {
  if (!dato || typeof dato !== 'object') return;
  const { paso, foco, x, y } = dato as Observacion;
  if (!Number.isInteger(paso) || paso < 0 || paso > ASTROS.length) return;
  if (!Number.isInteger(foco) || Math.abs(foco) > 7 || (paso > 0 && foco !== 0)) return;
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 8.5 || y < -11 || y > 12) return;
  return { paso, foco, x, y };
}

export class Buscador {
  actual: Observacion;
  constructor(guardado?: Observacion) {
    this.actual = recuperarObservacion(guardado) ?? { paso: 0, foco: -5, x: -2.3, y: 2.56 };
  }
  get objetivo() {
    return ASTROS[this.actual.paso - 1];
  }
  get fin() {
    return this.actual.paso > ASTROS.length;
  }
  get listo() {
    if (!this.actual.paso) return !this.actual.foco;
    return !this.fin && Math.hypot(this.objetivo.x - this.actual.x, this.objetivo.y - this.actual.y) <= RETICULO;
  }
  enfocar(posicion: number) {
    if (this.actual.paso || !Number.isFinite(posicion)) return;
    this.actual.foco = limite(Math.round(posicion), -7, 7) || 0;
  }
  apuntar(x: number, y: number) {
    if (!this.objetivo || !Number.isFinite(x) || !Number.isFinite(y)) return;
    this.actual.x = limite(x, -8.5, 8.5);
    this.actual.y = limite(y, -11, 12);
  }
  /** Al tocar una estrella precisa se centra incluso si no es la pedida.
   * El radio del imán no permite confundir las tres del cinturón. */
  tocar(dx: number, dy: number) {
    const { x, y } = this.actual;
    let d = 0.648,
      a = x + dx,
      b = y + dy;
    for (const p of Object.values(ORION)) {
      const r = Math.hypot(x + dx - p.x, y + dy - p.y);
      if (r < d) {
        a = p.x;
        b = p.y;
        d = r;
      }
    }
    this.apuntar(a, b);
  }
  guiar() {
    if (!this.actual.paso) this.enfocar(0);
    else if (this.objetivo) this.apuntar(this.objetivo.x, this.objetivo.y);
  }
  anotar() {
    if (!this.listo) return false;
    this.guiar();
    ++this.actual.paso;
    return true;
  }
  guardar() {
    return this.fin ? undefined : { ...this.actual };
  }
}
