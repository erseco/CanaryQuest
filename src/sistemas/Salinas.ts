/** Se guarda lo que ya ha terminado de entrar en cada depósito.
 * La espuma, el vuelo entre corchos y los canales a medio llenar son transitorios. */
export const MOLINO = 'molino-de-punta-grande';
export type Salinas = {
  cruce: number;
  golpes: number;
  secos: number;
  cestos: number;
  llaves: [number, number];
};
export function leerSalinas(dato: unknown): Salinas | undefined {
  if (!dato || typeof dato !== 'object') return;
  const { cruce, golpes, secos, cestos, llaves } = dato as Salinas;
  const entero = (n: number, tope: number) => Number.isInteger(n) && n >= 0 && n <= tope;
  if (!entero(cruce, 2) || !entero(golpes, 2) || (cruce === 2 && golpes !== 0)) return;
  if (!entero(secos, 15) || !entero(cestos, 14) || (cestos & secos) !== cestos || (cruce < 2 && secos !== 0)) return;
  if (!Array.isArray(llaves) || llaves.length !== 2 || !entero(llaves[0], 2) || !entero(llaves[1], 1)) return;
  if (!cruce && !golpes) return;
  return { cruce, golpes, secos, cestos, llaves: [llaves[0], llaves[1]] };
}
