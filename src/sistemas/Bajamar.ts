/** La vuelta por el bajío de La Caleta. Cada callao abre un paso
 * al caer en una grieta. El agua avanza en diagonal desde mar abierto. */
export const CUADERNO_ORILLA = 'cuaderno-de-bajamar';
export const SALIDA = 22;
export const PASO_LAJA = 1.53;
export const CALLAOS = [
  { roca: 20, puente: 15, animal: 'juyon' },
  { roca: 2, puente: 3, animal: 'burgado' },
  { roca: 19, puente: 18, animal: 'ermitanio' },
] as const;
export type Hallazgo = typeof CALLAOS[number]['animal'];
export type Rumbo = 'izq' | 'der' | 'arriba' | 'abajo';
type Estado = 'libre' | 'salto' | 'retirada' | 'pico' | 'vuelco' | 'hallazgo' | 'fin';
type Aviso = 'camino' | 'ola' | 'seco' | 'hueco' | 'pronto' | 'tarde';
export const VENTANA = [0.57, 0.896] as const;
export const PERIODO = 7.84;
const PASO_MAXIMO = 0.06;
const SALTO = 0.367;
const ANTICIPO = 0.126;
const AL_PISAR = SALTO + PASO_MAXIMO;

// Una roca por posición. Solo aparecen las de la fila de paso cuando
// se vuelca su callao. El ramal interior se descubre antes que el exterior.
const relieve = [
  'A~AP~',
  '~AA.A',
  'A~..~',
  'P..PA',
  'AAAA.',
].join('');
export const LAJAS = Array.from(relieve, (_, i) => i).filter(i => relieve[i] !== '.');
export const baja = (i: number) => relieve[i] === '~';
export const altoLaja = (i: number) => baja(i) ? -0.035 : relieve[i] === 'P' ? 0.328 : 0.46;
export const xLaja = (i: number) => (i % 5 - 2) * PASO_LAJA;
export const zLaja = (i: number) => (Math.floor(i / 5) - 2) * PASO_LAJA;
export const orientacion = (a: number, b: number) => Math.atan2(xLaja(b) - xLaja(a), zLaja(b) - zLaja(a));
export const contarCallaos = (n: unknown) =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= CALLAOS.length ? n : 0;

export function alturaOla(t: number, x: number, z: number) {
  const cresta = 0.5 - 0.5 * Math.cos((2 * Math.PI / PERIODO) * (t - x * 0.431 + z * 0.282));
  return -0.454 + 0.688 * cresta ** 3;
}

export function rocaAbierta(i: number, n: number) {
  if (!LAJAS.includes(i)) return false;
  const k = CALLAOS.findIndex(c => c.puente === i);
  return k < n;
}

const bajas = LAJAS.filter(baja);
const giros = { izq: -1, der: 1, arriba: -5, abajo: 5 };
function contigua(a: number, b: number) {
  return Math.abs(a % 5 - b % 5) + Math.abs(Math.floor(a / 5) - Math.floor(b / 5)) === 1;
}

/** Avance ortogonal. En igualdad de condiciones se prefiere la roca seca. */
export class Bajamar {
  estado: Estado;
  aviso: Aviso = 'camino';
  tiempo = 0;
  fase = 0;
  apoyo: number;
  destino: number;
  seco: number;
  rumbo: number;
  cuenta: number;
  tranquila: boolean;
  ruta: number[] = [];
  private marca = -1;
  private flecha?: number;

  constructor(guardado = 0, completa = false, sinPrisa = false) {
    this.cuenta = completa ? CALLAOS.length : contarCallaos(guardado);
    this.apoyo = this.destino = this.seco = completa || !this.cuenta ? SALIDA : CALLAOS[this.cuenta - 1].roca;
    this.estado = completa ? 'fin' : 'libre';
    this.tranquila = sinPrisa;
    this.rumbo = this.apoyo === SALIDA ? -Math.PI * 0.5 : orientacion(this.apoyo, CALLAOS[this.cuenta - 1].puente);
  }

  get meta() { return CALLAOS[this.cuenta]?.roca ?? SALIDA; }
  get levantar() { return this.apoyo === this.meta && this.cuenta < CALLAOS.length; }
  get presion() { return (1 - Math.cos(this.fase * Math.PI)) / 2; }
  get aTiempo() { return this.presion >= VENTANA[0] && this.presion <= VENTANA[1]; }
  get volando() { return this.estado === 'salto' || this.estado === 'retirada'; }

  ola(i: number, despues = 0) {
    return this.tranquila ? -0.454 : alturaOla(this.tiempo + despues, xLaja(i), zLaja(i));
  }
  cubierta(i: number, despues = 0) {
    return baja(i) && this.ola(i, despues) >= altoLaja(i) - 0.018;
  }

  private camino(hasta: number, evitarAgua: boolean) {
    const cola = [this.apoyo], previo = new Map([[this.apoyo, this.apoyo]]);
    for (const i of cola) {
      if (i === hasta) break;
      for (const giro of Object.values(giros)) {
        const j = i + giro;
        if (!contigua(i, j) || previo.has(j) || !rocaAbierta(j, this.cuenta)) continue;
        if (evitarAgua && (this.cubierta(j) || this.cubierta(j, AL_PISAR))) continue;
        previo.set(j, i);
        cola.push(j);
      }
    }
    const pasos: number[] = [];
    if (!previo.has(hasta)) return pasos;
    for (let j = hasta; j !== this.apoyo; j = previo.get(j)!) pasos.unshift(j);
    return pasos;
  }

  pasos(hasta: number) {
    const sinOla = this.camino(hasta, true);
    return sinOla.length ? sinOla : this.camino(hasta, false);
  }

  /** La tecla de acción sigue la misma flecha que se dibuja. Solo hay
   * que buscar otra ruta si cambia el apoyo, la meta o la resaca. */
  get siguientePaso() {
    if (this.ruta.length) return this.ruta[0];
    if (this.levantar || this.estado !== 'libre') return undefined;
    let marca = this.cuenta * relieve.length + this.apoyo;
    for (const i of bajas) marca = marca * 2 + Number(this.cubierta(i) || this.cubierta(i, AL_PISAR));
    if (marca !== this.marca) {
      this.marca = marca;
      this.flecha = this.pasos(this.meta)[0];
    }
    return this.flecha;
  }

  ir(hasta: number) {
    if (this.estado !== 'libre') return;
    if (hasta === this.apoyo && this.levantar) return this.accion();
    this.ruta = this.pasos(hasta);
    this.aviso = this.ruta.length || hasta === this.apoyo ? 'camino' : 'hueco';
    this.siguiente();
  }

  saltar(giro: Rumbo) {
    if (this.estado !== 'libre') return;
    const hasta = this.apoyo + giros[giro];
    this.ruta = [];
    if (!contigua(this.apoyo, hasta) || !rocaAbierta(hasta, this.cuenta)) {
      this.aviso = 'hueco';
      return;
    }
    this.ruta.push(hasta);
    this.siguiente();
  }

  private salir(hasta: number, retirada = false) {
    this.destino = hasta;
    this.rumbo = orientacion(this.apoyo, hasta);
    this.fase = 0;
    this.estado = retirada ? 'retirada' : 'salto';
  }

  private siguiente() {
    const j = this.ruta[0];
    if (j === undefined) return;
    // Si hay más ruta, la laja debe seguir seca al comprobar la
    // siguiente salida. Un salto suelto deja al jugador elegir cuándo salir.
    const hasta = AL_PISAR + (this.ruta.length > 1 ? PASO_MAXIMO + ANTICIPO : 0);
    if (this.cubierta(j) || this.cubierta(j, hasta)) {
      this.aviso = 'ola';
      return;
    }
    this.ruta.shift();
    this.aviso = 'camino';
    this.salir(j);
  }

  /** Un toque inicia la palanca. El segundo se da en la franja marcada.
   * Sin prisa, el pico espera en el centro de esa franja. */
  accion() {
    if (this.estado === 'hallazgo') {
      this.estado = 'libre';
      this.aviso = 'camino';
      this.fase = 0;
      return;
    }
    if (this.estado === 'pico') {
      if (this.aTiempo) this.estado = 'vuelco';
      else {
        this.aviso = this.presion < VENTANA[0] ? 'pronto' : 'tarde';
        this.estado = 'libre';
      }
      this.fase = 0;
      return;
    }
    if (this.estado !== 'libre' || this.ruta.length) return;
    if (!this.levantar) {
      const paso = this.siguientePaso;
      if (paso !== undefined) this.ruta.push(paso);
      this.siguiente();
      return;
    }
    this.fase = 0;
    this.rumbo = orientacion(this.apoyo, CALLAOS[this.cuenta].puente);
    this.aviso = 'camino';
    this.estado = 'pico';
  }

  cambiarRitmo() {
    this.tranquila = !this.tranquila;
    // Al volver al ritmo natural se parte de la resaca en el apoyo actual.
    if (!this.tranquila) this.tiempo = 0.431 * xLaja(this.apoyo) - 0.282 * zLaja(this.apoyo);
    if (this.estado === 'pico') this.fase = this.tranquila ? 0.657 : 0;
  }

  avanzar(dt: number) {
    if (this.estado === 'fin' || this.estado === 'hallazgo') return;
    const paso = Math.min(PASO_MAXIMO, Math.max(0, dt));
    this.tiempo += paso;
    if (this.volando) {
      this.fase = Math.min(1, this.fase + paso / (this.estado === 'retirada' ? 0.518 : SALTO));
      if (this.fase < 1) return;
      this.apoyo = this.destino;
      if (!baja(this.apoyo)) this.seco = this.apoyo;
      if (this.levantar) this.rumbo = orientacion(this.apoyo, CALLAOS[this.cuenta].puente);
      this.fase = 0;
      this.estado = this.apoyo === SALIDA && this.cuenta === CALLAOS.length ? 'fin' : 'libre';
      return;
    }
    if (this.estado === 'vuelco') {
      this.fase = Math.min(1, this.fase + paso / 0.989);
      if (this.fase >= 1) {
        this.cuenta++;
        this.estado = 'hallazgo';
        this.fase = 0;
      }
    } else if (this.estado === 'pico') {
      const nueva = this.fase + paso * 0.777;
      this.fase = this.tranquila ? Math.min(nueva, 0.657) : nueva % 2;
    } else if (this.cubierta(this.apoyo, ANTICIPO)) {
      this.ruta = [];
      this.aviso = 'seco';
      this.salir(this.seco, true);
    } else this.siguiente();
  }
}
