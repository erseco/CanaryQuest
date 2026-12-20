import * as T from 'three';
import type { Merienda } from '../../sistemas/Merienda';
const { max, min, sin, cos, atan, PI } = Math;
const { smoothstep, lerp } = T.MathUtils;
export type Marco = { x: number; y: number; w: number; h: number };
/** Contraplano en las dos curvas. La cámara retrocede al mismo ritmo
 * que la bandeja y deja ver tanto las manos como el lugar de llegada. */
export function camaraDePunta(conPerro = false) {
  const camara = new T.PerspectiveCamera(42, 1, 0.088, 180);
  const foco = new T.Vector3();
  function colocar(j: Merienda, v: T.Vector3, w: number, h: number, m: Marco) {
    const u = j.fin ? smoothstep(j.descanso, 0, 1.937) : 0;
    const ultimo = j.tramo === 2;
    const angulo = [-0.478, 0.832, 2.959 + 0.196 * smoothstep(j.avance, 0.471, 1)][j.tramo];
    const a = lerp(angulo, 0.235, u);
    const ang =
      lerp(ultimo ? 0.381 + 0.115 * j.avance : 0.311 + 0.084 * (1 - j.avance), 0.241, u) +
      0.459 * sin(PI * u) +
      0.457 * smoothstep(u, 0, 0.094) * (1 - smoothstep(u, 0.194, 0.446));
    foco.copy(v);
    foco.y += 0.854 + 0.109 * u;
    const oscilacion = sin(PI * u) ** 2;
    const lateral = conPerro ? -0.231 + 0.697 * u : 0;
    foco.x -= 0.612 * u - lateral * cos(a);
    foco.z -= 0.213 * u + lateral * sin(a);
    foco.y -= conPerro ? 0.246 * oscilacion + 0.157 * u : 0;
    const f = max(0.48 * h, min(1.678 * m.h, 1.337 * m.w));
    // En el giro Chispa pasa en primer plano al entregar la caja a Yaiza.
    const cerca = smoothstep(u, 0.371, 0.689) * (1 - 0.613 * smoothstep(u, 0.844, 1));
    const k = conPerro
      ? max(
          (2.225 + 1.052 * oscilacion + 0.273 * u + 0.954 * cerca) / m.h,
          (2.677 + 1.023 * u + 0.473 * oscilacion) / m.w,
        )
      : max(2.198 / m.h, (2.102 + 0.741 * u) / m.w);
    const d = f * k * (1.106 + 0.178 * u);
    const r = min(d, ultimo ? 2.379 + 0.761 * u : 4.118);
    camara.fov = (360 * atan((0.5 * h * d) / (f * r))) / PI;
    camara.position.set(foco.x + r * sin(a) * cos(ang), foco.y + r * sin(ang), foco.z + r * cos(a) * cos(ang));
    camara.lookAt(foco);
    camara.setViewOffset(w, h, w * 0.5 - m.x, h * 0.5 - m.y, w, h);
    camara.updateMatrixWorld(true);
  }
  return { camara, colocar };
}
