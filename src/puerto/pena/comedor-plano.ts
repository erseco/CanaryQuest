/** Se entra desde el porche alto. El eje de la escalera apunta a
 * la cristalera, a la misma cota que la terraza del paseo. */
type Punto = { x: number; z: number };
type Punto3 = Punto & { y: number };
export const PUERTA_PENA = { x: 11.264, z: 0 };
export const ESCALERA = { inicio: 1.167, huella: 0.316, salto: 0.156, n: 21 };
export const RELLANO = ESCALERA.inicio - ESCALERA.huella * ESCALERA.n;
export const PORCHE = ESCALERA.salto * ESCALERA.n;
export const BARRA = { x: 6.049, z: -8.664, ancho: 5.174, fondo: 1.227, lado: -1.246, hasta: RELLANO };
export const MESAS = [
  { x: -0.121, z: 1.367, cx: -1.977, cz: 0.593 },
  { x: 0.336, z: -3.671, cx: 1.721, cz: -4.528 },
  { x: -2.389, z: -6.781, cx: -3.089, cz: -8.863 },
  { x: -1.876, z: -11.445, cx: -4.284, cz: -11.483 },
  { x: 0.121, z: -12.867, cx: 0, cz: -14.34 },
  { x: 5.614, z: -6.491, cx: 5.743, cz: -8.473 },
] as const;
const cruces = [-12.016, -9.431, -7.393, -5.873];
function limite(x: number, z: number) {
  // Entre el pilar retrasado y el pasillo cabe acercarse de lado
  // a la tabla que sostiene las tazas.
  if (x > 0 && z >= -9.431 && z < -7.393) return BARRA.x - BARRA.ancho / 2 - 0.427;
  return z < -12.016 ? 1.82 : z < -7.393 ? 2.135 : z <= -5.873 ? 7.163 : 0.893;
}
export function sueloComedor(x: number, z: number) {
  return z >= -13.311 && z <= 2.8 && Math.abs(x) <= limite(x, z);
}
export function escalera(z: number) {
  return Math.max(0, Math.min(PORCHE, ((z - RELLANO) * ESCALERA.salto) / ESCALERA.huella));
}
/** Un toque en un peldaño y otro en la misma baldosa del salón deben
 * llegar al mismo sitio desde cualquier altura de cámara. */
export function proyectarComedor(origen: Punto3, direccion: Punto3) {
  let mejor = Infinity,
    punto: Punto | undefined;
  const plano = (pendiente: number, base: number, min: number, max: number) => {
    const divisor = direccion.y - direccion.z * pendiente;
    if (divisor >= -1e-8) return;
    const t = (base + origen.z * pendiente - origen.y) / divisor;
    if (t < 0 || t >= mejor) return;
    const x = origen.x + direccion.x * t,
      z = origen.z + direccion.z * t;
    if (z < min - 1e-7 || z > max + 1e-7 || !sueloComedor(x, z)) return;
    punto = { x, z };
    mejor = t;
  };
  const inclinacion = ESCALERA.salto / ESCALERA.huella;
  plano(0, 0, -13.311, RELLANO);
  plano(inclinacion, -RELLANO * inclinacion, RELLANO, ESCALERA.inicio);
  plano(0, PORCHE, ESCALERA.inicio, 2.8);
  return punto;
}
function recto(a: Punto, b: Punto) {
  if (a.z === b.z) return true;
  for (const z of cruces) {
    if (z < Math.min(a.z, b.z) || z > Math.max(a.z, b.z)) continue;
    const x = a.x + ((b.x - a.x) * (z - a.z)) / (b.z - a.z);
    const paso = Math.min(limite(x, z - 1e-6), limite(x, z + 1e-6));
    if (Math.abs(x) > paso - 0.029) return false;
  }
  return true;
}
export function rutaComedor(a: Punto, b: Punto): Punto[] {
  if (!sueloComedor(a.x, a.z) || !sueloComedor(b.x, b.z)) return [];
  if (recto(a, b)) return [b];
  // Moverse primero hacia el eje libre cuando hay que rodear un
  // pilar o pasar del salón a la escalera.
  const pasos: Punto[] = [];
  if (a.x !== 0) pasos.push({ x: 0, z: a.z });
  if (b.x !== 0) pasos.push({ x: 0, z: b.z });
  pasos.push(b);
  return pasos;
}
