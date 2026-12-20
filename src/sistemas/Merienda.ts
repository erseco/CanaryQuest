import { TRAMOS_MERIENDA, marcaMerienda } from './PapelDeRegalo';

const { exp, abs, cos, sign, max, min } = Math;
const limite = (x: number) => min(1, max(-1, x));
/** Del codo de la calle General al hotel. Longitudes y rapidez del paso en metros y segundos. */
export const CALLES = [
  { largo: 10.73, paso: 1.389, rafagas: [0.65, 0.3, -0.64, 0.25], cambios: 4 },
  { largo: 15.088, paso: 1.418, rafagas: [-0.68, 0.56, 0.82, -0.78, -0.31, 0.45], cambios: 6 },
  { largo: 6.223, paso: 0.903, rafagas: [0.65, -0.87, 0.36, -0.61, 0.91], cambios: 5 },
] as const;
export type FaseMerienda = 'listo' | 'andar' | 'descanso';
export type SonidoMerienda = 'empezar' | 'cambio' | 'borde' | 'centro' | 'sostener' | 'llegar' | 'regalo';

/** Inclinación y posición lateral normalizadas. Si el marco atrapa la
 * caja, el viajero deja de avanzar. Hay que devolverla al centro.
 * Un toque da un impulso corto, mantener permite resistir una racha. */
export class Merienda {
  hechos: number;
  fase: FaseMerienda = 'listo';
  pausa = false;
  guia: boolean;
  reducido: boolean;
  distancia = 0;
  ritmo = 0;
  reloj = 0;
  descanso = 0;
  inclinacion = 0;
  caja = 0;
  velocidad = 0;
  parada = false;
  resguardo = 0;
  protegido = false;
  readonly sonidos: SonidoMerienda[] = [];
  private mano = 0;
  private impulso = 0;
  private pulso = 0;
  private lado = 0;
  private aviso = 0;
  private tramoPaso = 0;
  private tiempo = 0;
  constructor(inicio = 0, reducido = false, guia = reducido) {
    this.hechos = marcaMerienda(inicio) ?? 0;
    this.reducido = reducido;
    this.guia = guia;
  }
  get fin() {
    return this.hechos === TRAMOS_MERIENDA;
  }
  get enMeta() {
    return this.fase === 'descanso';
  }
  get tramo() {
    return this.hechos - Number(this.enMeta);
  }
  get calle() {
    return CALLES[this.tramo];
  }
  get andando() {
    return this.fase === 'andar' && !this.pausa;
  }
  get avance() {
    return this.distancia / this.calle.largo;
  }
  get empuje() {
    if (this.enMeta || this.resguardo > 0) return 0;
    const { rafagas, cambios } = this.calle;
    if (this.guia) return rafagas[min(cambios - 1, this.tramoPaso)];
    const a = this.tiempo * (0.419 + 0.137 * this.tramo);
    const k = Math.floor(a);
    const f = min(1, (a - k) * 3.625);
    const actual = rafagas[k % cambios];
    const antes = k > 0 ? rafagas[(k - 1) % cambios] : actual;
    return (antes + (actual - antes) * f * f * (3 - 2 * f)) * (0.93 + 0.062 * cos(6.53 * a) + 0.047 * cos(8.92 * a));
  }
  /** Al detener el paso permanece el borde resaltado hasta recuperar el centro. */
  get corregir() {
    if (this.enMeta || this.resguardo > 0) return 0;
    if (this.guia) return -sign(this.empuje);
    if (this.parada || abs(this.caja) > 0.37) return -sign(this.caja);
    const prevista = this.caja + 0.225 * this.velocidad;
    return abs(prevista) > 0.28 ? -sign(prevista) : 0;
  }
  get turno() {
    return min(this.calle.cambios, this.tramoPaso + 1);
  }
  get ladoActivo() {
    return this.mano || this.impulso;
  }
  soltar() {
    this.mano = this.impulso = this.pulso = 0;
  }
  pausar() {
    this.soltar();
    this.pausa = !this.pausa;
  }
  repetir() {
    if (this.pausa || (this.enMeta && !this.fin)) return;
    if (this.fin) this.hechos = 0;
    this.soltar();
    this.fase = 'listo';
    this.protegido = this.parada = false;
    this.tiempo = this.tramoPaso = this.caja = this.velocidad = this.ritmo = this.inclinacion = 0;
    this.resguardo = this.aviso = this.lado = this.distancia = this.descanso = 0;
    this.sonidos.length = 0;
  }
  alternar() {
    if (this.enMeta || this.pausa) return;
    this.ponerGuia(!this.guia);
  }
  reducir(v: boolean) {
    this.reducido = v;
    this.soltar();
    if (v && !this.guia && !this.enMeta) this.ponerGuia(true);
  }
  private ponerGuia(g: boolean) {
    this.soltar();
    this.guia = g;
    this.resguardo = this.velocidad = this.ritmo = this.inclinacion = this.caja = 0;
    this.parada = false;
    if (g) {
      this.tramoPaso = min(this.calle.cambios - 1, Math.floor(this.avance * this.calle.cambios + 1e-8));
      this.preparar();
    }
  }
  /** Los lados son los de la pantalla, incluso en el tramo de vuelta. */
  apoyar(hacia: number) {
    if (this.pausa || this.enMeta || !Number.isFinite(hacia)) return;
    if (!hacia) {
      this.mano = 0;
      return;
    }
    if (this.fase === 'listo') this.empezar();
    if (this.guia) {
      if (sign(hacia) === this.corregir) this.pasoGuiado();
      else this.sonidos.push('borde');
    } else {
      const cambio = sign(this.mano) !== sign(hacia);
      this.mano = limite(hacia);
      if (cambio) {
        this.pulso = 0.184;
        this.impulso = this.mano;
      }
    }
  }
  accion() {
    if (this.pausa || this.fin) return;
    if (this.enMeta) {
      this.fase = 'listo';
      this.repetir();
    }
    if (this.fase === 'listo') this.empezar();
    else if (this.guia) this.pasoGuiado();
    else if (!this.protegido) {
      this.protegido = true;
      this.resguardo = 1.86;
      this.parada = false;
      this.sonidos.push('sostener');
    }
  }
  private empezar() {
    this.fase = 'andar';
    this.lado = sign(this.empuje);
    this.sonidos.push('empezar');
    this.preparar();
  }
  private preparar() {
    if (!this.guia || this.fase !== 'andar') return;
    this.inclinacion = 0.47 * this.empuje;
    this.caja = 0.86 * this.empuje;
  }
  private pasoGuiado() {
    if (!this.andando) return;
    const { cambios, largo } = this.calle;
    this.tramoPaso++;
    this.distancia = (largo * this.tramoPaso) / cambios;
    if (this.tramoPaso === cambios) this.llegar();
    else {
      this.preparar();
      this.sonidos.push('centro');
    }
  }
  private llegar() {
    this.soltar();
    this.distancia = this.calle.largo;
    this.hechos++;
    this.fase = 'descanso';
    this.parada = false;
    this.resguardo = this.caja = this.velocidad = this.inclinacion = this.ritmo = 0;
    this.sonidos.push(this.fin ? 'regalo' : 'llegar');
  }
  private paso(dt: number) {
    this.tiempo += dt;
    this.pulso = max(0, this.pulso - dt);
    if (!this.pulso) this.impulso = 0;
    this.resguardo = max(0, this.resguardo - dt);
    this.aviso = max(0, this.aviso - dt);
    const viento = this.empuje;
    if (abs(viento) > 0.18 && sign(viento) !== this.lado) {
      this.lado = sign(viento);
      this.sonidos.push('cambio');
    }
    const brisa = this.parada ? 0 : viento;
    const fuerza = this.resguardo ? -this.caja : limite(this.ladoActivo + 0.65 * brisa);
    this.inclinacion += (fuerza - this.inclinacion) * (1 - exp(-11.35 * dt));
    const meta = this.resguardo
      ? -4.13 * this.caja
      : 2.86 * this.inclinacion + 0.184 * brisa - (this.parada && abs(this.caja) > 0.764 ? 0 : 0.37) * this.caja;
    this.velocidad += (meta - this.velocidad) * (1 - exp(-6.043 * dt));
    this.caja = limite(this.caja + this.velocidad * dt);
    if (abs(this.caja) >= 1 && this.caja * this.velocidad > 0) this.velocidad = 0;
    if (abs(this.caja) > 0.882 && !this.parada && !this.resguardo) {
      this.parada = true;
      this.sonidos.push('borde');
    } else if (this.parada && abs(this.caja) < 0.405) {
      this.parada = false;
      this.sonidos.push('centro');
    } else if (!this.parada && abs(this.caja) < 0.179 && abs(this.velocidad) > 1 && !this.aviso) {
      this.aviso = 0.895;
      this.sonidos.push('centro');
    }
    const rapidez = this.parada ? 0 : (1 - 0.68 * this.caja * this.caja) * this.calle.paso;
    this.ritmo += (rapidez - this.ritmo) * (1 - exp(-8.66 * dt));
    this.distancia += this.ritmo * dt;
    if (this.distancia >= this.calle.largo) {
      if (this.parada) this.distancia = this.calle.largo - 0.004;
      else this.llegar();
    }
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    let resto = min(0.16, dt);
    while (resto > 1e-8) {
      const d = min(resto, 1 / 90);
      resto -= d;
      if (!this.reducido) this.reloj += d;
      if (this.enMeta) this.descanso = this.reducido ? 3 : min(3, this.descanso + d);
      else if (this.andando && !this.guia) this.paso(d);
    }
  }
}
