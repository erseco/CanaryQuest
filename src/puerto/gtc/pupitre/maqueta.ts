import * as T from 'three';
import type { EstrellaGuia } from '../../../sistemas/EstrellaGuia';
import { desmontarPiezas } from '../../piezas';
import { banco, grupo } from './piezas';
import { noche, soporte, detector } from './mesa';
import { primario } from './espejo';
import { observar } from './cielo';
import { visor } from './visor';

const { max, min, hypot, sin } = Math;
const { lerp, smoothstep } = T.MathUtils;
type Marco = { x: number; y: number; w: number; h: number };

export function marcoDetector(m: Marco, luz: number) {
  const aspecto = m.w / m.h;
  const alto = aspecto < 0.791;
  const lado = aspecto > 1.31;
  const escala = alto || lado ? 0.782 : 0.567;
  const x = alto ? 0 : lado ? -2.116 : -1.342;
  const y = lado ? 0 : alto ? 2.116 : 1.342;
  const borde = 1.333;
  const izq = max(borde, -x + escala * 1.126);
  const techo = max(borde, y + escala * 1.126);
  const k = max(1, min(m.w / lerp(izq + borde, 2 * borde, luz), m.h / lerp(techo + borde, 2 * borde, luz)));
  return {
    x,
    y,
    escala,
    k,
    px: m.x + 0.5 * k * (izq - borde) * (1 - luz),
    py: m.y + 0.5 * k * (techo - borde) * (1 - luz),
  };
}
export function pupitre(turno: number) {
  const escena = new T.Scene();
  escena.background = new T.Color('#080e22');
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 29);
  camara.position.z = 8;
  const luz = new T.DirectionalLight('#fff0d9', 2.124);
  luz.position.set(-4.52, 6.127, 9.643);
  const mesa = new T.Group();
  escena.add(luz, new T.HemisphereLight('#fff7e8', '#769bb6', 1.928), mesa);
  const o = banco();
  const fondo = noche(mesa);
  const base = soporte(mesa, o);
  const prim = primario(mesa, o);
  const { cuadricula } = detector(mesa, o);
  const juego = grupo(mesa);
  const pintar = visor(juego);
  const cielo = observar(mesa, turno);
  o.cerrar();
  let marco = marcoDetector({ x: 0, y: 0, w: 1, h: 1 }, 0);
  function presentar(j: EstrellaGuia, w: number, h: number, m: Marco, a = 0, b = 0) {
    const t = j.reducido ? 0 : j.t;
    const revelar = smoothstep(j.revelar, 0, 1);
    marco = marcoDetector(m, revelar);
    const { px, py, k, x, y, escala } = marco;
    camara.left = -px / k;
    camara.right = (w - px) / k;
    camara.top = py / k;
    camara.bottom = (py - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    fondo((camara.left + camara.right) * 0.5, (camara.top + camara.bottom) * 0.5, w / k, h / k, t);
    prim.cuerpo.visible = base.visible = revelar < 0.997;
    if (base.visible) {
      const f = 1 - revelar;
      const d = hypot(x, y);
      const u = 1 - 0.347 * revelar;
      prim.cuerpo.position.set(x * u, y * u, 0.088);
      prim.cuerpo.scale.setScalar(escala * f);
      prim.inclinar(j, t);
      base.rotation.z = Math.atan2(y, x);
      base.position.set((1.057 * x) / d, (1.057 * y) / d, 0);
      base.scale.set((d - 0.981 - 0.751 * escala) * f, 0.887 * f, 1);
    }
    juego.visible = cuadricula.visible = !j.completo;
    if (juego.visible) pintar(j, t, k);
    cielo.mostrar(revelar, a + 0.147 * sin(t * 0.422) * (j.reducido ? 0 : 1), b);
  }
  function apuntar(x: number, y: number) {
    return { x: (x - marco.px) / marco.k, y: (marco.py - y) / marco.k };
  }
  return { escena, camara, presentar, apuntar, cerrar: () => desmontarPiezas(escena) };
}
