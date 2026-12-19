import { BORDE_X, BORDE_Z, RADIO, POZAS, recuperarHuella, type Sitio, type Huella } from './Grietas';

const { hypot, min, max, sin, atan2, cos, abs } = Math;
export type Mancha = Sitio & { r: number };
const limitar = (a: number, l: number) => max(-l, min(l, a));
const dist = (a: Sitio, b: Sitio) => hypot(a.x - b.x, a.z - b.z);
const PASO = 0.223;
const COLUMNAS = Math.floor(BORDE_X / PASO),
  FILAS = Math.floor(BORDE_Z / PASO);
export const ALCANCE = 0.431;
export const EXPOSICION = 0.684;

/** Despeje del segmento entero, para que un toque en la otra orilla
 * no atraviese una roca aunque el impulso recorra más de un paso. */
function libre(a: Sitio, b: Sitio, obstaculos: Mancha[]) {
  const x = b.x - a.x,
    z = b.z - a.z,
    d = x * x + z * z;
  for (const p of obstaculos) {
    const u = d ? min(1, max(0, ((p.x - a.x) * x + (p.z - a.z) * z) / d)) : 0;
    if ((a.x + u * x - p.x) ** 2 + (a.z + u * z - p.z) ** 2 < p.r * p.r - 1e-8) return false;
  }
  return true;
}

/** Por el fondo y en cualquier dirección. La cuadrícula solo interviene
 * al buscar un desvío tras tocar el destino. Se quitan los codos superfluos. */
function camino(a: Sitio, b: Sitio, obstaculos: Mancha[]) {
  if (libre(a, b, obstaculos)) return [b];
  const pendientes: Sitio[] = [a],
    previos = [-1],
    visitados = new Set<number>();
  let mejor = 0,
    cerca = dist(a, b);
  for (let i = 0; i < pendientes.length; i++) {
    const origen = pendientes[i],
      x = Math.round(origen.x / PASO),
      z = Math.round(origen.z / PASO);
    if (i && libre(origen, b, obstaculos)) {
      mejor = pendientes.length;
      pendientes.push(b);
      previos.push(i);
      break;
    }
    const radio = i ? 1 : 4;
    for (let u = x - radio; u <= x + radio; u++)
      for (let v = z - radio; v <= z + radio; v++) {
        if (abs(u) > COLUMNAS || abs(v) > FILAS) continue;
        const clave = (u + COLUMNAS) * (2 * FILAS + 1) + v + FILAS;
        if (visitados.has(clave)) continue;
        const p = { x: u * PASO, z: v * PASO };
        if (!libre(origen, p, obstaculos)) continue;
        visitados.add(clave);
        const d = dist(b, p);
        if (d < cerca) {
          cerca = d;
          mejor = pendientes.length;
        }
        pendientes.push(p);
        previos.push(i);
      }
  }
  const ruta: Sitio[] = [];
  for (let i = mejor; i > 0; i = previos[i]) {
    ruta.unshift(pendientes[i]);
  }
  const salida: Sitio[] = [];
  for (let desde = a; ruta.length;) {
    let j = ruta.length - 1;
    while (j > 0 && !libre(desde, ruta[j], obstaculos)) j--;
    salida.push((desde = ruta[j]));
    ruta.splice(0, j + 1);
  }
  return salida;
}

export class Sombras {
  readonly indice: number;
  readonly rocas: Mancha[];
  readonly luces: Mancha[];
  readonly comidas: number[];
  readonly pos: Sitio;
  private ruta: Sitio[] = [];
  private rumbo = { x: 0, z: 0 };
  private reloj = 0;
  private impulso = 0;
  private descanso = 0;
  private velocidad = 0;
  private guiado = false;
  private calmado: boolean;
  private detenida = false;
  private retirada = 0;
  private bocado = 0;
  private refugio = false;
  private exposicion = 0;
  private orientacion = 0;
  private paso = 0;
  private pista: Sitio[] = [];
  constructor(avance?: Huella, calma = false) {
    const h = recuperarHuella(avance);
    this.indice = h?.poza ?? 0;
    this.comidas = h?.comidas ?? [];
    this.calmado = calma;
    this.rocas = this.mapa.rocas.map(([x, z, r]) => ({ x, z, r: r + RADIO }));
    this.luces = this.mapa.claros.map(([x, z, r]) => ({ x, z, r }));
    this.pos = { ...this.ancla };
    this.orientacion = this.indice === 1 ? -2.057 : 2.578;
    this.iluminar();
  }
  get mapa() {
    return POZAS[this.indice];
  }
  get ancla() {
    const i = this.comidas.at(-1);
    return i === undefined ? this.mapa.inicio : this.mapa.comida[i];
  }
  get meta() {
    return this.comidas.length === this.mapa.comida.length;
  }
  get llegado() {
    return this.refugio;
  }
  get fin() {
    return this.llegado && this.indice === POZAS.length - 1;
  }
  get giro() {
    return this.orientacion;
  }
  get movimiento() {
    return min(1, this.velocidad / 2.288);
  }
  get zancada() {
    return this.paso;
  }
  get calmada() {
    return this.calmado;
  }
  get ayuda() {
    return this.guiado;
  }
  get pausada() {
    return this.detenida;
  }
  get aviso() {
    return this.exposicion / EXPOSICION;
  }
  get retrocede() {
    return this.retirada > 0;
  }
  get comiendo() {
    return this.bocado > 0;
  }
  get impulsoListo() {
    return this.descanso <= 0;
  }
  get rapido() {
    return this.impulso > 0;
  }
  /** Con luces quietas y sin efectos pendientes basta conservar el último fotograma. */
  get enReposo() {
    return (
      this.calmada &&
      !this.ruta.length &&
      !this.rumbo.x &&
      !this.rumbo.z &&
      !this.comiendo &&
      !this.aviso &&
      !this.retrocede &&
      this.impulsoListo
    );
  }
  get guiando() {
    return this.guiado && this.ruta.length > 0;
  }
  get trazado(): readonly Sitio[] {
    return this.guiado && !this.ruta.length ? this.pista : this.ruta;
  }
  get destino() {
    return this.trazado.at(-1);
  }
  get tiempo() {
    return this.reloj;
  }
  get guardado(): Huella {
    if (this.llegado && !this.fin) return { poza: this.indice + 1, comidas: [] };
    return { poza: this.indice, comidas: [...this.comidas] };
  }
  private iluminar() {
    this.mapa.claros.forEach(([x, z, , dx, dz, ritmo], i) => {
      const f = this.calmada ? 0 : sin(this.reloj * ritmo);
      this.luces[i].x = x + dx * f;
      this.luces[i].z = z + dz * f;
    });
  }
  private get obstaculos() {
    return this.calmada ? [...this.rocas, ...this.luces] : this.rocas;
  }
  private sugerir() {
    this.pista = [];
    if (!this.ayuda || this.llegado) return;
    const meta = this.meta
      ? this.mapa.salida
      : this.mapa.comida
          .filter((_, i) => !this.comidas.includes(i))
          .sort((a, b) => dist(a, this.pos) - dist(b, this.pos))[0];
    this.pista = camino(this.pos, meta, this.obstaculos);
  }
  soltar() {
    this.ruta = [];
    this.rumbo = { x: 0, z: 0 };
    this.impulso = this.velocidad = 0;
    this.sugerir();
  }
  pausa() {
    if (this.llegado) return;
    this.detenida = !this.detenida;
    this.soltar();
  }
  volver() {
    if (this.llegado) return;
    Object.assign(this.pos, this.ancla);
    this.exposicion = this.descanso = this.retirada = this.bocado = 0;
    this.soltar();
  }
  calma(valor: boolean) {
    if (this.llegado) return;
    this.calmado = valor;
    this.guiado = false;
    this.exposicion = 0;
    this.iluminar();
    if (valor && !libre(this.pos, this.pos, this.luces)) Object.assign(this.pos, this.ancla);
    this.soltar();
  }
  sugerencia() {
    if (this.pausada || this.llegado) return;
    if (!this.calmada) this.calma(true);
    this.guiado = !this.guiado;
    this.soltar();
  }
  andar(x: number, z: number) {
    if (this.pausada || this.llegado) return;
    const r = hypot(x, z);
    if (r > 0) {
      this.ruta = [];
      this.guiado = false;
      this.pista = [];
    }
    this.rumbo = r ? { x: x / r, z: z / r } : { x: 0, z: 0 };
  }
  tocar(x: number, z: number) {
    if (this.pausada || this.llegado || !Number.isFinite(x + z)) return;
    const punto = { x: limitar(x, BORDE_X), z: limitar(z, BORDE_Z) };
    const metas = this.meta ? [this.mapa.salida] : this.mapa.comida.filter((_, i) => !this.comidas.includes(i));
    const cerca = metas.find(p => dist(p, punto) < 0.701);
    this.guiado = false;
    this.soltar();
    this.ruta = camino(this.pos, cerca ?? punto, this.obstaculos);
  }
  accion() {
    if (this.pausada || this.llegado) return;
    if (this.ayuda) {
      if (!this.ruta.length) this.ruta = [...this.pista];
      return;
    }
    if (!this.impulsoListo) return;
    this.impulso = 0.241;
    this.descanso = 1.317;
  }

  /** Al rozar una piedra, continuar por la tangente en vez de clavar
   * las patas. Las rutas sugeridas solo contienen segmentos despejados. */
  private pasoCorto(dt: number) {
    this.reloj += dt;
    if (!this.calmada) this.iluminar();
    this.impulso = max(0, this.impulso - dt);
    this.descanso = max(0, this.descanso - dt);
    this.bocado = max(0, this.bocado - dt);
    this.retirada = max(0, this.retirada - dt);
    const p = this.pos;
    const objetivo = this.ruta[0];
    let { x, z } = this.rumbo;
    const d = objetivo ? dist(p, objetivo) : Infinity;
    if (objetivo) {
      if (d < 0.003) {
        this.ruta.shift();
        return;
      }
      x = (objetivo.x - p.x) / d;
      z = (objetivo.z - p.z) / d;
    } else if (!x && !z && this.rapido) {
      x = sin(this.giro);
      z = cos(this.giro);
    }
    const s = this.rapido ? 6.74 : this.calmada ? 2.135 : 2.673;
    const paso = min(d, dt * s);
    const tx = limitar(p.x + paso * x, BORDE_X),
      tz = limitar(p.z + paso * z, BORDE_Z);
    let a = tx,
      b = tz;
    for (let i = 0; i < 3; i++) {
      let choque = false;
      for (const r of this.rocas) {
        const l = hypot(a - r.x, b - r.z);
        if (l >= r.r || !l) continue;
        a = limitar(r.x + ((a - r.x) * r.r) / l, BORDE_X);
        b = limitar(r.z + ((b - r.z) * r.r) / l, BORDE_Z);
        choque = true;
      }
      if (!choque) break;
    }
    // Una roca pegada a la pared puede empujar fuera del rectángulo.
    // Descartar el paso si, tras limitar los dos ejes, aún queda solape.
    if (
      this.rocas.some(r => (a - r.x) ** 2 + (b - r.z) ** 2 < r.r * r.r - 1e-9) ||
      (this.calmada && !libre(p, { x: a, z: b }, this.luces))
    ) {
      const horizontal = { x: a, z: p.z },
        vertical = { x: p.x, z: b };
      if (libre(p, horizontal, this.obstaculos)) b = p.z;
      else if (libre(p, vertical, this.obstaculos)) a = p.x;
      else {
        a = p.x;
        b = p.z;
      }
    }
    const mov = hypot(a - p.x, b - p.z);
    this.velocidad = mov / dt;
    if (mov > 0.0001) {
      const giro = atan2(a - p.x, b - p.z) - this.orientacion;
      this.orientacion += atan2(sin(giro), cos(giro)) * (1 - Math.exp(-18 * dt));
      this.paso += mov;
      p.x = a;
      p.z = b;
    }
    if (objetivo && (dist(p, objetivo) < 0.003 || mov < 0.00001)) {
      this.ruta.shift();
      if (!this.ruta.length) this.sugerir();
    }
    const iluminado = !this.calmada && this.luces.some(l => dist(p, l) < l.r);
    this.exposicion = max(0, this.exposicion + (iluminado ? dt : -2.681 * dt));
    if (this.exposicion >= EXPOSICION) {
      this.volver();
      this.retirada = 1.112;
      return;
    }
    if (iluminado) return;
    if (this.meta) {
      if (dist(p, this.mapa.salida) < 0.49) {
        this.refugio = true;
        this.soltar();
        this.exposicion = 0;
      }
      return;
    }
    for (const [i, punto] of this.mapa.comida.entries()) {
      if (this.comidas.includes(i) || dist(p, punto) > ALCANCE) continue;
      this.comidas.push(i);
      this.bocado = 0.926;
      this.exposicion = 0;
      if (this.ayuda) this.soltar();
      break;
    }
  }
  actualizar(segundos: number) {
    if (this.pausada || this.llegado) return;
    // Subpasos cortos también al caer la frecuencia del móvil.
    const n = Math.ceil(min(0.267, segundos) * 120);
    if (n < 1) return;
    const dt = min(0.267, segundos) / n;
    for (let i = 0; i < n && !this.llegado; i++) this.pasoCorto(dt);
  }
}
