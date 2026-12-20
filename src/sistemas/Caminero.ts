import { marcaPicoteos, PICOTEOS, POR_PRADO } from './Picoteos';

export type Punto = { x: number; z: number };
export type Sonido = 'patas' | 'salto' | 'vuelo' | 'canto' | 'grillo' | 'picoteo' | 'huida' | 'listo' | 'premio' | 'freno';
type Piedra = { x: number; z: number; r: number };
type Salto = { desde: Punto; hasta: Punto; duracion: number; tiempo: number; acierto: boolean; angulo: number };
const { atan2, cos, sin, PI, min, max, hypot, floor } = Math;
const limite = (v: number, r: number) => max(-r, min(r, v));
const mezclar = (a: number, b: number, f: number) => a + (b - a) * f;
const distancia = (p: Punto, q: Punto) => hypot(p.x - q.x, p.z - q.z);
const suave = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const ANCHO = 4.34,
  FONDO = 3.176,
  ALCANCE = 1.521;
const RADIO = 0.203;

export const PIEDRAS: Piedra[][] = [
  [
    { x: -2.617, z: -0.831, r: 0.451 },
    { x: 1.877, z: 1.221, r: 0.46 },
    { x: -0.721, z: 2.639, r: 0.36 },
    { x: 3.435, z: -2.011, r: 0.359 },
  ],
  [
    { x: 1.811, z: -0.791, r: 0.547 },
    { x: 1.958, z: 0.019, r: 0.461 },
    { x: -1.705, z: 1.324, r: 0.495 },
    { x: -1.692, z: 2.131, r: 0.486 },
    { x: -2.674, z: -0.748, r: 0.447 },
  ],
  [
    { x: -1.823, z: -0.656, r: 0.471 },
    { x: -1.733, z: 0.114, r: 0.432 },
    { x: -1.661, z: 0.865, r: 0.423 },
    { x: 1.621, z: 0.541, r: 0.521 },
    { x: 1.72, z: -0.372, r: 0.488 },
    { x: 1.882, z: -1.175, r: 0.481 },
  ],
];
const LLEGADA = [
  { x: 0.156, z: 1.975 },
  { x: -0.532, z: 2.266 },
  { x: 0.651, z: 2.348 },
];
export const RASTROS = [
  [
    { x: -3.198, z: 1.278 },
    { x: 0.177, z: -2.09 },
    { x: 3.441, z: 1.796 },
  ],
  [
    { x: 3.276, z: -1.899 },
    { x: -3.102, z: 1.494 },
    { x: -0.616, z: -2.296 },
  ],
  [
    { x: -3.281, z: -1.643 },
    { x: 3.109, z: 1.918 },
    { x: -0.234, z: 1.749 },
  ],
];
const BRINCOS = [
  [
    { x: -3.37, z: 1.865 },
    { x: -0.565, z: 2.02 },
    { x: -3.281, z: -1.643 },
  ],
  [
    { x: 3.327, z: -1.981 },
    { x: 0.469, z: -2.238 },
    { x: 3.109, z: 1.918 },
  ],
  [
    { x: -3.226, z: -1.866 },
    { x: 0.018, z: -2.169 },
    { x: 3.451, z: 1.51 },
    { x: -0.234, z: 1.749 },
  ],
];

function encajar(p: Punto, piedras: Piedra[]) {
  p.x = limite(p.x, ANCHO);
  p.z = limite(p.z, FONDO);
  // Separar de los cantos contiguos sin invertir la marcha en la unión.
  for (let intento = 0; intento < 5; intento++) {
    let libre = true;
    for (const a of piedras) {
      const d = distancia(p, a),
        r = a.r + RADIO;
      if (d < r - 0.00001) {
        const giro = atan2(p.z - a.z, p.x - a.x);
        p.x = a.x + cos(giro) * r;
        p.z = a.z + sin(giro) * r;
        libre = false;
      }
    }
    if (libre) break;
  }
  return p;
}

export class Caminero {
  readonly sonidos: Sonido[] = [];
  readonly prado: number;
  readonly piedras: Piedra[];
  readonly ave: Punto;
  readonly presa = { x: 0, z: 0 };
  readonly caida = { x: 0, z: 0 };
  readonly impulso = { x: 0, z: 0 };
  hechos: number;
  escala: number;
  t = 0;
  paso = 0;
  rumbo = -0.18;
  rapidez = 0;
  altura = 0;
  picar = 0;
  alas = 0;
  alerta = 0;
  tiempoPresa = 0;
  elevacion = 0;
  orientacion = 0;
  aviso = 0;
  guia: boolean;
  asistido = false;
  pausa = false;
  completo = false;
  escenaFinal = 0;
  celebrar = 0;
  tropiezo = 0;
  salto?: Salto;
  meta?: Punto;
  private ultimoPaso = 0;
  private recordarRoca = 0;
  private perseguir = false;
  private destino?: Punto;
  private teclas: Punto = { x: 0, z: 0 };
  reducido: boolean;
  constructor(marca?: number, reducido = false, guia = false) {
    this.reducido = reducido;
    this.hechos = marcaPicoteos(marca) ?? 0;
    this.prado = floor(this.hechos / POR_PRADO);
    this.piedras = PIEDRAS[this.prado];
    this.escala = this.hechos % POR_PRADO;
    this.ave = { ...(this.escala ? RASTROS[this.prado][this.escala - 1] : LLEGADA[this.prado]) };
    this.guia = guia;
    this.insecto(0);
    this.rumbo = atan2(this.ave.z - this.presa.z, this.presa.x - this.ave.x);
  }
  get fin() {
    return this.hechos === PICOTEOS;
  }
  get activa() {
    return !this.pausa && !this.completo;
  }
  get libre() {
    return this.activa && !this.salto && this.celebrar <= 0;
  }
  get quieto() {
    return this.reducido || this.guia;
  }
  get distancia() {
    return distancia(this.ave, this.presa);
  }
  get cerca() {
    return this.distancia <= ALCANCE;
  }
  get asoma() {
    return this.alerta < 0.118 && this.elevacion < 0.071;
  }
  get aTiro() {
    return this.cerca && this.asoma;
  }
  get oculto() {
    return this.prado === 1 && this.alerta >= 0.118;
  }
  get inquieto() {
    return this.prado === 2 && (this.elevacion > 0.071 || this.aviso > 0.049);
  }
  get marca() {
    return marcaPicoteos(this.hechos);
  }

  soltar() {
    this.meta = this.destino = undefined;
    this.teclas.x = this.teclas.z = 0;
    this.perseguir = false;
  }
  caminar(x: number, z: number) {
    if (!this.activa || this.guia) return;
    this.soltar();
    if (Number.isFinite(x + z)) {
      this.teclas.x = limite(x, 1);
      this.teclas.z = limite(z, 1);
    }
  }
  tocar(x: number, z: number, seguir = false) {
    if (!this.libre || this.guia || !Number.isFinite(x + z)) return;
    this.soltar();
    this.perseguir = seguir;
    this.destino = encajar({ x, z }, this.piedras);
    this.meta = { ...this.destino };
  }
  pausar() {
    if (this.completo) return;
    this.soltar();
    this.pausa = !this.pausa;
    this.asistido = false;
    this.sonidos.length = 0;
    this.impulso.x = this.impulso.z = this.rapidez = 0;
  }
  cambiarGuia() {
    if (!this.libre) return;
    this.guia = !this.guia;
    this.detener();
  }
  movimientoReducido(b: boolean) {
    this.reducido = b;
    this.detener();
  }
  private detener() {
    this.soltar();
    this.asistido = false;
    this.impulso.x = this.impulso.z = this.rapidez = 0;
    if (this.libre) this.insecto(0);
  }
  /** El ruido de las pisadas esconde al grillo. El saltamontes tensa
   * las patas y enseña dónde caerá antes de tomar impulso. */
  private insecto(dt: number) {
    const base = RASTROS[this.prado][this.escala];
    const t = (this.tiempoPresa += dt);
    const presa = this.presa;
    this.aviso = this.elevacion = 0;
    if (this.quieto) {
      this.alerta = 0;
      this.orientacion = -0.302;
      Object.assign(presa, base);
    } else if (!this.prado) {
      const a = t * 1.319 + this.escala * 0.713;
      presa.x = base.x + 0.571 * cos(a);
      presa.z = base.z + 0.424 * sin(a);
      this.orientacion = atan2(-0.424 * cos(a), -0.571 * sin(a));
    } else if (this.prado === 1) {
      Object.assign(presa, base);
      this.orientacion = 0.401 * sin(t * 3) - 0.293;
      const antes = this.alerta;
      const ruido = this.rapidez > 0.184 && this.distancia < 2.217;
      this.alerta = ruido ? min(1, this.alerta + dt * 9.648) : max(0, this.alerta - dt * 1.59);
      if (antes < 0.118 && this.oculto) this.sonidos.push('huida');
      if (antes >= 0.118 && !this.oculto) this.sonidos.push('grillo');
    } else {
      const paradas = BRINCOS[this.escala],
        ciclo = 3.562 - this.escala * 0.294;
      const i = floor(t / ciclo),
        s = t - i * ciclo;
      const a = paradas[(i + paradas.length - 1) % paradas.length],
        b = paradas[i % paradas.length];
      const f = max(0, (s - ciclo + 0.75) / 0.75);
      if (f > 0 && s - dt < ciclo - 0.75) this.sonidos.push('vuelo');
      this.aviso = suave((s - ciclo + 1.414) / 0.47);
      this.elevacion = 4.83 * f * (1 - f);
      this.orientacion = atan2(a.z - b.z, b.x - a.x);
      presa.x = mezclar(a.x, b.x, f);
      presa.z = mezclar(a.z, b.z, f);
      Object.assign(this.caida, b);
    }
  }

  accion() {
    if (!this.libre || this.asistido) return;
    if (this.guia) {
      this.asistido = true;
      return;
    }
    if (this.oculto && this.distancia < 2.194) {
      this.soltar();
      this.impulso.x = this.impulso.z = this.rapidez = 0;
      this.sonidos.push('freno');
      return;
    }
    this.saltar(this.aTiro);
  }

  private saltar(acierto: boolean) {
    const desde = { ...this.ave },
      presa = { ...this.presa };
    let angulo = this.rumbo;
    const destino = this.destino;
    const dir = this.teclas;
    if (hypot(dir.x, dir.z) > 0.1) angulo = atan2(-dir.z, dir.x);
    else if (destino && distancia(desde, destino) > 0.211) angulo = atan2(desde.z - destino.z, destino.x - desde.x);
    let hasta: Punto;
    if (acierto) {
      if (this.distancia > 0.021) angulo = atan2(desde.z - presa.z, presa.x - desde.x);
      hasta = { x: presa.x - 0.404 * cos(angulo), z: presa.z + 0.404 * sin(angulo) };
    } else {
      if (this.asistido) angulo = atan2(desde.z - presa.z, presa.x - desde.x);
      const largo = this.asistido ? min(1.954, this.distancia - 0.492) : 1.966;
      hasta = { x: desde.x + largo * cos(angulo), z: desde.z - largo * sin(angulo) };
    }
    encajar(hasta, this.piedras);
    const duracion = this.reducido ? 0.218 : 0.263 + 0.084 * distancia(desde, hasta);
    this.salto = { desde, hasta, duracion, tiempo: 0, acierto, angulo };
    this.destino = this.meta = undefined;
    this.perseguir = false;
    this.impulso.x = this.impulso.z = this.rapidez = this.tropiezo = this.recordarRoca = 0;
    this.sonidos.push('salto');
  }

  private brincar(dt: number, s: Salto) {
    s.tiempo += dt;
    const f = min(1, s.tiempo / s.duracion);
    const u = f * 0.748 + 0.252 * suave(f);
    this.ave.x = mezclar(s.desde.x, s.hasta.x, u);
    this.ave.z = mezclar(s.desde.z, s.hasta.z, u);
    this.rumbo = s.angulo;
    // El salto sobre piedra conserva su despeje con movimiento reducido.
    // Para el picotazo corto basta con alzar las dos patas.
    this.altura = (s.acierto ? (this.reducido ? 0.884 : 1.844) : 3.379) * f * (1 - f);
    this.alas = this.reducido ? 0 : sin(PI * f) * (0.793 + 0.206 * sin(f * PI * 5));
    if (!s.acierto) {
      this.insecto(dt);
      if (f >= 1) {
        this.salto = undefined;
        this.sonidos.push('patas');
      }
      return;
    }
    this.elevacion = max(0, this.elevacion - dt * 1.4);
    this.picar = suave((s.tiempo - s.duracion + 0.062) / 0.203);
    if (this.picar < 1) return;
    this.hechos++;
    this.salto = undefined;
    this.asistido = false;
    this.celebrar = 0.742;
    this.sonidos.push('picoteo');
    this.soltar();
  }

  private caminarLibre(dt: number) {
    const v = this.impulso;
    let { x, z } = this.teclas;
    if (this.destino) {
      const punto = this.destino;
      if (this.perseguir) Object.assign(punto, this.presa);
      this.meta = punto;
      x = punto.x - this.ave.x;
      z = punto.z - this.ave.z;
      const d = hypot(x, z);
      if (d < (this.perseguir ? 0.943 : 0.071)) {
        this.soltar();
        x = z = 0;
        v.x = v.z = 0;
      } else if (d < 0.391) {
        x *= 2.553;
        z *= 2.553;
      } else {
        x /= d;
        z /= d;
      }
    }
    const l = max(1, hypot(x, z)),
      vel = (this.reducido ? 2.686 : 3.859) / l;
    const muelle = 1 - Math.exp(-dt * (x || z ? 17.871 : 31.2));
    v.x = mezclar(v.x, x * vel, muelle);
    v.z = mezclar(v.z, z * vel, muelle);
    const d = hypot(v.x, v.z),
      marchando = d > 0.025;
    const a = atan2(-v.z, v.x);
    const dif = a - this.rumbo;
    if (marchando) this.rumbo += atan2(sin(dif), cos(dif)) * (1 - Math.exp(-dt * 26.459));
    const antesX = this.ave.x,
      antesZ = this.ave.z;
    if (marchando) {
      this.ave.x += v.x * dt;
      this.ave.z += v.z * dt;
      encajar(this.ave, this.piedras);
    } else v.x = v.z = 0;
    const andado = hypot(this.ave.x - antesX, this.ave.z - antesZ);
    this.rapidez = andado / dt;
    const frenado =
      d > 1 && this.rapidez < d * 0.45 && this.piedras.some(p => distancia(p, this.ave) < p.r + RADIO + 0.017);
    if (frenado) {
      this.tropiezo = min(1, this.tropiezo + dt);
      if (this.tropiezo > 0.088) this.recordarRoca = 0.821;
    } else {
      this.recordarRoca = this.rapidez > 1 ? 0 : max(0, this.recordarRoca - dt);
      if (!this.recordarRoca) this.tropiezo = 0;
    }
    this.paso += andado;
    if (this.paso - this.ultimoPaso > 0.429) {
      this.ultimoPaso = this.paso;
      this.sonidos.push('patas');
    }
    if (!marchando && this.cerca) {
      const b = atan2(this.ave.z - this.presa.z, this.presa.x - this.ave.x) - this.rumbo;
      this.rumbo += atan2(sin(b), cos(b)) * (1 - Math.exp(-dt * 15.22));
    }
  }

  private avanzar(dt: number) {
    this.t += dt;
    if (this.completo) {
      if (this.escenaFinal < 0.47 && this.escenaFinal + dt >= 0.47) this.sonidos.push(this.fin ? 'premio' : 'canto');
      this.escenaFinal += dt;
      return;
    }
    if (this.celebrar > 0) {
      this.celebrar = max(0, this.celebrar - dt);
      this.picar = suave((this.celebrar - 0.446) / 0.232);
      if (!this.celebrar) {
        if (this.hechos % POR_PRADO === 0) {
          this.completo = true;
          this.soltar();
        } else {
          this.escala++;
          this.tiempoPresa = this.alerta = 0;
          this.insecto(0);
        }
      }
      return;
    }
    if (this.salto) return this.brincar(dt, this.salto);
    const listo = this.aTiro;
    this.caminarLibre(dt);
    this.insecto(dt);
    if (!listo && this.aTiro) this.sonidos.push('listo');
    if (this.asistido) this.saltar(this.aTiro);
  }
  actualizar(dt: number) {
    if (this.pausa || dt <= 0 || !Number.isFinite(dt)) return;
    // Acotar la zancada independientemente de los Hz de la pantalla.
    const delta = min(dt, 0.122),
      pasos = Math.ceil(delta * 120);
    for (let i = 0; i < pasos; i++) this.avanzar(delta / pasos);
  }
}
