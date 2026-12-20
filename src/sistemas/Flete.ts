/** Se guarda una escala al izar la carga, nunca un gesto a medio hacer. */
export const CORREILLO = 'correillo-de-la-estaca';
export const ESCALAS = [
  { x: 2.651, s: 14.83, cabo: 4.439, poste: 1.946 },
  { x: -2.68, s: 31.41, cabo: -4.439, poste: 1.946 },
  { x: 0.436, s: 51.38, cabo: 0.436, poste: 2.839 },
] as const;
export function escalaDelFlete(n: unknown) {
  return typeof n === 'number' && Number.isInteger(n) && n > 0 && n < ESCALAS.length ? n : undefined;
}
