/** Partidas cortas del Mentidero. La casa deja el seis doble en la
 * mesa y reparte seis fichas a cada uno, sin robar. Se guardan sólo
 * tus decisiones. La respuesta de Tino se puede reproducir al volver. */
export const DOMINO = 'doble-seis-del-mentidero';
export const INICIO_DOMINO = 66;
export const MESAS = [
  [
    [46, 5, 6, 11, 16, 25],
    [12, 55, 14, 1, 34, 26],
  ],
  [
    [44, 24, 4, 16, 5, 46],
    [23, 3, 56, 22, 14, 34],
  ],
  [
    [25, 15, 14, 6, 56, 0],
    [45, 12, 2, 1, 26, 34],
  ],
  [
    [2, 55, 14, 16, 56, 25],
    [45, 36, 24, 26, 35, 6],
  ],
  [
    [2, 0, 4, 6, 56, 44],
    [3, 22, 26, 36, 35, 23],
  ],
  [
    [45, 26, 33, 46, 16, 25],
    [22, 3, 34, 2, 14, 56],
  ],
  [
    [33, 46, 34, 26, 23, 12],
    [36, 45, 2, 11, 15, 3],
  ],
  [
    [55, 36, 1, 26, 4, 3],
    [14, 25, 2, 35, 16, 11],
  ],
  [
    [45, 6, 36, 44, 12, 5],
    [1, 56, 14, 4, 24, 15],
  ],
] as const;
export type Extremo = -1 | 1;
export type JugadorDomino = 'viajero' | 'tino';
export type Resultado = JugadorDomino | 'tablas';
export interface DominoGuardado {
  mesa: number;
  jugadas: number[];
}
export type Ficha = { id: number; a: number; b: number };
export type Opcion = { id: number; lado: Extremo };
export type Turno = { quien: JugadorDomino; lado: Extremo; ficha?: Ficha };
export const izquierda = (id: number) => Math.floor(id / 10);
export const derecha = (id: number) => id % 10;
export const puntos = (mano: readonly number[]) => mano.reduce((s, n) => s + izquierda(n) + derecha(n), 0);
export const ficha = (id: number): Ficha => ({ id, a: izquierda(id), b: derecha(id) });

function orientar(id: number, n: number, lado: Extremo): Ficha | undefined {
  const a = izquierda(id),
    b = derecha(id);
  if (a !== n && b !== n) return;
  return (lado === 1 ? a : b) === n ? { id, a, b } : { id, a: b, b: a };
}

export class PartidaDomino {
  readonly mesa: number;
  readonly viajero: number[];
  readonly tino: number[];
  readonly cadena: Ficha[] = [ficha(INICIO_DOMINO)];
  readonly jugadas: number[] = [];
  resultado?: Resultado;
  constructor(mesa = 0) {
    this.mesa = Number.isInteger(mesa) && mesa >= 0 && mesa < MESAS.length ? mesa : 0;
    this.viajero = [...MESAS[this.mesa][0]];
    this.tino = [...MESAS[this.mesa][1]];
  }
  get inicio() {
    return this.cadena[0].a;
  }
  get fin() {
    return this.cadena[this.cadena.length - 1].b;
  }
  get cierre() {
    return !!this.resultado && !!this.viajero.length && !!this.tino.length;
  }
  guardar(): DominoGuardado {
    return { mesa: this.mesa, jugadas: [...this.jugadas] };
  }
  opciones(quien: JugadorDomino = 'viajero'): Opcion[] {
    const opciones: Opcion[] = [];
    if (!this.resultado)
      for (const id of this[quien]) {
        if (orientar(id, this.inicio, -1)) opciones.push({ id, lado: -1 });
        if (orientar(id, this.fin, 1)) opciones.push({ id, lado: 1 });
      }
    return opciones;
  }
  private colocar(quien: JugadorDomino, ficha: Ficha, lado: Extremo) {
    this[quien].splice(this[quien].indexOf(ficha.id), 1);
    if (lado === 1) this.cadena.push(ficha);
    else this.cadena.unshift(ficha);
    if (!this[quien].length) this.resultado = quien;
    else if (!this.opciones('viajero').length && !this.opciones('tino').length) {
      const d = puntos(this.viajero) - puntos(this.tino);
      this.resultado = d === 0 ? 'tablas' : d < 0 ? 'viajero' : 'tino';
    }
  }
  /** Tino elige la salida que le deja más opciones para la próxima
   * vuelta y, en caso de empate, suelta la ficha más pesada. */
  private respuesta() {
    let mejor = -1,
      elegida: Opcion | undefined;
    for (const op of this.opciones('tino')) {
      const { id, lado } = op;
      const f = orientar(id, lado === 1 ? this.fin : this.inicio, lado)!;
      const inicio = lado === 1 ? this.inicio : f.a,
        fin = lado === 1 ? f.b : this.fin;
      let valor = f.a + f.b;
      for (const otra of this.tino) {
        if (otra !== id && (orientar(otra, inicio, -1) || orientar(otra, fin, 1))) valor += 14;
      }
      if (valor > mejor) {
        mejor = valor;
        elegida = op;
      }
    }
    return elegida;
  }
  /** El cero indica que pasas. Para la izquierda se guarda -(ficha+1),
   * para la derecha ficha+1. La blanca doble también tiene dos sentidos. */
  jugar(opcion?: Opcion): Turno[] {
    if (this.resultado) return [];
    const tiradas: Turno[] = [];
    if (opcion) {
      const { id, lado } = opcion;
      if ((lado !== -1 && lado !== 1) || !this.viajero.includes(id)) return [];
      const f = orientar(id, lado === 1 ? this.fin : this.inicio, lado);
      if (!f) return [];
      this.jugadas.push((id + 1) * lado);
      tiradas.push({ quien: 'viajero', lado, ficha: f });
      this.colocar('viajero', f, lado);
    } else {
      if (this.opciones().length) return [];
      this.jugadas.push(0);
      tiradas.push({ quien: 'viajero', lado: 1 });
    }
    if (!this.resultado) {
      const op = this.respuesta();
      if (op) {
        const { id, lado } = op;
        const f = orientar(id, lado === 1 ? this.fin : this.inicio, lado)!;
        tiradas.push({ quien: 'tino', lado, ficha: f });
        this.colocar('tino', f, lado);
      } else tiradas.push({ quien: 'tino', lado: 1 });
    }
    return tiradas;
  }
  /** Una sugerencia a petición del viajero. Las manos son pequeñas y
   * fijas, se puede buscar una salida ganadora con las fichas que quedan. */
  pista(): Opcion | undefined {
    const jugables = this.opciones();
    if (jugables.length <= 1) return jugables[0];
    const mejor = (j: PartidaDomino): number => {
      if (j.resultado) return j.resultado === 'viajero' ? 2 : j.resultado === 'tablas' ? 1 : 0;
      const opciones = j.opciones();
      if (!opciones.length) {
        j.jugar();
        return mejor(j);
      }
      let max = 0;
      for (const op of opciones) {
        const copia = restaurarDomino(j.guardar());
        copia.jugar(op);
        max = Math.max(max, mejor(copia));
        if (max === 2) break;
      }
      return max;
    };
    let valor = -1,
      ayuda: Opcion | undefined;
    for (const op of jugables) {
      const copia = restaurarDomino(this.guardar());
      copia.jugar(op);
      const n = mejor(copia);
      if (n > valor) {
        ayuda = op;
        valor = n;
      }
      if (n === 2) break;
    }
    return ayuda;
  }
}

export function restaurarDomino(dato: Partial<DominoGuardado>) {
  const j = new PartidaDomino(dato.mesa);
  if (dato.mesa !== j.mesa || !Array.isArray(dato.jugadas)) return j;
  for (const n of dato.jugadas.slice(0, 12)) {
    if (!Number.isInteger(n) || Math.abs(n) > 67) break;
    const r = j.jugar(n === 0 ? undefined : { id: Math.abs(n) - 1, lado: n < 0 ? -1 : 1 });
    if (!r.length) break;
  }
  return j;
}

export function avanceDomino(dato: unknown): DominoGuardado | undefined {
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) return;
  const s = dato as Partial<DominoGuardado>;
  if (typeof s.mesa !== 'number' || !Number.isInteger(s.mesa) || s.mesa < 0 || s.mesa >= MESAS.length) return;
  return restaurarDomino(s).guardar();
}
