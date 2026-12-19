import * as T from 'three';
import type { Hilera } from '../../sistemas/Hilera';
import { ANDAR } from '../marcha';
import type { persona } from '../persona';
import { desmontarPiezas } from '../piezas';
import { sombrasDePaso } from './sombras';
import { camello } from './camello';
import { huella, RECORRIDO } from './camino';

type Ventana = { x: number; y: number; w: number; h: number };
export type Pista = {
  escena: T.Scene;
  sol: T.DirectionalLight;
  viajero: ReturnType<typeof persona>;
  noche: number;
  animar: (dt: number, t: number, camara: T.PerspectiveCamera, quieto: boolean) => void;
};

const { sin, cos, atan2, max, min, PI } = Math;
const { smoothstep, lerp } = T.MathUtils;

function encuadrar(camara: T.PerspectiveCamera, d: number, w: number, h: number, libre: Ventana) {
  const camino = huella(d - 0.794);
  const recodo = smoothstep(d, 6, 15) - smoothstep(d, 17, 26);
  const curva = smoothstep(d, 25, 34) - smoothstep(d, 37, 45);
  const llegada = smoothstep(d, RECORRIDO - 11, RECORRIDO);
  const angulo = -0.472 + 1.286 * recodo - 0.642 * curva - 0.518 * llegada;
  const picado = 0.354 + 0.127 * (recodo + curva) + 0.043 * llegada;
  const radio = max(h / libre.h * 5.037, h / libre.w * 8.558) / (2 * Math.tan(camara.fov * PI / 360));
  const y = camino.y + lerp(1.046, 1.03, llegada);
  const plano = radio * cos(picado);
  camara.setViewOffset(w, h, w / 2 - libre.x, h / 2 - libre.y, w, h);
  camara.position.set(camino.x + plano * sin(angulo), y + radio * sin(picado), camino.z + plano * cos(angulo));
  camara.lookAt(camino.x, y, camino.z);
  camara.updateMatrixWorld();
}

/** Se recorre la propia escena exterior con otra cámara. Al cerrar se
 * retiran solo las tallas y se devuelve al viajero al punto de partida. */
export function escenaHilera({ escena, sol, viajero, noche, animar }: Pista) {
  const camara = new T.PerspectiveCamera(36, 1, 0.16, 198);
  const inicial = viajero.position.clone(), giro = viajero.rotation.y;
  const figuras = new T.Group(), sombraDePaso = sombrasDePaso(figuras);
  const guia = camello(true, sombraDePaso), segundo = camello(false, sombraDePaso);
  const luz = new T.HemisphereLight('#fff0c9', '#facbb1', 0.683 + noche * 1.184);
  figuras.add(guia.raiz, segundo.raiz, luz);
  escena.add(figuras);
  let t = 0, sombra = -1;
  function pintar(j: Hilera, dt: number, w: number, h: number, libre: Ventana) {
    const quieto = j.tranquilo || j.pausado;
    if (!quieto) t += dt;
    const d = j.d;
    guia.mover(d, t, j.inclinacion, j.peso, j.tranquilo);
    segundo.mover(d - 3.466, t, 0.782 * j.inclinacion, j.peso, j.tranquilo);
    const p = huella(d + 2.564);
    sombraDePaso(p.x, p.z, 0, 0.941, 0.843);
    viajero.position.set(p.x, p.y, p.z);
    viajero.rotation.y = atan2(p.dx, p.dz);
    viajero.caminar(d * 3.77, min(0.48, 0.48 * j.velocidad / ANDAR), 0, j.tranquilo ? 0 : t);
    encuadrar(camara, d, w, h, libre);
    if (quieto || t - sombra >= 0.066 || !j.enMarcha && sol.shadow.needsUpdate) {
      sol.shadow.needsUpdate = true;
      sombra = t;
    }
    animar(quieto ? 0 : dt, t, camara, j.tranquilo);
  }

  return {
    camara, pintar,
    destruir() {
      escena.remove(figuras);
      desmontarPiezas(figuras);
      viajero.position.copy(inicial);
      viajero.rotation.y = giro;
      viajero.caminar(0, 0);
      sol.shadow.needsUpdate = true;
    },
  };
}
