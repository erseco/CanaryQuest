import * as T from 'three';
import { type Colada, ANCHO, FONDO } from '../../sistemas/Colada';
import { desmontarPiezas } from '../piezas';
import { patio } from './patio';
import { pano } from './pano';

type Ventana = { x: number; y: number; w: number; h: number };

export function escenaColada() {
  const escena = new T.Scene(), camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
  escena.background = new T.Color('#2a818d');
  const sol = new T.DirectionalLight('#fff0d9', 2.67);
  sol.position.set(-4, 8.3, 2.6);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.mapSize.set(768, 768);
  sol.shadow.normalBias = 0.0043;
  sol.shadow.radius = 1.65;
  Object.assign(sol.shadow.camera, { left: -3.76, right: 3.76, top: 3.76, bottom: -3.76, far: 21 });
  const rebote = new T.DirectionalLight('#ffdda9', 0.721);
  rebote.position.set(1, 2, -4);
  escena.add(camara, sol, sol.target, rebote, new T.HemisphereLight('#fff6ef', '#b4ccff', 1.67));
  const mesa = pano(escena), brisa = patio(escena);
  const rayo = new T.Raycaster(), cursor = new T.Vector2();
  let tiempo = 0, ultimaSombra = -1, ancho = 1, alto = 1;

  function pintar(j: Colada, dt: number, w: number, h: number, zona: Ventana, quieto: boolean) {
    ancho = w;
    alto = h;
    if (j.pausado) dt = 0;
    if (!quieto) tiempo += dt;
    mesa.pintar(j, tiempo, dt, quieto);
    brisa(tiempo);
    const escala = Math.min(zona.w / 3.437, zona.h / 4.962);
    camara.left = -zona.x / escala;
    camara.right = (w - zona.x) / escala;
    camara.top = zona.y / escala;
    camara.bottom = (zona.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(0, 13.923, 8.002);
    camara.lookAt(0, 0.905, 0.209);
    camara.updateMatrixWorld();
    if (quieto || tiempo - ultimaSombra > 0.055) {
      sol.shadow.needsUpdate = true;
      ultimaSombra = tiempo;
    }
  }

  return {
    escena, camara, pintar,
    tocar(x: number, y: number) {
      cursor.set(2 * x / ancho - 1, 1 - 2 * y / alto);
      rayo.setFromCamera(cursor, camara);
      const uv = rayo.intersectObject(mesa.tela, false)[0]?.uv;
      if (uv) return { x: (2 * uv.x - 1) * ANCHO, z: (1 - 2 * uv.y) * FONDO };
    },
    destruir() {
      mesa.destruir();
      sol.shadow.dispose();
      rebote.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
