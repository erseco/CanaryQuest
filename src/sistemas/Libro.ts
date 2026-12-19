/** Libro desplegable de Taibique. El orden de los lugares es el de
 * lectura sobre una cuadrícula de cuatro columnas. Un pliegue positivo
 * tiende el paso al girar su rueda. Uno negativo lo recoge. */
export const MARCAPAGINAS = 'marcapaginas-del-serin';
export type Rueda = 1 | 2;
export type Camino = readonly [a: number, b: number, pliegue?: -2 | -1 | 1 | 2];
export interface Pagina {
  comienzo: number;
  pluma: number;
  destino: number;
  ruedas: Partial<Record<number, Rueda>>;
  caminos: readonly Camino[];
}
export const PAGINAS: readonly Pagina[] = [
  {
    comienzo: 8,
    pluma: 4,
    destino: 3,
    ruedas: { 9: 1 },
    caminos: [
      [8, 9],
      [9, 5, -1],
      [5, 4],
      [9, 10, 1],
      [10, 6],
      [6, 7],
      [7, 3],
    ],
  },
  {
    comienzo: 0,
    pluma: 8,
    destino: 11,
    ruedas: { 1: 1, 4: 2, 6: 1 },
    caminos: [
      [0, 1],
      [1, 5, 1],
      [5, 4],
      [4, 8, 2],
      [5, 6, 2],
      [6, 10, -1],
      [10, 11],
    ],
  },
  {
    comienzo: 8,
    pluma: 0,
    destino: 3,
    ruedas: { 4: 2, 5: 2, 1: 1, 10: 2, 6: 1 },
    caminos: [
      [8, 4],
      [4, 5, 2],
      [5, 1, -1],
      [1, 0, 1],
      [5, 9, -2],
      [9, 10],
      [10, 6, 2],
      [6, 7, 1],
      [7, 3],
    ],
  },
];

export interface Lectura {
  pagina: number;
  lugar: number;
  vueltas: number;
  pluma: boolean;
}

export const ABRIR = -1;
export const comienzo = (pagina = 0): Lectura => ({
  pagina,
  lugar: PAGINAS[pagina].comienzo,
  vueltas: 0,
  pluma: false,
});
export const recogida = (j: Lectura) => j.pluma && j.lugar === PAGINAS[j.pagina].destino;
export const ultima = (j: Lectura) => j.pagina === PAGINAS.length - 1;
export const rueda = (j: Lectura) => PAGINAS[j.pagina].ruedas[j.lugar];

export function tendido([, , f]: Camino, vueltas: number) {
  return f === undefined || ((vueltas & Math.abs(f)) !== 0) === f > 0;
}

export function pasos(j: Lectura): number[] {
  if (recogida(j)) return [];
  const sitios: number[] = [];
  for (const c of PAGINAS[j.pagina].caminos) {
    const [a, b] = c;
    if (tendido(c, j.vueltas) && (j.lugar === a || j.lugar === b)) sitios.push(j.lugar === a ? b : a);
  }
  return sitios;
}

/** Girar no desplaza al viajero. Un paso va de bordillo a bordillo y
 * nunca cruza papel doblado. Al llegar con la pluma se sella la página. */
export function avanzar(j: Lectura, destino: number): Lectura {
  if (recogida(j)) return j;
  const r = rueda(j);
  if (destino === ABRIR && r) return { ...j, vueltas: j.vueltas ^ r };
  if (!pasos(j).includes(destino)) return j;
  return { ...j, lugar: destino, pluma: j.pluma || destino === PAGINAS[j.pagina].pluma };
}

const clave = (j: Lectura) => 8 * j.lugar + 2 * j.vueltas + Number(j.pluma);

/** El toque busca un paseo sin girar ninguna rueda. La pista sí puede
 * planear con los dos pliegues, incluso si hay que desandar un trecho. */
function buscar(j: Lectura, vale: (p: Lectura) => boolean, girar: boolean) {
  const abiertos = [{ estado: j, ruta: [] as number[] }];
  const vistos = new Set([clave(j)]);
  for (let k = 0; k < abiertos.length; k++) {
    const { estado, ruta } = abiertos[k];
    if (vale(estado)) return ruta;
    const salidas = pasos(estado);
    if (girar && rueda(estado)) salidas.push(ABRIR);
    for (const d of salidas) {
      const nuevo = avanzar(estado, d);
      const n = clave(nuevo);
      if (vistos.has(n)) continue;
      abiertos.push({ estado: nuevo, ruta: [...ruta, d] });
      vistos.add(n);
    }
  }
}

export const pasear = (j: Lectura, destino: number) => buscar(j, p => p.lugar === destino, false);
export const resolver = (j: Lectura) => buscar(j, recogida, true) ?? [];

/** La ayuda ofrece un gesto cada vez. Nunca recoge la pluma ni cambia
 * el tablero por su cuenta. Al sellar, el punto de guardado es la hoja siguiente. */
export function pista(j: Lectura) {
  const ruta = resolver(j);
  if (ruta[0] === ABRIR) return [ABRIR];
  const n = ruta.findIndex(d => d === ABRIR || (!j.pluma && d === PAGINAS[j.pagina].pluma));
  return n < 0 ? ruta : ruta.slice(0, n + Number(ruta[n] !== ABRIR));
}

export function guardarLectura(j: Lectura) {
  return !recogida(j) ? { ...j } : ultima(j) ? undefined : comienzo(j.pagina + 1);
}

/** Solo se aceptan los estados realmente alcanzables desde la entrada
 * a esa página. Se reconstruyen los cuatro campos sin conservar extras. */
export function lecturaValida(valor: unknown): Lectura | undefined {
  if (!valor || typeof valor !== 'object') return;
  const { pagina, lugar, vueltas, pluma } = valor as Lectura;
  if (
    !Number.isInteger(pagina) ||
    !PAGINAS[pagina] ||
    !Number.isInteger(lugar) ||
    lugar < 0 ||
    lugar >= 12 ||
    !Number.isInteger(vueltas) ||
    vueltas < 0 ||
    vueltas > 3 ||
    typeof pluma !== 'boolean'
  )
    return;
  const j = { pagina, lugar, vueltas, pluma };
  if (!recogida(j) && buscar(comienzo(pagina), p => clave(p) === clave(j), true)) return j;
}

export type Resultado = 'paso' | 'giro' | 'pluma' | 'pagina' | 'fin';

/** El destino de un toque se vuelve a comprobar al iniciar cada paso.
 * Los gestos se confirman al apoyar la pieza o al terminar de girar.
 * Salir a mitad de camino conserva el último lugar firme. */
export class PaseoDePapel {
  j: Lectura;
  private cola: number[] = [];
  fraccion = 0;
  constructor(guardado?: Lectura) {
    this.j = lecturaValida(guardado) ?? comienzo();
  }
  get moviendo() {
    return this.cola.length > 0;
  }
  get hacia() {
    return this.cola[0];
  }

  ir(lugar: number): boolean {
    if (this.moviendo || recogida(this.j)) return false;
    const r = pasear(this.j, lugar);
    if (!r?.length) return false;
    this.cola = r;
    return true;
  }
  girar(): boolean {
    if (this.moviendo || !rueda(this.j) || recogida(this.j)) return false;
    this.cola = [ABRIR];
    return true;
  }

  /** Duraciones cortas y deterministas incluso si baja la tasa de refresco. */
  andar(dt: number, directo: boolean, confirmar: (j: Lectura, r: Resultado) => void) {
    if (!this.moviendo) return;
    let resto = directo ? Infinity : Math.max(0, dt);
    while (this.moviendo) {
      const giro = this.hacia === ABRIR;
      const duracion = giro ? 0.573 : 0.41;
      const falta = duracion * (1 - this.fraccion);
      if (resto + 1e-10 < falta) {
        this.fraccion += resto / duracion;
        return;
      }
      resto = Math.max(0, resto - falta);
      const anterior = this.j;
      this.j = avanzar(this.j, this.hacia);
      this.fraccion = 0;
      this.cola.shift();
      if (this.j === anterior || recogida(this.j)) this.cola.length = 0;
      if (this.j !== anterior)
        confirmar(
          this.j,
          recogida(this.j)
            ? ultima(this.j)
              ? 'fin'
              : 'pagina'
            : giro
              ? 'giro'
              : this.j.pluma !== anterior.pluma
                ? 'pluma'
                : 'paso',
        );
    }
  }

  reiniciar() {
    this.cola.length = 0;
    this.fraccion = 0;
    this.j = comienzo(this.j.pagina);
  }
  pasar() {
    if (!recogida(this.j) || ultima(this.j)) return false;
    this.j = comienzo(this.j.pagina + 1);
    return true;
  }
}
