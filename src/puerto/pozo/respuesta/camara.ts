import * as T from 'three';
export type Marco = { x: number; y: number; w: number; h: number };
export function ojoDelPatio() {
  const camara = new T.OrthographicCamera(-2, 2, 2, -2, 0.04, 83);
  camara.position.set(0, 3.051, 7.44);
  camara.lookAt(0, 1.036, 0);
  const rayo = new T.Raycaster(),
    p = new T.Vector2();
  /** Para tocar el centro o el borde se proyecta en la membrana,
   * no en el rectángulo que contiene la maqueta. */
  function punto(x: number, y: number, w: number, h: number, parche: T.Group) {
    if (!w || !h) return;
    p.set((2 * x) / w - 1, 1 - (2 * y) / h);
    rayo.setFromCamera(p, camara);
    const hit = rayo.intersectObject(parche, true)[0];
    if (!hit) return;
    return parche.worldToLocal(hit.point);
  }
  function medir(w: number, h: number, m: Marco, recuerdo = false) {
    const escala = Math.max(0.001, Math.min(m.w / (recuerdo ? 2.143 : 2.923), m.h / (recuerdo ? 2.133 : 2.637)));
    const y = m.y + (recuerdo ? -0.082 : 0) * escala;
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = y / escala;
    camara.bottom = (y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  return { camara, medir, punto };
}
