const { sin, cos, PI, min, max, atan2, exp } = Math;
const rampa = (x: number, a: number, b: number) => {
  const f = min(1, max(0, (x - a) / (b - a)));
  return f * f * (3 - 2 * f);
};
export const MURO = { x: 2.163, y: 2.216, z: 7.516 };
export const VUELTA = 14.317;
export const POSTURAS = [1.404, 4.914, 8.205, VUELTA - 0.682];
const PUESTA = 2.731;
export function grazna(t: number) {
  function golpe(x: number, d: number) {
    return rampa(x, 0, 0.066) * (1 - rampa(x, d * 0.43, d));
  }
  return golpe(t, 0.503) + golpe(t - 0.797, 0.38) * 0.883;
}

/** Trayectoria sobre la vertiente exterior. La velocidad se reduce al
 * aterrizar para que las garras lleguen al pretil sin derrapar. */
export function vueloCuervo(t: number) {
  const u = min(VUELTA, max(0, t));
  const velocidad = rampa(u, 0, 0.581) * (1 - rampa(u, VUELTA - 0.713, VUELTA));
  const suavizar = (v: number) => v - 0.192 * (exp((v - VUELTA) / 0.192) - exp(-v / 0.192) + 1);
  const vuelta = (PI * 2 * suavizar(u)) / suavizar(VUELTA);
  const a = u === 0 || u === VUELTA ? 0 : vuelta;
  const s = sin(a),
    c = cos(a);
  const salida = rampa(t, -0.263, 0.132),
    freno = rampa(t, VUELTA - 1.355, VUELTA - 0.244) * (1 - rampa(t, VUELTA + 0.045, VUELTA + 0.448));
  const apertura = salida * (1 - rampa(t, VUELTA + 0.091, VUELTA + 0.503));
  const inclinacion = rampa(t, -0.683, 0) * (1 - rampa(t, VUELTA + 0.027, VUELTA + 0.817));
  const rumbo = atan2(14.638 * c, 9.862 * s);
  const giro = PUESTA + atan2(sin(rumbo - PUESTA), cos(rumbo - PUESTA)) * inclinacion;
  const altura = 5.229 * sin(a * 0.5) + 1.15 * sin(a * 1.5) + 0.944 * velocidad;
  const esfuerzo =
    apertura *
    (1 -
      0.921 * rampa(t, 1.763, 2.658) * (1 - rampa(t, 5.846, 6.41)) -
      0.937 * rampa(t, 7.36, 8.15) * (1 - rampa(t, 12.181, 13.314)));
  const fase = 2 * PI * (2.825 * t + 0.321 * sin(t * 1.315));
  const alabeo = 0.363 * velocidad * (1 + 0.354 * cos(2 * a)) * (1 - freno);
  return {
    x: MURO.x + 14.638 * s,
    y: MURO.y + altura + 0.064 * esfuerzo * velocidad * sin(fase - 0.57),
    z: MURO.z + 9.862 * (1 - c),
    apertura,
    esfuerzo,
    fase,
    freno,
    angulo: giro,
    cabeceo: velocidad * (0.266 - 0.508 * cos(a * 0.5)) - 0.179 * freno,
    alabeo,
    amplitud: rampa(t, -0.672, -0.114) * (1 - rampa(t, VUELTA + 0.311, VUELTA + 1.102)),
  };
}
