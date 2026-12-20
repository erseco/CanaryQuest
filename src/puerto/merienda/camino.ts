import { CALLES, type Merienda } from '../../sistemas/Merienda';

/** Misma cota que MUELLE. La cámara cambia de hombro al girar.
 * La derecha de la pantalla sigue siendo el lado bajo de la bandeja
 * cuando el desplazamiento de la caja es positivo. */
const inicio = { x: 66.14, z: 8.315 };
const z = inicio.z + CALLES[0].largo,
  x = inicio.x + CALLES[1].largo;
export function posicionReparto(j: Pick<Merienda, 'tramo' | 'distancia'>) {
  const d = j.distancia;
  if (!j.tramo) return { x: inicio.x, z: inicio.z + d, rumbo: 0 };
  if (j.tramo === 1) return { x: inicio.x + d, z, rumbo: Math.PI * 0.5 };
  const u = d / CALLES[2].largo;
  return {
    x: x - 0.684 * u * u * (3 - 2 * u),
    z: z - d,
    rumbo: Math.PI + Math.atan((0.684 * 6 * u * (1 - u)) / CALLES[2].largo),
  };
}
