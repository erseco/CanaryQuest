import * as T from 'three';
import { type Brega, SALUDO } from '../../../sistemas/Brega';
import { TERRERO } from '../../sitios/joapira-plano';
import { desmontarPiezas } from '../../piezas';
import { pareja } from './pareja';
import { arena } from './arena';
import { grada } from './grada';

export interface Terrero {
  escena: T.Scene;
  sol: T.DirectionalLight;
  viajero: T.Group;
  perro?: T.Group;
  gato?: T.Group;
  noche: number;
}
export interface Marco {
  x: number;
  y: number;
  w: number;
  h: number;
}
const { sin, cos, hypot, min, max } = Math;
const { lerp, smoothstep } = T.MathUtils;
const RUMBO = 1.285;
const ALTO = 0.043;

/** Se juega en el terrero del paseo. La cámara mira desde la valla
 * hacia la media luna de gradas. El árbitro queda al fondo. */
export function montarBrega(mundo: Terrero) {
  const { escena, viajero, sol, perro, gato } = mundo;
  const grupo = new T.Group();
  grupo.position.set(TERRERO.x, ALTO, TERRERO.z);
  grupo.rotation.y = RUMBO;
  const equipo = pareja(),
    suelo = arena();
  const publico = grada(grupo);
  const relleno = new T.DirectionalLight('#fff1dd', 1.112 + 1.543 * mundo.noche);
  relleno.position.set(1.13, 3.911, 4.118);
  grupo.add(relleno, relleno.target, equipo.grupo, suelo.grupo);
  escena.add(grupo);
  const ver = viajero.visible,
    conPerro = perro?.visible,
    conGato = gato?.visible;
  viajero.visible = false;
  if (perro) perro.visible = false;
  if (gato) gato.visible = false;
  sol.shadow.needsUpdate = true;
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 37);
  const centro = new T.Vector3(),
    eje = new T.Vector3(0, 1, 0);
  let px = 0,
    py = 0,
    k = 1;
  function presentar(j: Brega, w: number, h: number, m: Marco) {
    equipo.posar(j);
    publico(j);
    suelo.presentar(j);
    const inic = 1 - smoothstep(j.saludo, 1.381, SALUDO - 0.098);
    const socorro = smoothstep(j.ayuda, 0.06, 0.57) * (1 - smoothstep(j.ayuda, 1.326, 1.75));
    const salida = smoothstep(j.salida, 0.052, 0.918);
    const plano = max(socorro, salida);
    const cerca = max(inic, plano);
    // Al acercarse a la valla se mira por encima del pasamanos. Conserva
    // el mismo eje de pantalla tanto al volver al centro como al jugar.
    const antepecho = smoothstep(j.pareja.z, 0.39, 2.48);
    const picado = lerp(0.865, 0.32, cerca) + plano * (0.085 + 0.378 * antepecho);
    const tamX = lerp(7.633, 3.032, cerca) + inic * 1.217;
    const tamY = lerp(6.833, 2.411, cerca) + inic * 1.251;
    const y = lerp(0.707, 0.886, cerca) + inic * 0.239;
    centro
      .set(j.pareja.x * cerca, y, j.pareja.z * cerca - inic * 0.772)
      .applyAxisAngle(eje, RUMBO)
      .add(grupo.position);
    const d = 16.73;
    camara.position.set(sin(RUMBO) * d * cos(picado), d * sin(picado), cos(RUMBO) * d * cos(picado)).add(centro);
    camara.lookAt(centro);
    k = max(0.001, min(m.w / tamX, m.h / tamY));
    px = m.x;
    py = m.y;
    camara.left = -px / k;
    camara.right = (w - px) / k;
    camara.top = py / k;
    camara.bottom = (py - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  function tocar(j: Brega, x: number, y: number) {
    if (!j.juega || j.apoyo || j.guiada || !k) return;
    const u = (x - px) / k;
    const v = ((y - py) / k - 0.707 * cos(0.865) + 0.019 * cos(0.865)) / sin(0.865);
    // Área táctil mínima de 44 px incluso en horizontal y pantallas bajas.
    if (hypot(u - j.huella.x, (v - j.huella.z) * sin(0.865)) <= max(0.497, 22 / k)) j.tocar(j.huella.x, j.huella.z);
    else j.tocar(u, v);
  }
  function cerrar() {
    grupo.removeFromParent();
    desmontarPiezas(grupo);
    viajero.visible = ver;
    if (perro) perro.visible = !!conPerro;
    if (gato) gato.visible = !!conGato;
    sol.shadow.needsUpdate = true;
  }
  return { camara, presentar, tocar, reiniciar: suelo.reiniciar, cerrar };
}
