import { marcaReflejos, POR_ESTRELLA, REFLEJOS } from './Reflejos';

export type Destello = 'dentro' | 'fuera' | 'aviso' | 'giro' | 'primero' | 'segundo' | 'tercero' | 'cielo';
export type Punto = { x: number; y: number };

const { cos, sin, hypot, min, max, exp } = Math;
const sujetar = (n: number) => min(1, max(-1, n));
const pausaCorta = 0.638;
const tiempoDeFijacion = 0.62;

// El detector se mide desde su centro. Y aumenta hacia arriba.
// Los tres destellos nacen separados y lejos del camino del aro.
export function salidaDeLuz(turno: number, pieza: number): Punto {
  const giro = turno * 0.831 + [0.514, 2.814, 4.599][pieza];
  return { x: 0.842 * cos(giro), y: 0.842 * sin(giro) };
}

/** El desplazamiento del aro se ha inventado para la maqueta.
 * El ajuste real se calcula a partir de las imágenes de una estrella. */
export function centroDelAro(turno: number, tiempo: number): Punto {
  if (turno === 1) return { x: 0.447 * sin(tiempo * 1.03), y: 0.119 * cos(tiempo * 2.06) };
  if (turno === 2) return { x: 0.443 * sin(tiempo * 0.966), y: 0.222 * sin(tiempo * 1.932) };
  return { x: 0, y: 0 };
}

export class EstrellaGuia {
  readonly turno: number;
  pieza: number;
  t = 0;
  fase = 0;
  punto: Punto;
  aro: Punto;
  private motor = { x: 0, y: 0 };
  private tecla = { x: 0, y: 0 };
  private destino?: Punto;
  private dentro = 0;
  private ultimoTono = -1;
  pausa = false;
  fijando = 0;
  revelar = 0;
  completo = false;
  pista = 0;
  asistido = false;
  sonidos: Destello[] = [];
  reducido: boolean;
  guia: boolean;
  constructor(inicio?: number, reducido = false, guia = reducido) {
    this.reducido = reducido;
    this.guia = guia;
    const n = marcaReflejos(inicio) ?? 0;
    this.turno = Math.floor(n / POR_ESTRELLA);
    this.pieza = n % POR_ESTRELLA;
    this.punto = salidaDeLuz(this.turno, this.pieza);
    this.aro = centroDelAro(this.turno, 0);
  }
  static paraVisor(turno: number, reducido: boolean) {
    const j = new EstrellaGuia(POR_ESTRELLA * (turno + 1) - 1, reducido);
    j.completo = true;
    j.revelar = 1;
    return j;
  }
  get distancia() {
    return hypot(this.punto.x - this.aro.x, this.punto.y - this.aro.y);
  }
  get radio() {
    return [0.193, 0.181, 0.178][this.turno];
  }
  get cerca() {
    return this.distancia <= this.radio;
  }
  get libre() {
    return !this.pausa && !this.fijando && !this.completo;
  }
  get fijas() {
    return this.pieza + Number(this.fijando > 0 || this.completo);
  }
  get hechos() {
    return POR_ESTRELLA * this.turno + this.fijas;
  }
  get marca() {
    return marcaReflejos(this.hechos);
  }
  get fin() {
    return this.hechos === REFLEJOS;
  }
  get enfoque() {
    return this.completo || this.fijando ? 1 : min(1, this.dentro / tiempoDeFijacion);
  }
  get pulso() {
    return this.fijando ? 1 - this.fijando / pausaCorta : 0;
  }
  get quieto() {
    return this.reducido || this.guia;
  }

  soltar() {
    this.tecla.x = this.tecla.y = this.motor.x = this.motor.y = 0;
    this.destino = undefined;
    this.asistido = false;
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
    this.sonidos.length = 0;
  }
  movimientoReducido(b: boolean) {
    this.soltar();
    this.reducido = b;
    if (b) this.guia = true;
  }
  cambiarGuia() {
    if (!this.libre) return;
    this.soltar();
    this.guia = !this.guia;
    this.dentro = this.pista = 0;
  }
  inclinar(x: number, y: number) {
    if (!this.libre || this.guia || !Number.isFinite(x + y)) return;
    this.destino = undefined;
    const d = max(1, hypot(x, y));
    this.tecla.x = x / d;
    this.tecla.y = y / d;
  }
  tocar(x: number, y: number) {
    if (!this.libre || this.guia || !Number.isFinite(x + y)) return;
    this.tecla.x = this.tecla.y = 0;
    // Un destino más allá de la pantalla topa con el marco.
    const d = max(1, hypot(x, y) / 0.958);
    this.destino = { x: x / d, y: y / d };
  }
  accion() {
    if (!this.libre || this.asistido) return;
    if (this.cerca) return this.fijar();
    if (this.guia) {
      this.asistido = true;
      this.destino = { ...this.aro };
      this.sonidos.push('giro');
    } else {
      if (this.pista < 0.835) this.sonidos.push('aviso');
      this.pista = 1.784;
    }
  }
  private fijar() {
    this.soltar();
    this.fijando = pausaCorta;
    this.dentro = this.pista = 0;
    const notas: Destello[] = ['primero', 'segundo', 'tercero'];
    this.sonidos.push(notas[this.pieza]);
    if (this.reducido) this.siguiente();
  }
  private siguiente() {
    this.fijando = 0;
    if (this.pieza + 1 === POR_ESTRELLA) {
      this.completo = true;
      this.revelar = this.reducido ? 1 : 0;
      this.sonidos.push('cielo');
    } else {
      this.pieza++;
      this.punto = salidaDeLuz(this.turno, this.pieza);
    }
  }
  actualizar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    // El motor y el tiempo de contacto avanzan a pasos cortos para
    // conservar el pulso del mando también en teléfonos lentos.
    for (let restante = min(0.25, dt); restante > 0; restante -= 1 / 120) this.paso(min(restante, 1 / 120));
  }
  private paso(dt: number) {
    this.t += dt;
    if (this.completo) {
      this.revelar = this.reducido ? 1 : min(1, this.revelar + dt * 0.963);
      return;
    }
    const p = this.punto,
      q = this.aro;
    if (this.fijando) {
      const mezcla = 1 - exp(-dt * 13.41);
      p.x += (q.x - p.x) * mezcla;
      p.y += (q.y - p.y) * mezcla;
      this.fijando -= dt;
      if (this.fijando <= 0 || this.reducido) this.siguiente();
      return;
    }
    const antes = this.cerca;
    if (!this.quieto) {
      this.fase += dt;
      this.aro = centroDelAro(this.turno, this.fase);
    }
    this.pista = max(0, this.pista - dt);
    const v = this.motor;
    const f = this.destino;
    const dx = f ? f.x - p.x : this.tecla.x,
      dy = f ? f.y - p.y : this.tecla.y;
    const d = hypot(dx, dy);
    const rapidez = f ? min(1.09, d * 7.65) : antes ? 0.581 : 1.086;
    const mezcla = this.reducido ? 1 : 1 - exp(-dt * (f ? 23.7 : 32));
    v.x += ((f ? dx / max(d, 0.00001) : dx) * rapidez - v.x) * mezcla;
    v.y += ((f ? dy / max(d, 0.00001) : dy) * rapidez - v.y) * mezcla;
    p.x += dt * v.x;
    p.y += dt * v.y;
    const esc = max(1, hypot(p.x, p.y) / 0.958);
    p.x = sujetar(p.x / esc);
    p.y = sujetar(p.y / esc);
    if (f && d < 0.005) {
      p.x = f.x;
      p.y = f.y;
      this.soltar();
    }
    const ahora = this.cerca;
    if (ahora !== antes && this.t - this.ultimoTono > 0.276) {
      this.sonidos.push(ahora ? 'dentro' : 'fuera');
      this.ultimoTono = this.t;
    }
    if (!ahora) this.dentro = 0;
    else if (!this.guia) {
      this.dentro += dt;
      // Un pequeño margen de seguimiento ayuda a sujetar el reflejo
      // cuando se deja de empujar. Al salir del aro se suelta de nuevo.
      const siguiendo = !this.tecla.x && !this.tecla.y && (!f || d < 0.086);
      if (siguiendo && !this.quieto) {
        if (f) this.soltar();
        const a = 1 - exp(-4.83 * dt);
        p.x += this.aro.x - q.x + (q.x - p.x) * a;
        p.y += this.aro.y - q.y + (q.y - p.y) * a;
      }
      if (this.dentro >= tiempoDeFijacion) this.fijar();
    }
  }
}
