/** Recorrido de Bizcocho por el Risco. Solo se guarda la esquina a la
 * que va. La espera y el paso por los rellanos se reconstruyen al entrar. */
export type PuntoGato = { x: number; z: number };
export const REFUGIOS = [
  { x: 14.5, z: -2, espera: { x: 14.5, z: -0.83 } },
  { x: 6.5, z: 9.8, espera: { x: 7.72, z: 9.8 } },
  { x: 5.5, z: 19, espera: { x: 6.72, z: 19 } },
  { x: 5, z: 27.5, espera: { x: 6.22, z: 27.5 } },
  { x: 5, z: 41.8, espera: { x: 5, z: 40.55 } },
];
export const CESTA = { x: 31.96, z: 3.08, espera: { x: 30.72, z: 3.08 } };
export const ULTIMO = REFUGIOS.length - 1;
export const refugioValido = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= ULTIMO;

/** Los tramos pasan por el centro de las calles, también cuando el gato
 * baja de vuelta por las escaleras. Nunca recorta por encima de un muro. */
export function caminoGato(desde: number): PuntoGato[] {
  const salida = REFUGIOS[desde];
  const tramo = desde === 0 ? [] : [{ x: 14.5, z: desde === ULTIMO ? 36.2 : salida.z }];
  if (desde === ULTIMO)
    return [{ x: 5, z: 36.2 }, ...tramo, { x: 14.5, z: 10 }, { x: 30.72, z: 10 }, CESTA.espera, CESTA];
  const siguiente = REFUGIOS[desde + 1];
  return [
    ...tramo,
    { x: 14.5, z: desde + 1 === ULTIMO ? 36.2 : siguiente.z },
    ...(desde + 1 === ULTIMO ? [{ x: 5, z: 36.2 }] : []),
    siguiente,
  ];
}

/** No hay ventana de acierto. En cuanto el viajero deja sitio y se
 * queda quieto un segundo, el gato se asoma y enseña el siguiente giro. */
export function esperarAlGato(confianza: number, distancia: number, avance: number, dt: number) {
  if (distancia > 1.94) return 0;
  if (avance > 0.002) return Math.max(0, confianza - dt * 3);
  return Math.min(1, confianza + dt * 1.08);
}

export function avanzarGato(pos: PuntoGato, camino: PuntoGato[], distancia: number) {
  let giro: number | undefined;
  const inicio = distancia;
  while (camino.length && distancia > 0) {
    const { x, z } = camino[0];
    const dx = x - pos.x,
      dz = z - pos.z;
    const falta = Math.hypot(dx, dz);
    if (falta > 0) giro = Math.atan2(dx, dz);
    if (distancia >= falta) {
      pos.x = x;
      pos.z = z;
      camino.shift();
      distancia -= falta;
    } else {
      pos.x += (dx * distancia) / falta;
      pos.z += (dz * distancia) / falta;
      distancia = 0;
    }
  }
  return { giro, recorrido: inicio - distancia };
}
