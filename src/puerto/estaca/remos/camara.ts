import * as T from 'three';
import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import { ESCALAS } from '../../../sistemas/Flete';
export type Marco = { x: number; y: number; w: number; h: number };
const { lerp, smoothstep: suave } = T.MathUtils;
/** Para bogar se deja ver el siguiente bajo. Al ir a lanzar, el noray
 * y la borda comparten el centro. El eje este-oeste no cambia al girar. */
export function seguirLancha() {
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 178);
  let px = 1,
    x = 0,
    cx = 0;
  function mirar(j: LanchaCaletera, w: number, h: number, m: Marco) {
    const esc = ESCALAS[j.fase === 'descanso' ? j.tramo - 1 : j.tramo];
    const alto = Math.max(1, m.h),
      ancho = Math.max(1, m.w);
    const salir = j.entregas ? suave(j.s - ESCALAS[j.entregas - 1].s, 0, 3.83) : 1;
    const cerca = (1 - suave(esc.s - j.s, 0, 4.646)) * (1 - suave(Math.abs(esc.x - j.x), 0.631, 2.97));
    const historia = j.final ? 1 : j.tramo === 2 && j.fase === 'izar' ? suave(j.carga, 0.178, 0.962) : 0;
    const ultimo = j.fase === 'descanso' ? 1 : 0;
    const previo = j.entregas ? ESCALAS[j.entregas - 1] : esc;
    const soltar = (1 - salir) * (1 - suave(Math.abs(previo.x - j.x), 0.291, 2.474));
    const atado = j.final ? 1 : j.reducido ? 0 : Math.max(cerca, soltar, ultimo);
    const a = j.fase !== 'descanso' && j.entregas && !cerca ? previo : esc;
    const medio = a.x * 0.533 + a.cabo * 0.467;
    const escala = Math.min(ancho / 13.761, alto / 9.979);
    const tiro = Math.min(ancho / 8.71, alto / 6.557);
    const postal = Math.min(ancho / 19.42, alto / 10.42);
    px = Math.max(1, lerp(lerp(escala, tiro, atado), postal, historia));
    cx = m.x;
    const perfil = suave(ancho / alto, 1.334, 2.788);
    const angulo = lerp(lerp(0.947 - 0.196 * perfil, 0.691, atado), 0.449, historia);
    x = lerp(lerp(0, medio, atado), -4.113, historia);
    const y = lerp(lerp(0.117, 0.762, atado), 1.291, historia);
    const z = -j.s - lerp(lerp(2.694, 1.069, atado), 3.892, historia);
    camara.left = -cx / px;
    camara.right = (w - cx) / px;
    camara.top = m.y / px;
    camara.bottom = (m.y - h) / px;
    camara.updateProjectionMatrix();
    camara.position.set(x, y + 58 * Math.sin(angulo), z + 58 * Math.cos(angulo));
    camara.lookAt(x, y, z);
    camara.updateMatrixWorld(true);
  }
  return { camara, mirar, leer: (clientX: number) => x + (clientX - cx) / px };
}
