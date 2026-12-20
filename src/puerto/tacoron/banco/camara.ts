import * as T from 'three';
import { ANCHO_AGUA } from '../../../sistemas/BancoDeGueldes';
export type Marco = { x: number; y: number; w: number; h: number };

/** La calle de agua conserva el eje horizontal del puntero incluso
 * con la cabecera y el pie de distinto tamaño. +s es -z en el mundo. */
export function seguirBanco() {
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
  let escala = 1,
    cx = 0,
    cy = 0,
    alto = 0;
  function colocar(s: number, w: number, h: number, m: Marco) {
    const angulo = T.MathUtils.lerp(1.156, 0.914, T.MathUtils.smoothstep(m.w / Math.max(1, m.h), 1.31, 2.489));
    const vertical = Math.sin(angulo);
    escala = Math.max(1, Math.min(m.w / (2 * ANCHO_AGUA + 1.041), m.h / (7.779 * vertical)));
    cx = m.x;
    cy = m.y;
    alto = escala * vertical;
    camara.left = -cx / escala;
    camara.right = (w - cx) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.updateProjectionMatrix();
    const z = -s - 1.864;
    camara.position.set(0, 0.176 + 49 * vertical, z + 49 * Math.cos(angulo));
    camara.lookAt(0, 0.176, z);
    camara.updateMatrixWorld(true);
  }
  return {
    camara,
    colocar,
    leer: (x: number, y: number) => ({ x: (x - cx) / escala, s: 1.864 + (cy - y) / Math.max(1, alto) }),
  };
}
