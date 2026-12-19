export type PlantaJulan = 0 | 1;
export const TERCIO = (Math.PI * 2) / 3;
export const RADIO_MUESTRA = 0.69;
export function fichaJulan(pasos: number): number {
  return ((pasos % 3) + 3) % 3;
}
/** La mesa gira en sentido opuesto al de las tres vitrinas que soporta.
 * Los pasos conservan la vuelta entera para cruzar de 3 a 1 sin desandar. */
export function posicionMuestra(i: number, giro: number) {
  const a = TERCIO * i - giro;
  return { x: Math.sin(a) * RADIO_MUESTRA, z: Math.cos(a) * RADIO_MUESTRA, giro: a };
}

const trazos = [
  [
    [-0.284, -0.15, -0.02, -0.27],
    [-0.02, -0.27, 0.28, -0.132],
    [0.28, -0.132, 0.128, 0.187],
    [0.128, 0.187, -0.202, 0.184],
    [-0.202, 0.184, -0.284, -0.15],
  ],
  [
    [-0.235, 0.188, -0.142, -0.222],
    [-0.142, -0.222, 0.132, 0.197],
    [0.132, 0.197, 0.238, -0.215],
    [-0.218, -0.044, 0.194, -0.045],
  ],
  [
    [-0.286, -0.127, -0.149, 0.204],
    [-0.15, 0.202, -0.003, -0.2],
    [0.098, 0.214, 0.119, -0.213],
    [0.25, 0.172, 0.285, -0.13],
    [0.101, -0.007, 0.324, 0.016],
  ],
];
/** Tres ejercicios inventados para la mesa de luz. Distancia a cada
 * segmento y perfil redondeado del rebaje, en unidades de la maqueta. */
export function surco(muestra: number, x: number, z: number) {
  let d = 0.038;
  for (const [a, b, c, e] of trazos[fichaJulan(muestra)]) {
    const u = c - a,
      v = e - b;
    const t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v)));
    d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t));
  }
  return 0.0165 * (1 + Math.cos((Math.PI * d) / 0.038));
}
