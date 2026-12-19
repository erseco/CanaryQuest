/** Viaje de las dos figuras de madera de Orchilla. La pendiente lateral
 * del juguete cambia al recorrer la pista, nunca durante una pausa. */
export const CAMELLO = 'camello-de-madera';
export const PARADAS = [0, 0.302, 0.668, 1] as const;
export const TOLERANCIA = 0.239;
const perfiles = [
  [0, 0.593, 0.653, 0.119, -0.705, -0.624, 0],
  [0, -0.711, -0.434, 0.621, 0.263, -0.615, 0.338, 0.736, 0],
  [0, 0.734, -0.537, -0.676, 0.13, 0.647, -0.519, -0.394, 0.683, 0.146, 0],
];
const { min, max, abs, sin, exp } = Math;
const acotar = (p: number) => min(1, max(-1, p));

export function paradaValida(valor: unknown) {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 1 && valor < PARADAS.length - 1
    ? valor : 0;
}

export class Hilera {
  tramo: number;
  d: number;
  tranquilo: boolean;
  pausado = false;
  enMarcha = false;
  retenido = false;
  peso = 0;
  mando = 0;
  inclinacion = 0;
  velocidad = 0;
  private impulso = 0;
  private ayudaHasta = 0;

  readonly distancia: number;

  constructor(distancia: number, parada = 0, tranquilo = false) {
    this.distancia = distancia;
    this.tramo = paradaValida(parada);
    this.d = this.distancia * PARADAS[this.tramo];
    this.tranquilo = tranquilo;
  }

  get fin() { return this.tramo === PARADAS.length - 1; }
  get ayudando() { return this.enMarcha && this.ayudaHasta > this.d; }
  get marcha() { return this.enMarcha && !this.pausado; }
  get siguiente() { return this.fin ? this.distancia : this.distancia * PARADAS[this.tramo + 1]; }
  get equilibrado() { return abs(this.peso - this.centro) <= TOLERANCIA; }

  get centro() {
    if (!this.enMarcha) return 0;
    const perfil = perfiles[this.tramo];
    const inicio = this.distancia * PARADAS[this.tramo];
    const t = (perfil.length - 1) * (this.d - inicio) / (this.siguiente - inicio);
    const i = min(Math.floor(t), perfil.length - 2), f = t - i;
    return perfil[i] + (perfil[i + 1] - perfil[i]) * f * f * (3 - 2 * f);
  }

  salir() {
    if (this.pausado || this.enMarcha || this.fin) return;
    this.enMarcha = true;
  }
  pausa() {
    if (!this.fin) this.pausado = !this.pausado;
  }

  ritmo(tranquilo: boolean) {
    if (tranquilo === this.tranquilo) return;
    this.tranquilo = tranquilo;
    this.ayudaHasta = this.velocidad = this.impulso = 0;
    this.colocar(this.mando);
  }

  mover(p: number) {
    if (!this.marcha || !Number.isFinite(p)) return;
    this.ayudaHasta = 0;
    this.mando = acotar(p);
    if (this.tranquilo) this.colocar(this.mando);
  }

  private colocar(peso: number) {
    this.peso = this.mando = peso;
    this.inclinacion = 0.169 * acotar((peso - this.centro) * 1.65);
    this.retenido = !this.equilibrado;
  }

  private adelantar(delta: number) {
    this.d = min(this.siguiente, this.d + delta);
    if (this.d < this.siguiente) return;
    this.tramo++;
    this.enMarcha = false;
    this.retenido = false;
    this.peso = this.mando = this.velocidad = this.inclinacion = this.impulso = this.ayudaHasta = 0;
  }

  paso() {
    if (!this.tranquilo || !this.marcha || !this.equilibrado) return;
    this.adelantar(1.252);
    this.colocar(this.mando);
  }

  ayudar() {
    if (this.pausado || this.fin) return;
    if (!this.enMarcha) { this.salir(); return; }
    if (this.tranquilo) {
      this.adelantar(2.506);
      this.colocar(this.centro);
    } else {
      this.ayudaHasta = min(this.siguiente, this.d + 3.543);
      this.mando = this.centro;
    }
  }

  /** La carga oscila con la marcha. Si se inclina demasiado, la hilera
   * se detiene suavemente. Al centrar el peso sigue desde el mismo sitio. */
  avanzar(dt: number, eje = 0) {
    if (!this.marcha || this.tranquilo || !Number.isFinite(dt) || dt <= 0) return;
    const tiempo = min(dt, 0.25), n = Math.ceil(tiempo * 90), h = tiempo / n;
    for (let k = 0; k < n && this.enMarcha; k++) {
      if (eje) this.mover(this.mando + acotar(eje) * h * 1.962);
      const centro = this.centro;
      if (this.ayudando) this.mando = centro;
      this.peso += (this.mando - this.peso) * (1 - exp(-h * 13.82));
      const error = this.peso - centro;
      const vaiven = sin(this.d * 3.887) * this.velocidad * 0.008;
      const giro = 0.169 * acotar(error * 1.65) + vaiven;
      this.impulso += (102 * (giro - this.inclinacion) - 13 * this.impulso) * h;
      this.inclinacion += this.impulso * h;
      if (abs(error) > 0.438) this.retenido = true;
      else if (abs(error) <= TOLERANCIA) this.retenido = false;
      const v = this.retenido ? 0 : (1.542 + 0.134 * this.tramo) * (1 - 0.804 * abs(error));
      this.velocidad += (v - this.velocidad) * (1 - exp(-h * 7.87));
      if (this.retenido && this.velocidad < 0.017) this.velocidad = 0;
      this.adelantar(this.velocidad * h);
    }
  }
}
