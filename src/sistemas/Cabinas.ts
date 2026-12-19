/** La línea física mide unos 2,5 km. Aquí se comprimen también los
 * desplazamientos para poder seguir la cabina hasta verla regresar. */
export const TORRES = [17.071, 33.932, 51.271, 68.527];
export const EXTREMOS = [1.781, ...TORRES, 83.445];
export const ALTURA = 5.573;
export const POSTALES = [0.068, 0.235, 0.624, 0.911];

/** El cable se comba un poco entre cada pareja de torres. */
export function cable(z: number) {
  const i = EXTREMOS.findIndex(p => p >= z);
  const y = ALTURA - 0.431 * (z - EXTREMOS[0]);
  if (i <= 0) return y;
  const u = (z - EXTREMOS[i - 1]) / (EXTREMOS[i] - EXTREMOS[i - 1]);
  return y - 0.219 * u * (1 - u) * 4;
}
export function trayecto(s: number) {
  const t = s % 42;
  const f = Math.min(1, Math.max(0, ((t <= 21 ? t : 42 - t) - 1.137) / 18.726));
  return 0.5 - 0.5 * Math.cos(Math.PI * f);
}
export function vagon(ida: number, segundo = false) {
  const u = segundo ? 1 - ida : ida;
  const a = EXTREMOS[0],
    z = a + u * (EXTREMOS.at(-1)! - a);
  const y = cable(z);
  const impulso = Math.sin(u * Math.PI);
  let angulo = 0;
  for (const p of TORRES) {
    const d = (z - p) * 0.917;
    angulo += Math.sin(d * 1.784) * Math.exp(-Math.abs(d) * 0.695);
  }
  return {
    z,
    y,
    giro: Math.atan2(cable(z - 0.24) - cable(z + 0.24), 0.48),
    balanceo: 0.027 * impulso * (angulo + 0.39 * Math.sin(91 * u)),
  };
}
