import { pasillo, proyectarPasillo } from '../pasillos';
export const UMBRAL_ESTACION = { x: 17.241, z: -16.139 };
export const BILLETES = { x: 3.149, z: 0.024, ancho: 1.992, fondo: 3.216, lado: -2.284, hasta: 1.647 };
export const PELDANOS = { inicio: -2.265, huella: 0.309, alto: 0.135, total: 14 };
export const PUENTE = PELDANOS.inicio - PELDANOS.total * PELDANOS.huella;
export const CAFETERIA = -10.853;
export const COTA = PELDANOS.alto * PELDANOS.total;
export const MESAS_ESTACION = [
  { x: -1.788, z: 0.441, cx: -3.418, cz: 0.002 },
  { x: 1.561, z: -0.066, cx: BILLETES.x, cz: BILLETES.z },
  { x: 0.688, z: -8.379, cx: 1.717, cz: -8.725 },
  { x: -2.747, z: -12.682, cx: -4.671, cz: -12.872 },
  { x: -0.642, z: -14.885, cx: -0.839, cz: -16.443 },
  { x: 2.556, z: -13.143, cx: 2.915, cz: -15.274 },
] as const;
const { suelo, ruta } = pasillo(
  [
    [-15.418, -13.503, -2.945, 0.851],
    [-13.503, -11.443, -2.945, 3.719],
    [-11.443, CAFETERIA, -1.143, 1.143],
    [CAFETERIA, PUENTE, -1.071, 1.071],
    [PUENTE, PELDANOS.inicio, -1.041, 1.041],
    [PELDANOS.inicio, -1.967, -1.123, 1.123],
    [-1.967, 1.854, -2.284, 1.759],
    [1.854, 2.8, -1.072, 1.072],
  ],
  0.775,
);
export { suelo as sueloEstacion, ruta as rutaEstacion };
export function alturaEstacion(z: number) {
  return Math.max(0, Math.min(COTA, ((PELDANOS.inicio - z) * PELDANOS.alto) / PELDANOS.huella));
}
type Punto3 = { x: number; y: number; z: number };
export function tocarEstacion(origen: Punto3, direccion: Punto3) {
  return proyectarPasillo(origen, direccion, suelo, PUENTE, PELDANOS.inicio, COTA, 0);
}
