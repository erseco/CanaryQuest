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
  } else if (p.motivo === 'ermita') {
    ajustar(0.764 - 0.392 * u, 0.856 - 0.302 * u);
    camara.position.set(x + 7.356 - 8.401 * u, y + 7.145 - 6.36 * u, z + 12.29 - 6.669 * u);
    camara.lookAt(x, y + 0.171 - 0.123 * u, z - 0.957 + 0.853 * u);
  } else if (p.motivo === 'convento') {
    // De la planta entera al arco triunfal, bajando por la abertura
    // de la cubierta para no pasar nunca por el macizo del hastial.
    ajustar(0.482 + 0.111 * u, 0.624 - 0.105 * u);
    camara.position.set(1.471 - 1.183 * u, 32.417 - 28.144 * u, z + 9.716 - 9.95 * u);
    camara.lookAt(x + 0.175, y - 1.029 + 1.164 * u, z + 0.618 - 0.58 * u);
  } else if (p.motivo === 'venera' || p.motivo === 'estrias') {
    const sur = p.motivo === 'estrias';
    ajustar(0.643 + 0.017 * u, 0.393 + (sur ? 0.04 : 0.123) * u);
    camara.position.set(
      x - 3.318 + u * (sur ? 1.53 : 1.562),
      y + 0.369 - 0.311 * u,
      z + (sur ? -0.75 + 0.961 * u : 0.824 - 0.575 * u),
    );
    camara.lookAt(x, y + 0.126 + (sur ? -0.164 : 0.212) * u, z + (sur ? 0.673 * u : 0));
  } else if (p.motivo === 'ventana') {
    ajustar(0.745, 0.837 - 0.197 * u);
    camara.position.set(x + 2.159 - 1.992 * u, y - 1.048 + u * 0.565, z - 5.897 + 2.259 * u);
    camara.lookAt(x, y + 0.112 + 0.413 * u, z);
  } else if (p.motivo === 'vasija') {
    ajustar(0.734, 0.819 + 0.055 * u);
    camara.position.set(x + 4.417 - 2.844 * u, y - 0.47 + u * 0.583, z - 1.87 + u * 1.798);
    camara.lookAt(x, y + 0.057, z - 0.594 + 0.591 * u);
  }
}
