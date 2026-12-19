export type Campana = 0 | 1;
export interface Golpe {
  voz: Campana;
  /** Milisegundos desde el golpe anterior. La primera nota entra al pulsar. */
  espera: number;
}
export const MAX_GOLPES = 8;
const MIN = 110,
  MAX = 1800;

export function leerRepique(valor: unknown): Golpe[] {
  if (!Array.isArray(valor) || valor.length > MAX_GOLPES) return [];
  const golpes: Golpe[] = [];
  for (const g of valor) {
    if (!g || (g.voz !== 0 && g.voz !== 1) || !Number.isInteger(g.espera)) return [];
    if (golpes.length ? g.espera < MIN || g.espera > MAX : g.espera !== 0) return [];
    golpes.push({ voz: g.voz, espera: g.espera });
  }
  return golpes;
}

/** Partitura del reloj de Teror. El tiempo avanza mientras se mira
 * la espadaña o la esfera del patio. No quedan notas pendientes al salir o al abrir un menú. */
export class Repique {
  private golpes: Golpe[];
  private anterior: number | undefined;
  private tiempo = 0;
  private proximo = 0;
  private cursor = -1;
  constructor(datos?: unknown) {
    this.golpes = leerRepique(datos);
  }
  get reproduciendo() {
    return this.cursor >= 0;
  }
  get indice() {
    return this.cursor;
  }
  get notas(): ReadonlyArray<Readonly<Golpe>> {
    return this.golpes;
  }
  guardar(): Golpe[] {
    return this.golpes.map(g => ({ ...g }));
  }
  tocar(voz: Campana) {
    if (this.reproduciendo || this.golpes.length === MAX_GOLPES) return false;
    const espera = this.anterior === undefined ? 400 : Math.round(this.tiempo - this.anterior);
    if (espera < MIN) return false;
    this.golpes.push({ voz, espera: this.golpes.length ? Math.min(espera, MAX) : 0 });
    this.anterior = this.tiempo;
    return true;
  }
  deshacer() {
    if (!this.golpes.length || this.reproduciendo) return false;
    this.golpes.pop();
    this.anterior = undefined;
    return true;
  }
  escuchar() {
    if (this.reproduciendo || !this.golpes.length) return;
    this.cursor = 0;
    this.proximo = this.tiempo + (this.golpes[1]?.espera ?? 685);
    return this.golpes[0].voz;
  }
  parar() {
    this.cursor = -1;
    this.anterior = undefined;
  }
  avanzar(segundos: number, emitir: (voz: Campana) => void) {
    if (!Number.isFinite(segundos) || segundos <= 0) return;
    this.tiempo += segundos * 1000;
    while (this.reproduciendo && this.tiempo + 0.0001 >= this.proximo) {
      if (this.cursor + 1 === this.golpes.length) return this.parar();
      this.cursor++;
      this.proximo += this.golpes[this.cursor + 1]?.espera ?? 685;
      emitir(this.golpes[this.cursor].voz);
    }
  }
}
