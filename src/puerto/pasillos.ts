type Punto = { x: number; z: number };
type Punto3 = Punto & { y: number };
// Intervalo en z, borde izquierdo y borde derecho. Las franjas de la
// fonda y la estación dejan un corredor entre -margen y +margen.
export function pasillo(franjas: number[][], margen: number) {
  function suelo(x: number, z: number) {
    return franjas.some(([a, b, l, r]) => z >= a && z <= b && x >= l && x <= r);
  }
  // Si una jamba corta la diagonal, entrar en el vano antes de cruzarla.
  // Todas las franjas se solapan a lo largo del corredor central.
  function ruta(a: Punto, b: Punto): Punto[] {
    if (!suelo(a.x, a.z) || !suelo(b.x, b.z)) return [];
    if (a.z === b.z) return [b];
    const dx = (b.x - a.x) / (b.z - a.z);
    const lineal = franjas.every(([z0, z1, l, r]) => {
      const ini = Math.max(z0, Math.min(a.z, b.z)),
        fin = Math.min(z1, Math.max(a.z, b.z));
      if (fin <= ini) return true;
      const x0 = a.x + dx * (ini - a.z),
        x1 = a.x + dx * (fin - a.z);
      return Math.min(x0, x1) >= l - 1e-8 && Math.max(x0, x1) <= r + 1e-8;
    });
    if (lineal) return [b];
    const pasos: Punto[] = [];
    const eje = Math.max(-margen, Math.min(margen, (a.x + b.x) * 0.5));
    if (a.x !== eje) pasos.push({ x: eje, z: a.z });
    if (b.x !== eje) pasos.push({ x: eje, z: b.z });
    pasos.push(b);
    return pasos;
  }

  return { suelo, ruta };
}

/** Un toque en un peldaño y otro en la misma baldosa del salón deben
 * llegar al mismo sitio desde cualquier altura de cámara. */
export function proyectarPasillo(
  origen: Punto3,
  direccion: Punto3,
  suelo: (x: number, z: number) => boolean,
  inicio: number,
  fin: number,
  desde: number,
  hasta: number,
) {
  let mejor = Infinity,
    punto: Punto | undefined;
  const plano = (pendiente: number, base: number, min: number, max: number) => {
    const divisor = direccion.y - direccion.z * pendiente;
    if (divisor >= -1e-8) return;
    const t = (base + origen.z * pendiente - origen.y) / divisor;
    if (t < 0 || t >= mejor) return;
    const x = origen.x + direccion.x * t,
      z = origen.z + direccion.z * t;
    if (z < min - 1e-7 || z > max + 1e-7 || !suelo(x, z)) return;
    punto = { x, z };
    mejor = t;
  };
  const m = (hasta - desde) / (fin - inicio);
  plano(0, desde, -Infinity, inicio);
  plano(m, desde - inicio * m, inicio, fin);
  plano(0, hasta, fin, Infinity);
  return punto;
}
