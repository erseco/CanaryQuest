import * as T from 'three';
import type { Rincon } from '../../data/pueblos';

/** El primer encuadre da contexto. Desde el segundo se distinguen los
 * arcos de las puertas, el ojo del puente y las dos caras de la hoja. */
export function mirarVega(
  camara: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  angulo: number,
  distancia: number,
) {
  const u = T.MathUtils.smoothstep(angulo, 0, 1);
  const { x, y, z } = p;
  const ajustar = (vertical: number, apaisado: number) => {
    const zoom = Math.min(camara.aspect * vertical, apaisado) * T.MathUtils.clamp(distancia, 0.79, 1.173);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
  };
  if (p.motivo === 'gavia') {
    ajustar(0.61, 0.811 + 0.037 * u);
    camara.position.set(x + 8.41 + 0.812 * u, y + 10.824 + 1.661 * u, z + 7.358 - 5.672 * u);
    camara.lookAt(x - 3.102, y + 0.19, z + 0.263 + 0.461 * u);
  } else if (p.motivo === 'puente') {
    ajustar(0.617, 0.751);
    camara.position.set(x + 3.821 - 3.641 * u, y + 5.846 - 4.976 * u, z + 10.231 - 3.438 * u);
    camara.lookAt(x, y - 0.087, z);
  } else if (p.motivo === 'olivo') {
    ajustar(0.578, 0.863 + 0.098 * u);
    camara.position.set(x + 1.882 - 1.29 * u, y + 1.91 - 1.313 * u, z + 5.433 - 2.051 * u);
    camara.lookAt(x + 0.55 * u, y + 0.27 * u, z + 1.512 * u);
  } else {
    ajustar(0.764 - 0.392 * u, 0.856 - 0.302 * u);
    camara.position.set(x + 7.356 - 8.401 * u, y + 7.145 - 6.36 * u, z + 12.29 - 6.669 * u);
    camara.lookAt(x, y + 0.171 - 0.123 * u, z - 0.957 + 0.853 * u);
  }
}
