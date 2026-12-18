import type { Punto } from '../data/islas';

const RUMBO = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];

/**
 * Basta tocar el marcador una vez. Se camina en línea recta por tierra,
 * siguiendo los cabos si la recta atraviesa el mar. Los cortes de cada
 * fila se calculan solo al visitarla y sirven para toda la estancia.
 */
export function caminosDeIsla(costa: readonly Punto[]) {
  const cortes = new Map<number, number[]>();
  function tierra(x: number, y: number) {
    const fila = Math.round(y);
    let cruces = cortes.get(fila);
    if (!cruces) {
      cruces = [];
      let a = costa[costa.length - 1];
      for (const b of costa) {
        if ((a.y > fila) !== (b.y > fila))
          cruces.push(a.x + (fila - a.y) * (b.x - a.x) / (b.y - a.y));
        a = b;
      }
      cruces.sort((u, v) => u - v);
      cortes.set(fila, cruces);
    }
    for (let k = 0; k < cruces.length; k += 2)
      if (x >= cruces[k] && x < cruces[k + 1]) return true;
    return false;
  }

  // Dejar sitio a ambos lados para que el personaje pueda redondear las
  // esquinas. En la salida y en la meta puede estar al mismo borde del agua.
  function libre(a: Punto, b: Punto) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const n = Math.ceil(Math.hypot(dx, dy) / 4);
    for (let i = 1; i < n; i++) {
      const x = a.x + dx * i / n, y = a.y + dy * i / n;
      const r = Math.min(9, i * 1.5, (n - i) * 1.5);
      if (!tierra(x, y) || !tierra(x + r, y) || !tierra(x - r, y)
        || !tierra(x, y + r) || !tierra(x, y - r)) return false;
    }
    return true;
  }

  const xs = costa.map(p => p.x), ys = costa.map(p => p.y);
  const izq = Math.min(...xs), arriba = Math.min(...ys), der = Math.max(...xs), abajo = Math.max(...ys);
  function rodear(desde: Punto, hasta: Punto, paso: number): Punto[] {
    const x0 = Math.floor(izq / paso) - 1, y0 = Math.floor(arriba / paso) - 1;
    const ancho = Math.ceil(der / paso) - x0 + 2, alto = Math.ceil(abajo / paso) - y0 + 2;
    const vistos = new Uint8Array(ancho * alto);
    const cola = [desde], padre = [-1];
    let fin = -1;
    for (let i = 0; i < cola.length; i++) {
      const p = cola[i];
      if (Math.hypot(p.x - hasta.x, p.y - hasta.y) < paso * 3 && libre(p, hasta)) {
        fin = i;
        break;
      }
      const u = Math.round(p.x / paso), v = Math.round(p.y / paso);
      for (const [dx, dy] of RUMBO) {
        const indice = (v + dy - y0) * ancho + u + dx - x0;
        if (vistos[indice]) continue;
        const x = (u + dx) * paso, y = (v + dy) * paso;
        if (!tierra(x, y)) {
          vistos[indice] = 1;
          continue;
        }
        if (!libre(p, { x, y })) continue;
        vistos[indice] = 1;
        cola.push({ x, y });
        padre.push(i);
      }
    }
    if (fin < 0) return [];

    // Conservar solo los cambios de dirección que la costa exige.
    const pasos = [hasta];
    for (let j = fin; j > 0; j = padre[j]) pasos.push(cola[j]);
    const ruta: Punto[] = [];
    let ancla = desde;
    for (let k = pasos.length - 1; k >= 0; k--) {
      while (k > 0 && libre(ancla, pasos[k - 1])) k--;
      ancla = pasos[k];
      ruta.push(ancla);
    }
    return ruta;
  }
  return (desde: Punto, hasta: Punto): Punto[] => {
    if (!tierra(hasta.x, hasta.y)) return [];
    if (libre(desde, hasta)) return [hasta];
    const camino = rodear(desde, hasta, 16);
    // Algunos muelles de Las Palmas son más estrechos que una celda.
    return camino.length ? camino : rodear(desde, hasta, 10);
  };
}
