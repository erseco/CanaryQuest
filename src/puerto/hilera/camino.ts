import { alturaPaseo } from '../paseo';

type Hito = [number, number, number];
type Nodo = { x: number; z: number; d: number };
const distancia = (a: Hito, b: Hito) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Camino de las figuras de madera por los mismos rellanos y rampas
 * del paseo. A cada lado de un recodo se reserva un tramo para girar.
 * La cola de la hilera pisa la traza de la cabeza unos pasos después. */
function redondear(puntos: Hito[]) {
  const camino: Nodo[] = [];
  function anadir(x: number, z: number) {
    const p = camino.at(-1);
    const d = p ? p.d + Math.hypot(x - p.x, z - p.z) : 0;
    camino.push({ x, z, d });
  }
  puntos.forEach(([x, z, radio], i) => {
    if (!radio) return anadir(x, z);
    const a = puntos[i - 1], b = puntos[i + 1];
    const antes = radio / distancia(puntos[i], a), luego = radio / distancia(puntos[i], b);
    for (let k = 0; k <= 32; k++) {
      const t = k / 32, v = (1 - t) ** 2 * antes, u = t * t * luego;
      anadir(x + (a[0] - x) * v + (b[0] - x) * u, z + (a[1] - z) * v + (b[1] - z) * u);
    }
  });
  return camino;
}

const via = redondear([
  [53, -0.371, 0], [47.184, -0.437, 1.57], [42.6, -1.244, 1.91],
  [34.639, -1.141, 2.691], [34.639, 5.651, 2.76],
  [19.306, 5.651, 2.74], [19.306, -0.445, 2.671],
  [12.4, -0.445, 2.61], [8.14, 0.483, 1.142],
  [-4.33, 0.446, 2.141], [-7.984, -2.691, 1.93], [-8.099, -11.2, 0],
]);
const hacia = (a: Nodo, b: Nodo) => Math.atan2(b.z - a.z, b.x - a.x);
const rumbos = via.map((p, i) => {
  const antes = i ? hacia(via[i - 1], p) : hacia(p, via[i + 1]);
  const luego = i + 1 < via.length ? hacia(p, via[i + 1]) : antes;
  return { x: 0.5 * (Math.cos(antes) + Math.cos(luego)), z: 0.5 * (Math.sin(antes) + Math.sin(luego)) };
});
const margen = 6.01;
export const RECORRIDO = via.at(-1)!.d - margen - 5.416;
export const suelo = (x: number, z: number) => alturaPaseo(x, z, 'orchilla');

/** d en metros desde la primera figura. Lateral positivo a su derecha. */
export function huella(d: number, lado = 0) {
  d = Math.min(via.at(-1)!.d, Math.max(0, d + margen));
  let i = 0, j = via.length - 1;
  while (j > i + 1) {
    const k = (i + j) >> 1;
    if (via[k].d > d) j = k;
    else i = k;
  }
  const a = via[i], b = via[j];
  const t = (d - a.d) / (b.d - a.d);
  const u = (1 - t) * rumbos[i].x + t * rumbos[j].x;
  const v = (1 - t) * rumbos[i].z + t * rumbos[j].z;
  const r = Math.hypot(u, v), dx = u / r, dz = v / r;
  const x = a.x + t * (b.x - a.x) - dz * lado, z = a.z + t * (b.z - a.z) + dx * lado;
  return { x, y: suelo(x, z), z, dx, dz };
}
