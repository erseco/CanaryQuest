/** Un diente por parada, de Puntagrande a La Maceta. El último pulso
 * de cada frase se alarga para dar tiempo a reconocer el paisaje. */
export const NOTAS = [
  [523.25, 1.3],
  [659.26, 0.94],
  [783.99, 0.94],
  [880, 1.42],
  [783.99, 0.94],
  [659.26, 0.94],
  [587.33, 1.51],
  [698.46, 0.94],
  [587.33, 0.94],
  [523.25, 1.88],
] as const;
const N = NOTAS.length;
const indice = (n: number) => ((Math.round(n) % N) + N) % N;
const variacion = (d: number) => d - N * Math.round(d / N);
export class CajaDeCosta {
  posicion = 0;
  private destino = 0;
  private espera = 0;
  private quedan = 0;
  private cogida = false;
  get parada() {
    return indice(this.posicion);
  }
  get suena() {
    return this.quedan > 0 || this.espera > 0;
  }
  get seleccion() {
    return indice(this.destino);
  }
  get enMarcha() {
    return this.suena || this.cogida || this.posicion !== this.destino;
  }
  elegir(i: number) {
    this.detener();
    this.destino = this.posicion + variacion(indice(i) - this.posicion);
    this.destino = Math.round(this.destino);
  }
  girar(n: number) {
    this.elegir(this.destino + n);
  }
  detener() {
    this.quedan = this.espera = 0;
    this.cogida = false;
  }
  arrastrar(d: number) {
    this.detener();
    this.cogida = true;
    this.posicion += d;
    this.destino = Math.round(this.posicion);
  }
  tocar() {
    if (this.suena) {
      this.detener();
      return;
    }
    this.quedan = N - 1;
    this.cogida = false;
    this.espera = NOTAS[indice(this.destino)][1];
  }
  avanzar(dt: number, reducir: boolean) {
    if (this.cogida || !Number.isFinite(dt)) return;
    const paso = Math.max(0, Math.min(dt, 0.25));
    if (this.espera > 0) {
      this.espera -= paso;
      if (this.espera <= 0) {
        if (this.quedan) {
          this.destino++;
          this.quedan--;
          this.espera += NOTAS[this.seleccion][1];
        } else this.espera = 0;
      }
    }
    const d = this.destino - this.posicion;
    if (reducir || Math.abs(d) < 0.002) this.posicion = this.destino;
    else this.posicion += d * (1 - Math.exp(-9.74 * paso));
  }
}
