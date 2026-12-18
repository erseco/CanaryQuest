import type { EstadoMision } from './SaveManager';

export const ID_SILBO = 'silbo-del-bosque';
export const MAESTRA = 'maestra-silbo';
export const CLARO = 'corazon-garajonay';
export type Tono = 0 | 1 | 2 | 3;
export type Trazo = Tono[];
export interface Leccion { ronda: number; trazo: Trazo }

// Contornos inventados para explorar la altura y la continuidad. El 0 corta el sonido.
// Ninguno representa una palabra ni presupone cuatro categorías del silbo gomero.
export const EJERCICIOS: readonly (readonly Tono[])[] = [
  [1, 2, 3, 3, 2],
  [3, 2, 1, 0, 2, 3],
  [2, 3, 2, 0, 3, 1],
];
export const ECO = 2;
const esTono = (t: unknown): t is Tono => t === 0 || t === 1 || t === 2 || t === 3;

export function leccion(ronda = 0): Leccion {
  return { ronda, trazo: [] };
}

export function recuperarSilbo(dato: unknown): Leccion | undefined {
  if (typeof dato !== 'object' || !dato) return;
  const { ronda, trazo } = dato as Leccion;
  if (!Number.isInteger(ronda) || ronda < 0 || ronda > EJERCICIOS.length) return;
  const base = leccion(ronda);
  if (Array.isArray(trazo)) {
    for (const objetivo of EJERCICIOS[ronda] ?? []) {
      if (trazo[base.trazo.length] !== objetivo) break;
      base.trazo.push(objetivo);
    }
  }
  return base;
}

/** Partidas anteriores sin lección en el último paso conservan la visita directa. */
export function turnoSilbo(estado?: EstadoMision, guardado?: Leccion) {
  if (estado?.estado === 'completada') return 'practica';
  if (estado?.estado !== 'activa') return;
  if (estado.paso === 1) return 'clase';
  if (estado.paso === 2 && guardado && guardado.ronda === ECO) return 'eco';
}

export const FRECUENCIAS = [0, 840, 1150, 1580] as const;
export type FaseSilbo = 'inicio' | 'vuelo' | 'pausa' | 'corregir' | 'completo';

/** Una altura por aro. El vuelo va por delante del tiempo de la música, de
 * modo que funciona igual con el sonido silenciado, suspendido o bloqueado. */
export class VueloSilbo {
  readonly modelo: readonly Tono[];
  readonly ronda: number;
  private trazo: Trazo;
  private avance = 0;
  fase: FaseSilbo = 'inicio';
  tono: Tono;
  altura: number;
  porTurnos: boolean;

  constructor(guardado: Leccion, porTurnos = false) {
    const estado = recuperarSilbo(guardado);
    const actual = estado && EJERCICIOS[estado.ronda] ? estado : leccion();
    this.ronda = actual.ronda;
    this.modelo = EJERCICIOS[this.ronda];
    this.trazo = actual.trazo;
    this.tono = this.trazo.at(-1) ?? 2;
    this.altura = this.tono;
    this.porTurnos = porTurnos;
    if (this.pasados === this.modelo.length) this.fase = 'completo';
  }

  get pasados() { return this.trazo.length; }
  get posicion() { return this.pasados + this.avance; }
  get objetivo(): Tono | undefined { return this.modelo[this.pasados]; }
  guardar(): Leccion { return { ronda: this.ronda, trazo: [...this.trazo] }; }

  empezar() {
    if (this.fase === 'pausa' || this.fase === 'inicio') this.fase = 'vuelo';
  }

  pausar() {
    if (this.fase === 'vuelo' || this.fase === 'corregir') this.fase = 'pausa';
  }

  cambiarRitmo() {
    this.porTurnos = !this.porTurnos;
    this.avance = 0;
    this.altura = this.tono;
    this.pausar();
  }

  elegir(tono: Tono) {
    if (!esTono(tono) || (this.fase !== 'vuelo' && this.fase !== 'corregir')) return;
    this.tono = tono;
    if (this.porTurnos || this.fase === 'corregir') {
      // Un intento directo por turno. Tras fallar el ave espera ante el aro.
      this.altura = tono;
      this.pasar();
    }
  }

  actualizar(dt: number) {
    if (this.fase !== 'vuelo' || this.porTurnos || !Number.isFinite(dt) || dt <= 0) return;
    const paso = Math.min(0.1, dt);
    this.altura += (this.tono - this.altura) * (1 - Math.exp(-paso * 12));
    this.avance += paso / [1.73, 1.48, 1.26][this.ronda];
    if (this.avance >= 1) this.pasar();
  }

  private pasar() {
    const objetivo = this.objetivo;
    if (objetivo === undefined) return;
    if (this.tono !== objetivo || Math.abs(this.altura - objetivo) > 0.43) {
      this.avance = this.porTurnos ? 0 : 0.78;
      this.fase = 'corregir';
      return;
    }
    this.trazo.push(objetivo);
    this.altura = objetivo;
    this.avance = 0;
    this.fase = this.objetivo === undefined ? 'completo' : 'vuelo';
  }
}

/** Tramos continuos que se pueden tocar con un solo soplo. Los silencios ocupan su tiempo. */
export function soplos(trazo: readonly (Tono | null)[]) {
  const grupos: { inicio: number; notas: number[] }[] = [];
  trazo.forEach((tono, i) => {
    if (!tono) return;
    if (!trazo[i - 1]) grupos.push({ inicio: i, notas: [] });
    grupos.at(-1)!.notas.push(FRECUENCIAS[tono]);
  });
  return grupos;
}
