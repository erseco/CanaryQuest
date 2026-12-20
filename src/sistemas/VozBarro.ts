export const TRIO = 'trio-de-barro';
const { PI, max, min, abs, sqrt } = Math;

/** Réplicas del juego. Radio interior y altura en decímetros, hasta el
 * arranque del cuello. El perfil visible y el volumen usan los mismos datos. */
export const PERFILES = [
  [
    [0.363, 0],
    [0.461, 0.081],
    [0.595, 0.296],
    [0.631, 0.504],
    [0.602, 0.731],
    [0.518, 0.877],
    [0.339, 1.039],
    [0.174, 1.119],
    [0.143, 1.188],
  ],
  [
    [0.329, 0],
    [0.435, 0.093],
    [0.516, 0.264],
    [0.553, 0.729],
    [0.481, 0.947],
    [0.286, 1.121],
    [0.163, 1.181],
    [0.142, 1.231],
  ],
  [
    [0.301, 0],
    [0.451, 0.145],
    [0.538, 0.427],
    [0.49, 0.738],
    [0.317, 0.871],
    [0.143, 0.986],
    [0.125, 1.101],
  ],
] as const;
export const CUELLO = [0.294, 0.213, 0.256];
export const TONOS = [220, 220 * 2 ** (4 / 12), 220 * 2 ** (7 / 12)];
export const COPLAS = [
  [0, 1, 2, 1],
  [2, 1, 2, 0, 1, 0],
] as const;
export const FIN_TRIO = 3 + COPLAS.length;
export const CAPACIDAD = 12;
export const MAX_ARENA = 0.721;
const inicio = [0.034, 0.671, 0.123];
const limitar = (a: number) => min(MAX_ARENA, max(0, a));
const radioBoca = (i: number) => PERFILES[i].at(-1)![0];

/** Suma de troncos de cono. Se trunca el último en el nivel exacto de
 * arena, para que el mismo puñado suba más en la parte estrecha. */
export function litros(i: number, y = Infinity) {
  const perfil = PERFILES[i];
  let total = 0;
  for (let k = 1; k < perfil.length; k++) {
    const [a, y0] = perfil[k - 1],
      [b, y1] = perfil[k];
    if (y <= y0) break;
    const h = min(y, y1) - y0;
    const r = a + ((b - a) * h) / (y1 - y0);
    total += (PI * h * (a * a + a * r + r * r)) / 3;
  }
  return total;
}
const volumen = PERFILES.map((_, i) => litros(i));
export function nivel(i: number, fraccion: number) {
  const meta = limitar(fraccion) * volumen[i];
  let a = 0,
    b: number = PERFILES[i].at(-1)![1];
  for (let k = 0; k < 19; k++) {
    const m = (a + b) * 0.5;
    if (litros(i, m) < meta) a = m;
    else b = m;
  }
  return (a + b) * 0.5;
}
/** Resonancia de Helmholtz aproximada. La arena ocupa parte de la
 * cavidad. Se desprecia el aire que queda entre los granos. */
export function tono(i: number, fraccion: number) {
  const r = radioBoca(i);
  const aire = volumen[i] * (1 - limitar(fraccion));
  return (3430 / (2 * PI)) * sqrt((PI * r * r) / (aire * (CUELLO[i] + 1.6 * r)));
}
const metas = TONOS.map((hz, i) => 1 - (tono(i, 0) / hz) ** 2);
export function recuperarAfinacion(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < FIN_TRIO ? n : 0;
}
const valida = (n: unknown): n is number => n === 0 || n === 1 || n === 2;
export function recuperarCopla(c: unknown) {
  return Array.isArray(c) && c.every(valida) ? c.slice(-CAPACIDAD) : [];
}

export type Soplo = { tipo: 'vasija' | 'modelo' | 'arena' | 'acierto' | 'cierre'; hz: number };
export class VozBarro {
  fase: number;
  arena: number;
  pausa = false;
  guiada = false;
  copla: number[];
  // Al tocar con las doce posiciones ocupadas, deshacer también debe
  // recuperar la nota desplazada. Conservamos una vuelta en esta sesión.
  private desplazadas: number[] = [];
  sonidos: Soplo[] = [];
  acertadas = 0;
  tiempo = 0;
  aviso = 0;
  pulso = 0;
  indice = 0;
  cayendo = 0;
  subir = true;
  private turno: readonly number[] = [];
  private indiceTurno = 0;
  private espera = 0;
  private desdeRuido = 0;
  private desdeTono = 0;
  constructor(paso: unknown, conTrio: boolean, copla: unknown) {
    this.fase = conTrio ? FIN_TRIO : recuperarAfinacion(paso);
    this.copla = conTrio ? recuperarCopla(copla) : [];
    this.arena = inicio[this.fase] ?? 0;
    this.preparar();
  }
  get afinando() {
    return this.fase < 3;
  }
  get fin() {
    return this.fase === FIN_TRIO;
  }
  get meta() {
    return metas[this.fase] ?? 0;
  }
  get nota() {
    return this.afinando ? tono(this.fase, this.arena) : TONOS[this.indice];
  }
  get coincide() {
    return this.afinando && abs(this.arena - this.meta) < 1e-6;
  }
  get cantando() {
    return this.turno.length > 0;
  }
  get tocadas() {
    return this.indiceTurno;
  }
  get serie(): readonly number[] {
    return this.fin ? this.copla : (COPLAS[this.fase - 3] ?? []);
  }
  get sugerencia() {
    return this.serie[this.acertadas];
  }
  private preparar() {
    this.arena = inicio[this.fase] ?? 0;
    this.acertadas = this.aviso = this.cayendo = this.pulso = 0;
    this.desdeRuido = this.desdeTono = 0;
    this.indice = this.afinando ? this.fase : 0;
    this.parar();
    if (!this.fin && !this.afinando && !this.guiada) this.escuchar();
  }
  private sonar(i: number, modelo: boolean) {
    this.indice = i;
    this.pulso = 1;
    this.sonidos.push({ tipo: modelo ? 'modelo' : 'vasija', hz: TONOS[i] });
  }
  parar() {
    this.turno = [];
    this.indiceTurno = this.espera = 0;
  }
  escuchar() {
    if (this.pausa) return;
    if (this.cantando) {
      this.parar();
      this.pulso = 0;
      return;
    }
    this.aviso = 0;
    if (this.afinando) {
      this.sonidos.push({ tipo: 'modelo', hz: TONOS[this.fase] });
      this.pulso = 1;
      return;
    }
    this.turno = this.serie.slice();
    this.indiceTurno = 0;
    this.espera = 0.121;
  }
  ajustar(n: number) {
    if (!this.afinando || this.pausa || !Number.isFinite(n)) return;
    const f = abs(n - this.meta) <= 0.012 ? this.meta : limitar(n);
    if (f === this.arena) return;
    this.subir = f > this.arena;
    this.cayendo = 0.237;
    this.arena = f;
    this.aviso = 0;
    if (this.desdeRuido <= 0) {
      this.sonidos.push({ tipo: 'arena', hz: 0 });
      this.desdeRuido = 0.145;
    }
    if (this.desdeTono <= 0 || this.coincide) {
      this.sonidos.push({ tipo: 'vasija', hz: this.nota });
      this.desdeTono = 0.143;
    }
  }
  mover(signo: number) {
    if (this.afinando) this.ajustar(this.arena + 0.017 * signo);
  }
  private avanzar() {
    const hz = this.nota;
    this.fase++;
    this.preparar();
    if (this.cantando) this.espera = 0.891;
    this.sonidos.push({ tipo: this.fin ? 'cierre' : 'acierto', hz });
  }
  probar() {
    if (this.pausa) return;
    if (!this.afinando) {
      if (this.guiada && !this.fin && !this.cantando) this.tocar(this.sugerencia);
      else this.escuchar();
      return;
    }
    this.sonidos.push({ tipo: 'vasija', hz: this.nota });
    if (this.coincide) this.avanzar();
    else this.aviso = 1.36;
  }
  tocar(i: number) {
    if (this.pausa || this.afinando || this.cantando || !valida(i)) return;
    this.sonar(i, false);
    if (this.fin) {
      this.copla.push(i);
      if (this.copla.length > CAPACIDAD) {
        this.desplazadas.push(this.copla.shift()!);
        if (this.desplazadas.length > CAPACIDAD) this.desplazadas.shift();
      }
    } else if (i === this.sugerencia) {
      this.aviso = 0;
      if (++this.acertadas === this.serie.length) this.avanzar();
    } else this.aviso = 1.396;
  }
  ayudar() {
    if (this.pausa) return;
    this.parar();
    this.pulso = 0;
    if (this.fin) {
      this.copla.pop();
      const anterior = this.desplazadas.pop();
      if (anterior !== undefined) this.copla.unshift(anterior);
      return;
    }
    if (this.afinando) this.ajustar(this.meta);
    else this.guiada = !this.guiada;
  }
  repetir() {
    if (this.pausa) return;
    this.sonidos.length = 0;
    this.guiada = false;
    if (this.fin) this.fase = 0;
    this.preparar();
  }
  pausar() {
    this.pausa = !this.pausa;
    this.sonidos.length = 0;
    if (this.pausa && this.cantando) {
      this.indiceTurno = 0;
      this.pulso = 0;
      this.espera = 0.192;
    }
  }
  actualizar(dt: number) {
    if (this.pausa || !Number.isFinite(dt) || dt <= 0) return;
    this.tiempo += dt;
    this.pulso = max(0, this.pulso - dt * 1.824);
    this.cayendo = max(0, this.cayendo - dt);
    this.aviso = max(0, this.aviso - dt);
    this.desdeRuido -= dt;
    this.desdeTono -= dt;
    if (!this.cantando) return;
    this.espera -= dt;
    if (this.espera > 0) return;
    if (this.indiceTurno === this.turno.length) {
      this.parar();
      return;
    }
    this.sonar(this.turno[this.indiceTurno++], !this.fin);
    this.espera = (this.fin ? 0.446 : 0.681) + (this.indiceTurno === this.turno.length ? 0.172 : 0);
  }
}
