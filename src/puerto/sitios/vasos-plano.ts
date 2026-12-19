export type Punto = [number, number];
type Rect = [number, number, number, number];

export const nivelDelVaso = (borde: number, indice: number) => borde - (indice === 2 ? 0.055 : 0.13);

/** Cada horizontal corta un solo tramo de agua en la envolvente de cada vaso.
 * Incluye los extremos de cada arista dentro de la franja, también en
 * los vértices. Tomar solo la sección central dejaba pisar las esquinas. */
export function franjas(vaso: Punto[]): Rect[] {
  const zs = vaso.map(([, z]) => z);
  const rects: Rect[] = [];
  const fin = Math.max(...zs), paso = 0.21, borde = 0.065;
  for (let z = Math.min(...zs); z < fin; z += paso) {
    const hasta = Math.min(z + paso, fin);
    let oeste = Infinity, este = -Infinity;
    vaso.forEach(([x0, z0], i) => {
      const [x1, z1] = vaso[(i + 1) % vaso.length];
      if (Math.max(z0, z1) < z || Math.min(z0, z1) > hasta) return;
      const corte = (h: number) => x0 + Math.min(1, Math.max(0, (h - z0) / (z1 - z0))) * (x1 - x0);
      const a = z0 === z1 ? x0 : corte(z), b = z0 === z1 ? x1 : corte(hasta);
      oeste = Math.min(oeste, a, b);
      este = Math.max(este, a, b);
    });
    rects.push([oeste - borde, z - borde, este + borde, hasta + borde]);
  }
  return rects;
}

/** Dos golpes de ola de distinta intensidad separados por una breve resaca.
 * El oleaje es ambiental, no simula la tabla local de mareas. */
export function pulsoMar(t: number) {
  const fase = ((t % 12) + 12) % 12;
  const cresta = (p: number, d: number) => p <= 0 || p >= d ? 0 : Math.sin(Math.PI * p / d) ** 2;
  return cresta(fase - 1, 2.82) + 0.6 * cresta(fase - 5.38, 2.4);
}
