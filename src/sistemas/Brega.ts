import { SERIES, TOTAL, marcaDeBrega } from './Apoyos';

export interface PuntoArena {
  x: number;
  z: number;
}
export type SonBrega = 'silbato' | 'arena' | 'apoyo' | 'caida' | 'manos' | 'grada';
const { hypot, cos, sin, PI, min, max, exp, atan2 } = Math;
const limitar = (x: number) => max(0, min(1, x));
const curva = (t: number) => limitar(t) ** 2 * (3 - 2 * limitar(t));
const origen = () => ({ x: 0, z: 0 });
export const SALUDO = 2.3,
  TROPIEZO = 3.19,
  BORDE = 2.633;
const TIEMPO = 0.48,
  RADIO = 0.568;

/** Dácil y Yaiza entrenan juntas. La referencia de control es siempre el
 * punto medio de las dos, aunque ellas pivoten sobre la arena. */
export class Brega {
  readonly sonidos: SonBrega[] = [];
  readonly serie: number;
  readonly inicio: number;
  readonly pareja = origen();
  readonly velocidad = origen();
  readonly eje = origen();
  readonly huella = origen();
  readonly pasos: ReadonlyArray<[number, number]>;
  hechos: number;
  pausa = false;
  guiada: boolean;
  reducir: boolean;
  t = 0;
  paso = 0;
  salida = 0;
  saludo = 0;
  ayuda = 0;
  despiste = 0;
  apoyo = 0;
  recobro = 0;
  angulo = 0;
  ritmo = 0;
  viaje = 0;
  freno = 0;
  objetivo?: PuntoArena;
  asistido = false;
  private curso = 0;
  private intencion = false;
  private rumbo = 0;
  private orientacion = 0;
  private readonly caida = origen();
  private readonly fijada = origen();
  constructor(n = 0, guiada?: boolean, reducir = false) {
    this.hechos = marcaDeBrega(n) ?? 0;
    this.inicio = this.hechos;
    this.serie = 0;
    while (this.inicio >= SERIES[this.serie].length) {
      this.inicio -= SERIES[this.serie].length;
      this.serie++;
    }
    this.pasos = SERIES[this.serie];
    this.paso = this.inicio;
    this.guiada = guiada ?? reducir;
    this.reducir = reducir;
    if (this.paso) [this.pareja.x, this.pareja.z] = this.pasos[this.paso - 1];
    this.saludo = reducir ? SALUDO : 0;
    this.marcar();
  }
  get completa() {
    return this.paso >= this.pasos.length;
  }
  get fin() {
    return this.hechos === TOTAL;
  }
  get activa() {
    return !this.pausa && !this.completa;
  }
  get juega() {
    return this.activa && this.saludo >= SALUDO && !this.ayuda;
  }
  get libre() {
    return this.juega && !this.apoyo && !this.recobro;
  }
  get distancia() {
    return hypot(this.huella.x - this.pareja.x, this.huella.z - this.pareja.z);
  }
  get cerca() {
    return this.distancia <= RADIO;
  }
  get firme() {
    return this.apoyo / TIEMPO;
  }
  get fuerza() {
    return hypot(this.velocidad.x, this.velocidad.z);
  }
  get marca() {
    return marcaDeBrega(this.hechos);
  }
  get giro() {
    return this.rumbo;
  }
  private marcar() {
    if (this.completa) return;
    const [x, z] = this.pasos[this.paso];
    const a = this.curso * (this.serie === 2 ? 1.435 : 1.074) + this.paso * 1.285;
    const u = this.guiada || this.reducir ? 0 : this.serie;
    const s = u === 1 ? 0.313 : u === 2 ? 0.486 : 0;
    this.huella.x = x + s * cos(a);
    this.huella.z = z + s * sin((u === 2 ? 1.517 : 1) * a) * 0.766;
  }
  soltar() {
    this.objetivo = undefined;
    this.eje.x = this.eje.z = 0;
    this.asistido = false;
    this.freno = 0;
  }
  private parar() {
    this.soltar();
    this.velocidad.x = this.velocidad.z = 0;
  }
  private plantar() {
    Object.assign(this.fijada, this.pareja);
    this.apoyo = 0.001;
    this.parar();
  }
  caminar(x: number, z: number) {
    if (!this.activa || this.guiada || !Number.isFinite(x + z)) return;
    if (x || z) {
      this.recobro = 0;
      this.intencion = true;
      this.objetivo = undefined;
      const k = max(1, hypot(x, z));
      this.eje.x = x / k;
      this.eje.z = z / k;
    } else this.eje.x = this.eje.z = 0;
  }
  tocar(x: number, z: number) {
    if (!this.activa || this.guiada || this.ayuda || this.apoyo || !Number.isFinite(x + z)) return;
    this.soltar();
    this.recobro = 0;
    this.intencion = true;
    const k = max(1, hypot(x, z) / 3.18);
    this.objetivo = { x: x / k, z: z / k };
  }
  pausar() {
    if (this.completa) return;
    this.pausa = !this.pausa;
    this.parar();
    this.sonidos.length = 0;
  }
  cambiarGuia() {
    if (!this.activa) return;
    this.parar();
    this.guiada = !this.guiada;
    if (!this.apoyo && !this.ayuda) this.marcar();
  }
  accion() {
    if (!this.activa || this.ayuda || this.apoyo) return;
    this.recobro = 0;
    if (this.saludo < SALUDO) {
      this.saludo = SALUDO;
      this.sonidos.push('silbato');
      if (!this.guiada) return;
    }
    this.intencion = true;
    if (this.guiada) {
      this.asistido = true;
      this.objetivo = { ...this.huella };
      if (this.reducir) {
        Object.assign(this.pareja, this.huella);
        this.anotar();
      }
    } else if (this.cerca) this.plantar();
    else {
      this.soltar();
      this.freno = 0.368;
    }
  }
  movimientoReducido(reducir: boolean) {
    this.reducir = reducir;
    if (reducir) {
      this.parar();
      this.guiada = true;
      if (!this.apoyo) this.marcar();
      if (this.ayuda) this.levantar();
      this.saludo = SALUDO;
      this.recobro = 0;
      this.salida = this.completa ? 1.79 : 0;
    }
  }
  private anotar() {
    this.parar();
    this.paso++;
    this.hechos++;
    this.curso = 0;
    this.intencion = false;
    this.despiste = 0;
    this.apoyo = 0;
    this.recobro = this.reducir ? 0 : 0.317;
    this.sonidos.push('apoyo');
    if (this.completa) {
      this.salida = this.reducir ? 1.79 : 0;
      this.sonidos.push('grada');
    } else this.marcar();
  }
  private tropezar() {
    this.parar();
    Object.assign(this.caida, this.pareja);
    this.orientacion = this.angulo;
    this.sonidos.push('caida');
    this.ayuda = 0.001;
    this.despiste = 0;
    if (this.reducir) this.levantar();
  }
  private levantar() {
    this.intencion = false;
    this.ayuda = 0;
    this.parar();
    this.pareja.x = this.pareja.z = 0;
    this.despiste = 2.43;
    this.marcar();
  }
  actualizar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    let queda = min(0.12, dt);
    while (queda > 1e-8) {
      const h = min(queda, 1 / 120);
      this.avanzar(h);
      queda -= h;
    }
  }
  private darPasos(h: number) {
    const r = this.fuerza;
    if (r > 0.07) this.rumbo = atan2(this.velocidad.x, this.velocidad.z);
    const metros = r * h;
    const antes = Math.floor(this.viaje / 0.586);
    this.viaje += metros;
    if (Math.floor(this.viaje / 0.586) > antes) this.sonidos.push('arena');
    this.ritmo += (metros * PI) / 0.535;
    return metros;
  }
  private avanzar(h: number) {
    this.t += h;
    if (this.saludo < SALUDO) {
      const antes = this.saludo;
      this.saludo = min(this.saludo + h, SALUDO);
      if (antes < 1.244 && this.saludo >= 1.244) this.sonidos.push('manos');
      if (this.saludo === SALUDO) this.sonidos.push('silbato');
      return;
    }
    if (this.completa) {
      if (this.salida < 0.964 && this.salida + h >= 0.964) this.sonidos.push('manos');
      this.salida = min(this.salida + h, 1.79);
      return;
    }
    const p = this.pareja,
      v = this.velocidad;
    if (this.ayuda) {
      this.ayuda += h;
      // Pivotar como mucho un cuarto de vuelta para verse de perfil al
      // tender la mano. Volver con pasos cortos, ya con las dos en pie.
      const a = 2 * this.orientacion;
      this.angulo = this.orientacion - 0.5 * atan2(sin(a), cos(a)) * curva(this.ayuda / 0.47);
      const k = 1 - curva((this.ayuda - 1.72) / (TROPIEZO - 1.72));
      v.x = (this.caida.x * k - p.x) / h;
      v.z = (this.caida.z * k - p.z) / h;
      p.x = this.caida.x * k;
      p.z = this.caida.z * k;
      this.darPasos(h);
      if (this.ayuda >= TROPIEZO) this.levantar();
      else if (this.ayuda >= 1.173 && this.ayuda - h < 1.173) this.sonidos.push('manos');
      return;
    }
    this.despiste = max(0, this.despiste - h);
    this.recobro = max(0, this.recobro - h);
    if (this.recobro) return;
    if (this.apoyo) {
      this.apoyo += h;
      const u = curva(this.firme);
      p.x = this.fijada.x + (this.huella.x - this.fijada.x) * u;
      p.z = this.fijada.z + (this.huella.z - this.fijada.z) * u;
      if (this.apoyo >= TIEMPO) this.anotar();
      return;
    }
    this.curso += h;
    this.marcar();
    this.freno = max(0, this.freno - h);
    let { x, z } = this.eje;
    const d = this.objetivo;
    if (d) {
      const a = d.x - p.x,
        b = d.z - p.z,
        dist = hypot(a, b);
      const k = 1 / max(0.416, dist);
      x = a * k;
      z = b * k;
      if (dist < 0.055) {
        x = z = 0;
        this.objetivo = undefined;
      }
    }
    const a = hypot(x, z);
    const pulso = this.serie * (!this.guiada && !this.reducir ? 0.152 : 0) * sin(2.458 * this.curso + this.paso);
    // El tirón lateral es perpendicular a la marcha. Se extingue al plantar
    // el pie. La arena ofrece más resistencia al frenar que al arrancar.
    const avance = this.freno ? 0 : 2.592;
    const cambio = 1 - exp(-h * (this.freno ? 28 : a ? 6.81 : 10.941));
    v.x += ((x - z * pulso) * avance - v.x) * cambio;
    v.z += ((z + x * pulso) * avance - v.z) * cambio;
    p.x += v.x * h;
    p.z += v.z * h;
    const r = this.fuerza;
    const metros = this.darPasos(h);
    this.angulo += metros * (this.paso % 2 ? -0.673 : 0.674) * (1 + 0.29 * this.serie);
    if (hypot(p.x, p.z) > BORDE) {
      this.tropezar();
      return;
    }
    // La última huella cruza el centro. Volver de una caída no cuenta como apoyo.
    if (this.intencion && this.cerca && r < 0.86 && (!a || this.freno || !!d)) this.plantar();
  }
}
