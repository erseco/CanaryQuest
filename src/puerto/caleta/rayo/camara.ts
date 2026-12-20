import * as T from 'three';
import type { Celda, Charco } from '../../../sistemas/RayoDeLaCaleta';

export type Marco = { x: number; y: number; w: number; h: number };
export function visor() {
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
  let escala = 1,
    cx = 0,
    cy = 0,
    vertical = 1,
    frente = 0;
  function mirar(
    w: number,
    h: number,
    m: Marco,
    x: number,
    y: number,
    z: number,
    angulo: number,
    ancho: number,
    alto: number,
  ) {
    escala = Math.max(1, Math.min(m.w / ancho, m.h / alto));
    vertical = Math.sin(angulo);
    frente = Math.cos(angulo);
    cx = m.x - x * escala;
    cy = m.y + (y * frente - z * vertical) * escala;
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(x, y + 29 * vertical, z + 29 * frente);
    camara.lookAt(x, y, z);
    camara.updateMatrixWorld(true);
  }
  function colocar(c: Charco, w: number, h: number, m: Marco, foco: number) {
    const u = T.MathUtils.smootherstep(foco, 0, 0.92);
    const a = T.MathUtils.lerp(1.131, 0.77, T.MathUtils.smoothstep(m.w / Math.max(1, m.h), 1.01, 2.1));
    const mezclar = (a: number, b: number) => a + (b - a) * u;
    mirar(
      w,
      h,
      m,
      mezclar(2.799, c.concha),
      mezclar(0.265, 0.833),
      mezclar(1.263, -1.014),
      mezclar(a, 0.565),
      mezclar(8.748, 2.264),
      mezclar(6.242 * Math.sin(a) + 1.79 * Math.cos(a) + 0.269, 2.063),
    );
  }
  function punto(p: Celda, y = 0) {
    return { x: cx + escala * p.x, y: cy + escala * (p.z * vertical - y * frente) };
  }
  function leer(c: Charco, x: number, y: number) {
    // La lámina y el pie de cada espejo son un mismo destino. El resto
    // de los toques se proyecta en la repisa, sin desplazar la cámara.
    for (const p of c.espejos) {
      const base = punto(p),
        alto = punto(p, 0.797);
      const d = Math.hypot((base.x - x) / escala, (T.MathUtils.clamp(y, alto.y, base.y) - y) / (vertical * escala));
      if (d < 0.465 && base.y - y < 0.85 * vertical * escala) return p;
    }
    return {
      x: Math.floor(0.5 + (x - cx) / escala),
      z: Math.floor(0.5 + (y - cy) / Math.max(1, vertical * escala)),
    };
  }
  return { camara, colocar, mirar, punto, leer };
}
