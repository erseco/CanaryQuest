export type Planta = { x: number; z: number };
export type Punto = Planta & { y: number };
export const PISOS = [0, 0.756, 1.514];
export const ORILLA = 3.36,
  MAR = 0,
  CODO = 6.136,
  RAMPA = 12.271;
export const NORTE = -2.564,
  SUR = 2.564;
export const EJES = [13.327, 17.528];
export const GIRO = 0.814;
export const PERIODOS = [5.09, 5.84];
export const PASO = EJES[1] - EJES[0];
export const BOMBAS = [
  { x: MAR, y: PISOS[0], z: 0 },
  { x: CODO, y: PISOS[1], z: NORTE },
];
export const TAJOS = EJES.flatMap((x, k) =>
  [NORTE, SUR].map((z, l) => ({ x: x + 2.251, z, id: 2 * k + l, orilla: x })),
);
export const CORCHOS = [MAR, 2.048, 4.089, CODO, 8.173, 10.22, RAMPA];
export const DISTANCIA = 0.613;
export const ZANJA = 0.737;
const { sin, cos, hypot, min, max, abs, PI } = Math;
export const rango = (n: number, minimo = 0, maximo = 1) => max(minimo, min(maximo, n));
export const suave = (s: number) => {
  const u = rango(s);
  return u * u * (3 - 2 * u);
};
export const distancia = (a: Planta, b: Planta) => hypot(a.x - b.x, a.z - b.z);
export function golpe(t: number, k: number) {
  const ciclo = k ? 2.667 : 3.376;
  return 0.5 + 0.5 * cos((t * 2 * PI) / ciclo + (k ? -0.749 : 0.319));
}
// El tramo central deja una breve parada en cada extremo del recorrido.
// Para ayudar al viajero se interpola la posición dentro de ese tramo,
// sin reproducir en sentido inverso todas las olas que hayan pasado.
export const faseCorcho = (t: number, tramo: number) =>
  rango((0.5 - 0.5 * cos((t * 2 * PI) / PERIODOS[tramo]) - 0.086) / 0.828);
export const relojCorcho = (fase: number, tramo: number) =>
  (PERIODOS[tramo] * Math.acos(1 - 2 * (0.086 + 0.828 * rango(fase)))) / (2 * PI);
// En un extremo del vaivén se sube a la balsa. En el otro se salta a
// la siguiente. La altura sale del propio nivel del agua, también al subir.
export function balsa(indice: number, t: number, altura: number, quieto = false): Punto {
  const tramo = indice <= 3 ? 0 : 1;
  if (indice === 0) return BOMBAS[0];
  if (indice === 3) return BOMBAS[1];
  if (indice === 6) return { x: RAMPA, y: PISOS[2], z: SUR };
  const u = suave(faseCorcho(t, tramo));
  return {
    x: CORCHOS[indice],
    y: altura + 0.131 + (quieto ? 0 : 0.044 * sin(3.616 * t + indice)),
    z: indice === 1 ? 0 : indice === 2 ? NORTE * u : indice === 4 ? NORTE * (1 - u) : SUR * (1 - u),
  };
}
export function cuenca(x: number, z: number) {
  if (x < RAMPA - 0.58 || x > EJES[1] + 0.496 || z < NORTE - 0.242 || z > SUR + 0.242) return false;
  if (EJES.some(a => hypot(a + GIRO - x, z + ZANJA) < 0.661)) return false;
  return abs(z) < 0.41 || EJES.some(a => abs(a - x) < 0.397) || (abs(x - RAMPA) < 0.396 && z >= 0);
}
export function apoyoMasCercano(p: Planta): Planta {
  const opciones = [
    { x: rango(p.x, RAMPA, EJES[1]), z: 0 },
    ...[RAMPA, ...EJES].map(x => ({ x, z: rango(p.z, x === RAMPA ? 0 : NORTE, SUR) })),
  ];
  return opciones.reduce((a, b) => (distancia(a, p) < distancia(b, p) ? a : b));
}
export function entreTajos(a: Planta, b: Planta) {
  const p = apoyoMasCercano(b);
  const fila = (x: number) => [RAMPA, ...EJES].find(i => abs(i - x) < 0.413);
  const i = fila(a.x);
  const camino: Planta[] = [];
  // Alinear la salida con el pasillo antes de rozar la compuerta.
  if (i !== undefined && a.x !== i && (abs(a.z) > 0.031 || i === p.x)) camino.push({ x: i, z: a.z });
  if (i !== p.x) {
    if (abs(a.z) > 0.031) camino.push({ x: i ?? a.x, z: 0 });
    if (abs(p.z) > 0.031) camino.push({ x: p.x, z: 0 });
  }
  camino.push(p);
  return camino.filter((v, k) => distancia(v, camino[k - 1] ?? a) > 0.014);
}
export function desvio(llaves: [number, number]) {
  return llaves[0] === 1 ? 2 + llaves[1] : llaves[0] === 0 ? 0 : 1;
}
export function girar(llaves: [number, number], k: number): [number, number] {
  return k === 0 ? [(llaves[0] + 1) % 3, llaves[1]] : [llaves[0], 1 - llaves[1]];
}
