/** Cada foto ocupa un número. La postura y la posición se reconstruyen
 * con el reloj de la especie, también al cambiar de isla o de pantalla. */
export const TIRA = 'tira-de-salmor';
export const AVES = ['pardela', 'petrel', 'paino'] as const;
export type Ave = (typeof AVES)[number];
export const ENVERGADURA = { pardela: 1.23, petrel: 0.708, paino: 0.381 };
export const FOTOS_POR_AVE = 3;
export const TIRADA = AVES.length * FOTOS_POR_AVE;
export const RADIO = 0.104;
const { sin, cos, hypot, min, max, atan2, PI } = Math;
const limite = (v: number, l: number) => Math.max(-l, Math.min(l, v));
const periodo = (ave: Ave) => (ave === 'pardela' ? 14.8 : ave === 'petrel' ? 12.54 : 10.4);

function punto(ave: Ave, t: number) {
  const a = (2 * PI * t) / periodo(ave);
  switch (ave) {
    case 'pardela':
      return {
        x: 107.58 + 6.78 * sin(a - 1.026),
        y: 2.271 + 1.854 * cos(2 * a + 0.17) + 0.424 * cos(3 * a + 1.194),
        z: -13.045 + 4.54 * cos(a - 1.026),
        u: 0.316 * sin(a - 1.026),
        v: -0.125 * cos(2 * a + 0.17) - 0.026 * cos(3 * a + 1.194),
      };
    case 'petrel':
      return {
        x: 100.61 + 5.88 * cos(a - 0.29),
        y: 1.578 + 1.466 * cos(a * 3 + 2.06) + 0.244 * sin(a * 4),
        z: -16.871 + 4.786 * sin(a - 0.29),
        u: 0.325 * cos(a - 0.29),
        v: -0.117 * cos(a * 3 + 2.06) - 0.031 * sin(a * 4),
      };
    case 'paino':
      return {
        x: 105.4 + 3.33 * sin(a - 0.784) + 0.207 * sin(a * 7),
        y: -0.266 + 0.226 * cos(3 * a + 0.26) + 0.113 * cos(7 * a - 1.022),
        z: -12.216 + 3.09 * cos(a - 0.784) + 0.139 * cos(7 * a),
        u: 0.282 * sin(a - 0.784) + 0.042 * sin(7 * a),
        v: -0.106 * cos(3 * a + 0.26) - 0.053 * cos(7 * a - 1.022),
      };
  }
}

/** La cámara larga sigue el barrido principal. u y v son el desplazamiento
 * residual en el visor. El cuerpo sigue la tangente de la trayectoria, con
 * una pequeña anticipación al inclinarse hacia el interior del viraje. */
export function vueloDeCosta(ave: Ave, t: number) {
  const c = punto(ave, t);
  const a = punto(ave, t - 0.023),
    b = punto(ave, t + 0.023),
    d = punto(ave, t + 0.133);
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const giro = atan2((d.x - b.x) * dz - (d.z - b.z) * dx, (d.x - b.x) * dx + (d.z - b.z) * dz);
  const fase = (2 * PI * t) / periodo(ave);
  const batida = 2 * PI * t * (ave === 'pardela' ? 2.93 : ave === 'petrel' ? 3.832 : 5.732);
  const despliegue =
    ave === 'paino'
      ? 0.793 + 0.189 * sin(fase * 7.0)
      : 0.079 + 0.811 * (0.5 + 0.5 * cos(fase * (ave === 'pardela' ? 4 : 6) - 0.821)) ** 1.6;
  return {
    ...c,
    rumbo: atan2(dx, dz),
    pendiente: atan2(b.y - a.y, hypot(dx, dz)),
    alabeo: limite(-giro * 6.37 + 0.278 * sin(3 * fase), 0.883),
    batida,
    peso: despliegue,
  };
}

/** Evitar que dejar el disparador pulsado sobre un único punto complete el carrete. */
function separadas(ave: Ave, a: number, b: number) {
  if (b - a < 0.816) return false;
  const p = punto(ave, a),
    q = punto(ave, b);
  return hypot(p.u - q.u, p.v - q.v) > 0.211;
}
function siguienteInstante(ave: Ave, t: number) {
  for (let i = 11; i < 190; i++) {
    const u = t + i * 0.105;
    if (separadas(ave, t, u)) return u;
  }
  return t + periodo(ave) / 2;
}

export function recuperarRafagas(dato: unknown): number[] {
  if (!Array.isArray(dato)) return [];
  const fotos: number[] = [];
  for (let i = 0; i < min(TIRADA, dato.length); i++) {
    const t = dato[i];
    if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t > 1e8) break;
    if (i % FOTOS_POR_AVE && !separadas(AVES[Math.floor(i / FOTOS_POR_AVE)], fotos[i - 1], t)) break;
    fotos.push(t);
  }
  return fotos;
}
export type Resultado = 'fuera' | 'mover' | 'seguir' | 'foto' | 'serie' | 'lleno';
export class Rafagas {
  fotos: number[];
  x = 0;
  y = 0;
  t = 0;
  quieto: boolean;
  ayuda = false;
  viendo = -1;
  constructor(guardadas: readonly number[] = [], reducido = false) {
    this.fotos = recuperarRafagas(guardadas);
    this.quieto = reducido;
    if (this.lleno) this.viendo = 0;
    else if (this.fotos.length % FOTOS_POR_AVE) this.t = siguienteInstante(this.ave, this.fotos.at(-1)!);
  }
  get lleno() {
    return this.fotos.length === TIRADA;
  }
  get indice() {
    return Math.floor((this.viendo >= 0 ? this.viendo : min(this.fotos.length, TIRADA - 1)) / FOTOS_POR_AVE);
  }
  get ave() {
    return AVES[this.indice];
  }
  get blanco() {
    return punto(this.ave, this.t);
  }
  get dentro() {
    const p = this.blanco;
    return hypot(p.u - this.x, p.v - this.y) <= RADIO;
  }
  get lista() {
    return !(this.fotos.length % FOTOS_POR_AVE) || separadas(this.ave, this.fotos.at(-1)!, this.t);
  }
  apuntar(x: number, y: number) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    this.x = limite(x, 0.398);
    this.y = limite(y, 0.262);
  }
  mover(dx: number, dy: number, dt: number) {
    const f = (0.627 * dt) / max(1, hypot(dx, dy));
    this.apuntar(this.x + dx * f, this.y + dy * f);
  }
  avanzar(dt: number) {
    if (this.viendo < 0 && !this.quieto && dt > 0 && Number.isFinite(dt)) this.t += 0.584 * min(0.176, dt);
  }
  detener() {
    this.quieto = true;
    if (!this.lista && this.viendo < 0) this.t = siguienteInstante(this.ave, this.fotos.at(-1)!);
  }
  guiar() {
    this.ayuda = !this.ayuda;
    if (this.ayuda) this.detener();
  }
  alternar() {
    if (this.quieto) {
      this.quieto = this.ayuda = false;
    } else this.detener();
  }
  disparar(): Resultado {
    if (this.lleno || this.viendo >= 0) return 'lleno';
    if (!this.dentro) {
      if (!this.ayuda) return 'fuera';
      const { u, v } = this.blanco;
      this.apuntar(u, v);
      return 'mover';
    }
    if (!this.lista) return 'seguir';
    const ave = this.ave;
    this.fotos.push(this.t);
    if (this.fotos.length % FOTOS_POR_AVE === 0) {
      this.viendo = this.fotos.length - FOTOS_POR_AVE;
      return 'serie';
    }
    if (this.quieto) this.t = siguienteInstante(ave, this.t);
    return 'foto';
  }
  ver(d: number) {
    if (this.viendo < 0) return;
    const n = this.fotos.length;
    this.viendo = (this.viendo + d + n) % n;
  }
  continuar() {
    if (this.lleno) this.fotos = [];
    this.x = this.y = this.t = 0;
    this.viendo = -1;
  }
}
