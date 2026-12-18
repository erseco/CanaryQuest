import * as T from 'three';
import { ANGULO_MARCA, type Reloj } from '../../sistemas/Reloj';
import { desmontarPiezas } from '../piezas';
import { cajaReloj, banco } from './caja';
import { reverso } from './mecanismo';
import { caraReloj } from './esfera';

type Ventana = { x: number; y: number; w: number; h: number };

export function escenaReloj() {
  const escena = new T.Scene(), camara = new T.OrthographicCamera(-1,1,1,-1,0.1,58);
  escena.background = new T.Color('#195565');
  const sol = new T.DirectionalLight('#fff0cb', 2.337);
  sol.position.set(-5.147, 6.37, 8.15);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.mapSize.set(768,768);
  sol.shadow.normalBias = 0.003;
  sol.shadow.radius = 1.4;
  Object.assign(sol.shadow.camera, { left: -4.1, right: 4.1, top: 4.1, bottom: -4.1, far: 23 });
  const rebote = new T.DirectionalLight('#ffe3a3', 0.984);
  rebote.position.set(6,1,-4);
  escena.add(camara, sol, sol.target, rebote, new T.HemisphereLight('#fff9ec', '#b6c8f1', 1.736));
  banco(escena);
  const caja = new T.Group();
  escena.add(caja);
  cajaReloj(caja);
  const cara = caraReloj(caja), pendulo = reverso(caja);
  const ray = new T.Raycaster(), cursor = new T.Vector2(), punto = new T.Vector3();
  const suelo = new T.Plane(new T.Vector3(0,0,1), -0.479);
  let ancho = 1, alto = 1, marca = 0, t = 0, sombra = -1;
  let juego: Reloj | undefined;

  function pintar(j: Reloj, dt: number, w: number, h: number, zona: Ventana, quieto: boolean, arrastre?: number) {
    if (j.pausado) dt = 0;
    ancho = w;
    alto = h;
    t += dt;
    const nuevo = juego !== j;
    juego = j;
    if (arrastre !== undefined || quieto || nuevo || j.tranquilo) marca = arrastre ?? j.paso;
    else marca = T.MathUtils.damp(marca, j.paso, 22.56, dt);
    if (Math.abs(j.paso - marca) < 0.001 && arrastre === undefined) marca = j.paso;
    cara.marcar(marca, j.etapa);
    const giro = T.MathUtils.smoothstep(j.vuelta, 0, 1);
    caja.rotation.y = Math.PI * giro;
    cara.grupo.visible = giro < 1;
    pendulo(j, giro);
    const escala = Math.min(zona.w / 4.754, zona.h / 5.907);
    camara.left = -zona.x / escala;
    camara.right = (w - zona.x) / escala;
    camara.top = zona.y / escala;
    camara.bottom = (zona.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(-0.49, 1.395, 14.25);
    camara.lookAt(0,0.33,0);
    camara.updateMatrixWorld();
    if (nuevo || quieto || j.tranquilo || arrastre !== undefined || t - sombra > 0.068) {
      sol.shadow.needsUpdate = true;
      sombra = t;
    }
  }

  return {
    escena, camara, pintar,
    // La coordenada angular no depende del tamaño del diálogo ni del
    // espacio que dejen los controles al cambiar de orientación.
    muesca(x: number, y: number) {
      cursor.set(2*x / ancho - 1, 1 - 2*y / alto);
      ray.setFromCamera(cursor, camara);
      if (!ray.ray.intersectPlane(suelo, punto)) return;
      const r = Math.hypot(punto.x, punto.y);
      if (r < 0.294) return;
      return { marca: Math.atan2(punto.x, punto.y) / ANGULO_MARCA, r };
    },
    destruir() {
      sol.shadow.dispose();
      rebote.shadow.dispose();
      cara.destruir();
      desmontarPiezas(escena);
    },
  };
}
