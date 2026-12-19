const { sin, cos, PI, exp, hypot, min, max, atan2 } = Math;

/** El eje x de la maqueta aumenta hacia Puntagrande. La cámara mira
 * desde el agua. La Maceta, que tiene x negativa, queda a la derecha. */
export type Sentido = -1 | 1;
export const VELOCIDAD_ALA = 4.217;
export const DESDE_PUNTAS = 80.411,
  HASTA_MACETA = -81.625;
const cerca = (x: number, a: number, d: number) => exp(-((x - a) * (x - a)) / (d * d));
const limitar = (x: number, a: number, b: number) => min(b, max(a, x));

/** Ondulaciones largas, sin ruido aleatorio. Al caer busca velocidad
 * cerca de la superficie y la aprovecha para remontar delante de la costa. */
export function alturaPardela(x: number) {
  return (
    -0.134 +
    8.741 * cerca(x, 82, 16.26) +
    3.75 * cerca(x, 50.1, 7.24) +
    0.716 * cerca(x, 34, 8.702) +
    5.361 * cerca(x, 16.37, 12.765) +
    6.196 * cerca(x, -15.682, 13.119) +
    5.117 * cerca(x, -42.404, 10.497) +
    9.141 * cerca(x, -83.12, 15.601)
  );
}
function canal(x: number) {
  return (
    -17.624 +
    1.037 * sin(x * 0.203) +
    0.759 * cos(x * 0.347) -
    8.921 * cerca(x, 34.74, 10.806) -
    2.044 * cerca(x, -72.6, 9.554) +
    0.323 * cerca(x, 79.7, 14.285)
  );
}
interface Ala {
  x: number;
  y: number;
  z: number;
  rumbo: number;
  alabeo: number;
  pendiente: number;
  batida: number;
  peso: number;
}
/** Eje longitudinal +Z. Un ala más baja por el lado interior de la curva.
 * Los dos acompañantes conservan su propio ritmo en la parte ascendente. */
export function planeo(x: number, s: Sentido, t: number, i = 0): Ala {
  const fase = i * 2.761;
  const xx = x - s * (i === 0 ? 0 : i === 1 ? 2.379 : 4.752);
  const arista = (u: number) => canal(u) + (i === 1 ? -2.933 : i === 2 ? 1.271 : 0) + 0.377 * sin(0.255 * u + fase);
  const nivel = (u: number) => alturaPardela(u) + (i === 1 ? 0.715 : i === 2 ? 0.364 : 0);
  const h = nivel(xx),
    z = arista(xx);
  const dx = 0.376;
  const dz = ((arista(xx + dx) - arista(xx - dx)) * 0.5) / dx;
  const dy = ((nivel(xx + dx) - nivel(xx - dx)) * 0.5) / dx;
  const curva = (arista(xx + dx) + arista(xx - dx) - 2 * z) / (dx * dx);
  const pendiente = atan2(dy * s, hypot(1, dz));
  const batida = 2 * PI * (1.638 * t + 0.094 * sin(t * 1.814 + fase)) + fase;
  const peso = limitar(0.036 + max(0, pendiente) * 1.679 + max(0, cos(0.24 * xx + fase) - 0.755) * 1.972, 0.04, 1);
  return {
    x: xx,
    y: h + 0.018 * sin(batida + 0.83) * peso + 0.023 * sin(xx * 0.33 + fase),
    z,
    rumbo: atan2(s, dz * s),
    alabeo: limitar(s * atan2(curva * VELOCIDAD_ALA ** 2, 9.81) * 1.669 + 0.054 * sin(t * 2.46 + fase), -0.716, 0.716),
    pendiente,
    batida,
    peso,
  };
}

export class VueloPardela {
  readonly paradas: readonly number[];
  sentido: Sentido;
  x: number;
  t = 0;
  cerca = false;
  pausa: boolean;
  fin = false;
  constructor(paradas: readonly number[], x: number, pausa = false) {
    this.paradas = paradas;
    this.x = this.paradas[this.masProxima(x)];
    this.sentido = this.x < 0 ? 1 : -1;
    this.pausa = pausa;
  }
  masProxima(x = this.x) {
    let mejor = 0;
    for (let i = 1; i < this.paradas.length; i++)
      if (Math.abs(this.paradas[i] - x) < Math.abs(this.paradas[mejor] - x)) mejor = i;
    return mejor;
  }
  get destino() {
    return this.sentido > 0 ? 0 : this.paradas.length - 1;
  }
  get distancia() {
    return Math.abs(this.paradas[this.destino] - this.x);
  }
  get fraccion() {
    return (this.paradas[0] - this.x) / (this.paradas[0] - this.paradas.at(-1)!);
  }
  detener() {
    this.pausa = true;
  }
  continuar() {
    if (this.fin) this.sentido = this.sentido === 1 ? -1 : 1;
    this.fin = false;
    this.pausa = false;
  }
  elegir(i: number) {
    if (!Number.isFinite(i)) return;
    this.detener();
    this.x = this.paradas[limitar(Math.round(i), 0, this.paradas.length - 1)];
    this.fin = this.distancia < 0.001;
  }
  siguiente(n: Sentido) {
    this.elegir(this.masProxima() + n);
  }
  buscar(a: number) {
    if (!Number.isFinite(a)) return;
    this.detener();
    this.x = this.paradas[0] + (this.paradas.at(-1)! - this.paradas[0]) * limitar(a, 0, 1);
    this.fin = this.distancia < 0.001;
  }
  avanzar(dt: number) {
    if (this.pausa || !(dt > 0) || !Number.isFinite(dt)) return;
    const paso = min(0.25, dt);
    const s = min(this.distancia, paso * VELOCIDAD_ALA);
    this.x += s * this.sentido;
    this.t += s / VELOCIDAD_ALA;
    if (this.distancia < 1e-6) {
      this.x = this.paradas[this.destino];
      this.fin = this.pausa = true;
    }
  }
}
