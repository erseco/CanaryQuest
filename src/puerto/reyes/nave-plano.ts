type Punto = { x: number; z: number };
export const UMBRAL_REYES = { x: 0, z: 1.602 };
// La nave tiene 14,10 m de largo entre el umbral y el arco. Dos
// peldaños salvan los veinte centímetros que la separan de la capilla.
export const PORTON = 3.176,
  TRIUNFO = PORTON - 14.1,
  FONDO = TRIUNFO - 4.8;
export const FILAS = Array.from({ length: 10 }, (_, i) => 0.963 - i * 0.987);
export const BANCOS = { x: 1.624, z: (FILAS[0] + FILAS[9]) / 2, ancho: 1.437, fondo: 9.487, lado: -0.906, hasta: 1.675 };
export const ESCALONES = [TRIUNFO, TRIUNFO - 0.394];
export const PIEZAS_REYES = [
  { x: -0.39, z: 1.978, cx: -1.532, cz: 1.173 },
  { x: -0.298, z: -8.947, cx: -2.174, cz: TRIUNFO },
  { x: -1.226, z: -11.832, cx: -2.44, cz: -12.928 },
  { x: 0.683, z: -12.117, cx: 1.405, cz: -15.184 },
  { x: 0.168, z: -12.234, cx: 0, cz: -15.128 },
  { x: -0.325, z: -12.282, cx: 0, cz: -15.067 },
] as const;
const delante = FILAS[9] - 0.835,
  detras = BANCOS.hasta;
const limite = (z: number) => (z < TRIUNFO + 0.58 ? 1.708 : 2.037);
export function sueloReyes(x: number, z: number) {
  return z >= -12.412 && z <= 2.8 && Math.abs(x) <= limite(z) && (Math.abs(x) <= 0.562 || z <= delante || z >= detras);
}
export function peldaños(z: number) {
  const paso = (a: number) => Math.max(0, Math.min(1, 0.5 + (a - z) * 5.31));
  return 0.1 * (paso(ESCALONES[0]) + paso(ESCALONES[1]));
}
export function rutaReyes(a: Punto, b: Punto): Punto[] {
  if (!sueloReyes(a.x, a.z) || !sueloReyes(b.x, b.z)) return [];
  // A los pies de la nave y junto al arco se puede cruzar de lado
  // a lado. El vano se estrecha entre las dos medias columnas.
  if (
    Math.min(a.z, b.z) >= detras ||
    (Math.max(a.z, b.z) <= delante &&
      (Math.min(a.z, b.z) >= TRIUNFO + 0.58 || Math.max(Math.abs(a.x), Math.abs(b.x)) <= 1.708))
  )
    return [b];
  if (Math.max(Math.abs(a.x), Math.abs(b.x)) <= 0.562) return [b];
  const x = Math.abs(a.x) <= 0.562 ? a.x : Math.abs(b.x) <= 0.562 ? b.x : 0;
  const ruta: Punto[] = [];
  if (a.x !== x) ruta.push({ x, z: a.z });
  if (b.x !== x) ruta.push({ x, z: b.z });
  ruta.push(b);
  return ruta;
}
