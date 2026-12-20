type Punto = { x: number; z: number };

/** E y el atajo de la ruta deben reconocer el mismo punto al cerrar
 * el texto. En la intersección de dos radios manda la menor distancia. */
export function indiceCercano<T>(
  puntos: readonly T[], x: number, z: number, ubicar: (p: T, i: number) => Punto | undefined,
) {
  let mejor = -1, radio = 1.12;
  for (let i = 0; i < puntos.length; i++) {
    const p = ubicar(puntos[i], i);
    if (!p) continue;
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < radio) {
      mejor = i;
      radio = d;
    }
  }
  return mejor;
}

const posicion = (p: Punto) => p;
export function paradaCercana(puntos: readonly Punto[], x: number, z: number) {
  return indiceCercano(puntos, x, z, posicion);
}
