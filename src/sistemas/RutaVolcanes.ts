/** La Ruta de los Volcanes, condensada para el vuelo de ficción.
 * Cada corriente se sitúa respecto al eje local de la carretera. */
export const BILLETE = 'billete-de-timanfaya';
export const CENTRO = 5,
  X = 4.68,
  Y = 2.18;
export type Punto = { x: number; y: number };
export type Corriente = Punto & { s: number; radio: number; viento: number; ascenso: number };
function tramo(paso: number, radio: number, radios: [number, number, number?, number?][]): Corriente[] {
  return radios.map(([x, y, viento = 0, ascenso = 0], i) => ({
    x,
    y: y + CENTRO,
    viento,
    ascenso,
    s: (i + 1) * paso,
    radio,
  }));
}
export const CAUCES = [
  tramo(22, 1.52, [
    [-2.53, 0.39],
    [2.26, 1.55],
    [0.424, -1.62],
  ]),
  tramo(23, 1.414, [
    [3.13, -1.154],
    [-2.366, 0.614, 0, 1.24],
    [0.876, 1.876, 0, 0.726],
    [-3.264, -1.559, 0, -0.938],
  ]),
  tramo(22, 1.325, [
    [-3.432, 1.273, 1.186],
    [0.072, -1.681, 1.406],
    [3.562, 0.907, 1.365],
    [-0.664, 1.986, -1.441],
    [-3.682, -0.921, -1.033],
  ]),
  tramo(23, 1.231, [
    [2.127, 1.778, -1.161, 1.033],
    [3.661, -1.651, -1.484, -0.975],
    [-2.378, -0.415, 1.719, 0.527],
    [-3.835, 1.817, 1.311, 0.895],
    [1.175, 0.676, -1.416, -1.103],
  ]),
];
export const TOTAL = CAUCES.reduce((n, t) => n + t.length, 0);
export type Pasaje = { tramo: number; cruces: number; plumas: number };
export function validarPasaje(p: unknown): Pasaje | undefined {
  if (!p || typeof p !== 'object') return;
  const { tramo, cruces, plumas } = p as Pasaje;
  if (
    !Number.isInteger(tramo) ||
    !CAUCES[tramo] ||
    !Number.isInteger(cruces) ||
    cruces < 0 ||
    cruces >= CAUCES[tramo].length
  )
    return;
  const acumulado = CAUCES.slice(0, tramo).reduce((n, t) => n + t.length, cruces);
  if (!Number.isInteger(plumas) || plumas < 0 || plumas > acumulado) return;
  return { tramo, cruces, plumas };
}
