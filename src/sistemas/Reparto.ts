import type { EstadoMision } from './SaveManager';

/** Tablero de Néstor. Cada carácter representa una baldosa. El barranco
 * (~) sólo se cruza por los puentes (= y -). Las cifras son los carros
 * que quedan en la plaza. Cada caja tiene un sol por cada cara. */
export const ANCHO = 9;
export const ALTO = 7;
export const RUMBOS = [1, ANCHO, -1, -9] as const;
export type Rumbo = (typeof RUMBOS)[number];
export const RAYOS = 8;
export const CARGAS = [
  {
    calles: ['##..~..##', '#...~...#', '.@0.=..T.', '....~....', '..#.~.#..', '....-....', '##..~..##'],
    soles: [[8, 8]],
  },
  {
    calles: ['#...~..##', '..0.=....', '....~..T.', '#..#~....', '..1.~..#.', '.@..-....', '#...~..##'],
    soles: [
      [8, 8],
      [8, 6],
    ],
  },
  {
    calles: ['...#~....', '.0..=.T#.', '#...~..#.', '.2#.~....', '..1.~#...', '...@-....', '##..~..#.'],
    soles: [
      [6, 8],
      [8, 10],
      [8, 8],
    ],
  },
] as const;

export interface RepartoGuardado {
  entregas: number;
  jugador: number;
  otras: number[];
  elegida?: number;
  empujes: Rumbo[];
}
export const columna = (i: number) => i % ANCHO;
export const fila = (i: number) => Math.floor(i / ANCHO);
export const casilla = (x: number, z: number) =>
  x >= 0 && x < ANCHO && z >= 0 && z < ALTO && Number.isInteger(x) && Number.isInteger(z) ? z * ANCHO + x : -1;
export const vecino = (i: number, d: Rumbo) => {
  const j = i + d;
  return i >= 0 &&
    i < ANCHO * ALTO &&
    j >= 0 &&
    j < ANCHO * ALTO &&
    Math.abs(columna(i) - columna(j)) + Math.abs(fila(i) - fila(j)) === 1
    ? j
    : -1;
};
const valida = (rayos: readonly number[] | undefined) => rayos?.length === 2 && rayos.every(n => n === RAYOS);
const opuesta = (d: Rumbo) => -d as Rumbo;

export type Inspeccion = 'sin-caja' | 'mira-debajo' | 'seleccion' | 'otra';
export type AccionCarro = 'tope' | 'mirar' | 'andar' | 'empujar' | 'entrega';
export type PlanCarro = { camino: Rumbo[]; caja?: number; empujar?: Rumbo };

/** El mapa no contiene posiciones interpoladas. Guardar sólo los empujes
 * permite deshacerlos aunque se haya paseado entre uno y otro. */
export class Reparto {
  readonly lote: number;
  readonly suelo: string;
  readonly meta: number;
  readonly cajas: number[];
  readonly otras = new Set<number>();
  readonly empujes: Rumbo[] = [];
  jugador: number;
  elegida: number | undefined;
  abierta: number | undefined;
  vuelta = false;
  vistas = 0;

  constructor(guardado?: Partial<RepartoGuardado>) {
    const n = guardado?.entregas;
    this.lote = typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < CARGAS.length ? n : 0;
    this.suelo = this.plano.calles.join('');
    this.meta = this.suelo.indexOf('T');
    this.cajas = this.plano.soles.map((_, i) => this.suelo.indexOf(String(i)));
    this.jugador = this.suelo.indexOf('@');
    if (!guardado || n !== this.lote) return;
    const { otras, elegida, empujes, jugador } = guardado;
    if (Array.isArray(otras))
      for (const i of otras.slice(0, this.cajas.length)) if (this.hayCaja(i) && !valida(this.plano.soles[i])) this.otras.add(i);
    if (this.hayCaja(elegida) && valida(this.plano.soles[elegida])) {
      this.elegida = elegida;
      if (Array.isArray(empujes)) {
        for (const d of empujes.slice(0, MAX_EMPUJES)) {
          if (!RUMBOS.includes(d)) break;
          const plan = this.prepararEmpuje(d);
          if (!plan || vecino(this.carro!, d) === this.meta) break;
          this.jugador = vecino(this.carro!, opuesta(d));
          this.mover(d);
        }
      }
    }
    if (typeof jugador === 'number' && Number.isInteger(jugador) && this.camino(jugador)) this.jugador = jugador;
  }

  get plano() {
    return CARGAS[this.lote];
  }
  get carro() {
    return this.elegida === undefined ? undefined : this.cajas[this.elegida];
  }
  get entregado() {
    return this.carro === this.meta;
  }
  get fin() {
    return this.entregado && this.lote === CARGAS.length - 1;
  }
  get rayos() {
    return this.abierta === undefined ? undefined : this.plano.soles[this.abierta][this.vuelta ? 1 : 0];
  }
  private hayCaja(i: unknown): i is number {
    return typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < this.cajas.length;
  }

  guardar(): RepartoGuardado {
    if (this.entregado) return inicioLote(this.lote + 1);
    return {
      entregas: this.lote,
      jugador: this.jugador,
      otras: [...this.otras],
      elegida: this.elegida,
      empujes: [...this.empujes],
    };
  }

  private libre(i: number, carro = this.carro) {
    return (
      i >= 0 &&
      i < this.suelo.length &&
      Number.isInteger(i) &&
      !['#', '~'].includes(this.suelo[i]) &&
      i !== carro &&
      this.cajas.every((p, k) => p !== i || k === this.elegida)
    );
  }
  /** Camino a pie sin empujar por accidente las cajas de otros puestos. */
  camino(hasta: number, desde = this.jugador, carro = this.carro): Rumbo[] | undefined {
    if (!this.libre(hasta, carro)) return;
    if (hasta === desde) return [];
    const vistos = new Int8Array(this.suelo.length);
    const cola = [desde];
    vistos[desde] = 1;
    for (let i = 0; i < cola.length; i++) {
      const p = cola[i];
      for (const d of RUMBOS) {
        const q = vecino(p, d);
        if (q < 0 || vistos[q] || !this.libre(q, carro)) continue;
        vistos[q] = d;
        if (q === hasta) {
          const pasos: Rumbo[] = [];
          for (let k = q; k !== desde; k -= vistos[k]) pasos.push(vistos[k] as Rumbo);
          return pasos.reverse();
        }
        cola.push(q);
      }
    }
  }

  acercar(i: number): PlanCarro | undefined {
    if (!this.hayCaja(i) || this.entregado || this.abierta !== undefined || this.elegida !== undefined || this.otras.has(i))
      return;
    let corto: Rumbo[] | undefined;
    for (const d of RUMBOS) {
      const pasos = this.camino(vecino(this.cajas[i], d));
      if (pasos && (!corto || pasos.length < corto.length)) corto = pasos;
    }
    if (corto) return { camino: corto, caja: i };
  }
  mirar(i: number) {
    if (this.acercar(i)?.camino.length !== 0) return false;
    this.abierta = i;
    this.vuelta = false;
    this.vistas = 1;
    return true;
  }
  voltear() {
    if (this.abierta === undefined) return false;
    this.vuelta = !this.vuelta;
    this.vistas = 2;
    return true;
  }
  cerrar() {
    this.abierta = undefined;
    this.vistas = 0;
    this.vuelta = false;
  }
  descartar() {
    const i = this.abierta;
    if (i === undefined || this.vistas < 2 || valida(this.plano.soles[i])) return false;
    this.cerrar();
    this.otras.add(i);
    return true;
  }
  elegir(): Inspeccion {
    const i = this.abierta;
    if (i === undefined) return 'sin-caja';
    if (this.vistas < 2) return 'mira-debajo';
    this.cerrar();
    if (!valida(this.plano.soles[i])) {
      this.otras.add(i);
      return 'otra';
    }
    this.elegida = i;
    return 'seleccion';
  }

  mover(d: Rumbo): AccionCarro {
    if (this.abierta !== undefined || this.entregado || !RUMBOS.includes(d)) return 'tope';
    const siguiente = vecino(this.jugador, d);
    const i = this.cajas.indexOf(siguiente);
    if (i < 0) {
      if (!this.libre(siguiente)) return 'tope';
      this.jugador = siguiente;
      return 'andar';
    }
    if (i !== this.elegida) return this.mirar(i) ? 'mirar' : 'tope';
    const destino = vecino(siguiente, d);
    if (!this.libre(destino)) return 'tope';
    this.cajas[i] = destino;
    this.jugador = siguiente;
    if (this.empujes.length >= MAX_EMPUJES) this.acortar();
    this.empujes.push(d);
    return this.entregado ? 'entrega' : 'empujar';
  }
  /** Tras un empuje, el carro y el lado por el que se empuja determinan
   * también la posición del viajero. Un historial con más de 63 × 4
   * entradas contiene al menos un lazo que podemos omitir al guardarlo. */
  private acortar() {
    const vistos = new Map<number, number>();
    let carro = this.suelo.indexOf(String(this.elegida));
    for (const [k, d] of this.empujes.entries()) {
      const id = carro * 4 + RUMBOS.indexOf(d);
      const anterior = vistos.get(id);
      if (anterior !== undefined) {
        this.empujes.splice(anterior, k - anterior);
        return;
      }
      vistos.set(id, k);
      carro += d;
    }
  }
  deshacer() {
    if (this.abierta !== undefined || this.entregado || this.elegida === undefined) return false;
    const d = this.empujes.pop();
    if (!d) return false;
    this.cajas[this.elegida] -= d;
    this.jugador = this.cajas[this.elegida] - d;
    return true;
  }

  prepararEmpuje(d: Rumbo, desde = this.jugador, carro = this.carro): PlanCarro | undefined {
    if (carro === undefined || this.entregado || !RUMBOS.includes(d) || !this.libre(vecino(carro, d), carro)) return;
    const camino = this.camino(vecino(carro, opuesta(d)), desde, carro);
    if (camino) return { camino, empujar: d };
  }

  /** Ayuda a demanda. Cada arista equivale a un empuje desde un lado
   * alcanzable a pie. El mismo carro puede necesitar un rodeo distinto
   * si el viajero queda al otro lado de un puente estrecho. */
  pista(): PlanCarro | undefined {
    if (this.entregado || this.abierta !== undefined) return;
    if (this.carro === undefined) {
      let plan: PlanCarro | undefined;
      for (let i = 0; i < this.cajas.length; i++) {
        const p = this.acercar(i);
        if (p && (!plan || p.camino.length < plan.camino.length)) plan = p;
      }
      return plan;
    }
    type Estado = { carro: number; jugador: number; primer?: PlanCarro };
    const cola: Estado[] = [{ carro: this.carro, jugador: this.jugador }];
    const vistos = new Set<number>();
    for (let i = 0; i < cola.length; i++) {
      const { carro, jugador, primer } = cola[i];
      for (const d of RUMBOS) {
        const nuevo = vecino(carro, d);
        const id = carro * this.suelo.length + nuevo;
        if (vistos.has(id)) continue;
        const plan = this.prepararEmpuje(d, jugador, carro);
        if (!plan) continue;
        const inicial = primer ?? plan;
        if (nuevo === this.meta) return inicial;
        vistos.add(id);
        cola.push({ carro: nuevo, jugador: carro, primer: inicial });
      }
    }
  }
}

const MAX_EMPUJES = 256;
function inicioLote(entregas: number): RepartoGuardado {
  return {
    entregas,
    jugador: entregas >= CARGAS.length ? -1 : CARGAS[entregas].calles.join('').indexOf('@'),
    otras: [],
    empujes: [],
  };
}

export function avanceReparto(dato: unknown, mision?: EstadoMision): RepartoGuardado | undefined {
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) return;
  const s = dato as Partial<RepartoGuardado>;
  const n = s.entregas;
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > CARGAS.length) return;
  if (n !== CARGAS.length) return new Reparto(s).guardar();
  // Una copia incompleta no debe dejar al jugador en modo práctica
  // mientras Rosa sigue esperando la última caja.
  return inicioLote(mision?.estado === 'activa' && mision.paso <= 3 ? n - 1 : n);
}

/** Los dos caminos desembocan en el mismo paso de vuelta al taller. */
export function turnoCarro(mision: EstadoMision | undefined) {
  if (mision?.estado === 'completada') return 'otra';
  if (!mision || mision.estado !== 'activa' || mision.paso < 1) return 'texto';
  if (mision.paso === 1) return 'consultar';
  if (mision.paso === 2) return 'templo';
  return mision.paso === 3 ? 'recuperar' : 'final';
}
