export type Punto = [number, number];
type Rect = [number, number, number, number];

export const nivelDelVaso = (borde: number, indice: number) => borde - (indice === 2 ? 0.055 : 0.13);

/** Contorno desplazado hacia fuera: el bordillo de un vaso. */
export function ensanchar(contorno: Punto[], d: number): Punto[] {
  let area = 0;
  contorno.forEach(([x0, z0], i) => {
    const [x1, z1] = contorno[(i + 1) % contorno.length];
    area += x0 * z1 - x1 * z0;
  });
  const s = area > 0 ? 1 : -1;
  return contorno.map(([x, z], i) => {
    const [ax, az] = contorno[(i + contorno.length - 1) % contorno.length],
      [bx, bz] = contorno[(i + 1) % contorno.length];
    const n1 = [z - az, ax - x].map((v) => (v * s) / Math.hypot(z - az, ax - x)),
      n2 = [bz - z, x - bx].map((v) => (v * s) / Math.hypot(bz - z, x - bx));
    const nx = n1[0] + n2[0],
      nz = n1[1] + n2[1],
      l = Math.hypot(nx, nz);
    const largo = d / Math.max(0.5, (nx * n1[0] + nz * n1[1]) / l);
    return [x + (nx / l) * largo, z + (nz / l) * largo];
  });
}

export const interiorVaso = (v: Punto[]) => ensanchar(v, -0.053);

/** La losa termina en el labio de la piscina. Las franjas que detienen al
 * viajero son más anchas y no sirven para decidir si el dedo toca el agua. */
export function huecosDeVasos(vasos: Punto[][], cotas: number[]) {
  const contornos = vasos.map(interiorVaso);
  return (x: number, y: number, z: number) => contornos.some((v, i) => {
    if (Math.abs(y - cotas[i]) > 0.001) return false;
    let dentro = false;
    for (let j = 0; j < v.length; j++) {
      const [a, b] = v[j], [u, w] = v[(j + 1) % v.length];
      if (b > z !== w > z && x < a + (z - b) * (u - a) / (w - b)) dentro = !dentro;
    }
    return dentro;
  });
}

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
