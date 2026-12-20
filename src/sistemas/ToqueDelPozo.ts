/** Frase propia de Nela. Se abre un hueco tras el acento y otro
 * algo más largo para la respuesta al final de la pareja. */
export const VUELTA = 2.748;
export const GOLPES = [0.424, 1.256, 1.671] as const;
export type Timbre = 'grave' | 'abierto' | 'seco';
const voces: Timbre[] = ['grave', 'abierto', 'seco'];
export function toqueDelPozo(t: number, dt: number) {
  const fase = t % VUELTA;
  let golpe: Timbre | undefined;
  let gesto = 0,
    luz = 0;
  for (const [i, punto] of GOLPES.entries()) {
    const d = fase - punto;
    // Un golpe pertenece a (t-dt,t]. Si cae entre dos fotogramas
    // mostramos el contacto entero en el mismo cuadro que el sonido.
    const cruce = dt > 0 && d >= -1e-9 && d < dt - 1e-9;
    if (cruce) golpe = voces[i];
    gesto = Math.max(gesto, cruce ? 1 : Math.max(0, 1 - Math.abs(d) * 4.88) ** 0.673);
    if (cruce || d >= 0) luz = Math.max(luz, cruce ? 1 : Math.max(0, 1 - d * 4.68));
  }
  return { golpe, gesto, luz, fase };
}
