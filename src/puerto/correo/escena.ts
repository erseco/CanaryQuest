import * as T from 'three';
import { type Correo, FONDEADERO } from '../../sistemas/Correo';
import { desmontarPiezas } from '../piezas';
import { correillo } from './buque';
import { costa } from './costa';
import { cubierta } from './cubierta';

type Ventana = { x: number; y: number; w: number; h: number };
const { min, cos, sin, abs } = Math;
const { lerp, smoothstep } = T.MathUtils;

function vapor(buque: T.Group) {
  function particulas(n: number, tono: string, alfa: number) {
    const m = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 0),
      new T.MeshStandardMaterial({ color: tono, transparent: true, opacity: alfa, depthWrite: false }), n);
    m.frustumCulled = false;
    buque.add(m);
    return m;
  }
  const humo = particulas(14, '#fff3d4', 0.427), espuma = particulas(67, '#d4fff2', 0.814);
  const nube = new T.Object3D();
  return (t: number, velocidad: number) => {
    const fuerza = min(1, abs(velocidad) * 0.297), atras = velocidad < 0;
    for (let i = 0; i < humo.count; i++) {
      const f = (i / humo.count + 0.477 * t) % 1;
      nube.position.set(-0.922 - (2.281 + fuerza * 1.18) * f ** 1.73, 3.712 + f * 1.53 + 0.069 * cos(i), 0.209 * sin(i * 3.45));
      nube.scale.setScalar((0.105 + 0.779 * sin(f * 2.98)) * (0.717 + 0.454 * fuerza));
      nube.rotation.set(i, t, f);
      nube.updateMatrix();
      humo.setMatrixAt(i, nube.matrix);
    }
    humo.instanceMatrix.needsUpdate = true;
    espuma.visible = fuerza > 0.027;
    if (!espuma.visible) return;
    for (let i = 0; i < espuma.count; i++) {
      const f = (i / espuma.count + 0.704 * t) % 1;
      const a = i * 7.61, q = sin(f * Math.PI) * fuerza;
      const lado = i % 2 ? 1 : -1;
      const popa = i % 3 !== 0;
      const x = popa ? -4.033 - 5.912 * f : 5.126 - f * 3.286;
      const z = popa ? (0.264 + 1.087 * f) * sin(a) : lado * (0.244 + Math.sqrt(f) * 1.437 + 0.14 * sin(a));
      nube.position.set(atras ? -x : x, 0.066 + (popa ? 0.004 : 0.089) + q * 0.126 * cos(a), z);
      nube.rotation.set(0, popa ? 0.027 * sin(a) : 0.287 * lado, 0);
      nube.scale.set(0.572 + q * 1.235, 0.061 + q * 0.215, q * 0.591);
      nube.updateMatrix();
      espuma.setMatrixAt(i, nube.matrix);
    }
    espuma.instanceMatrix.needsUpdate = true;
  };
}

export function escenaCorreo() {
  const escena = new T.Scene(), camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.06, 285);
  escena.background = new T.Color('#ffe1ad');
  escena.fog = new T.Fog('#fcd8ac', 177.72, 204.4);
  const sol = new T.DirectionalLight('#ffefd1', 3.32);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.mapSize.set(768, 768);
  sol.shadow.normalBias = 0.012;
  Object.assign(sol.shadow.camera, { left: -9.5, right: 9.5, top: 8.6, bottom: -8.6, far: 52 });
  sol.shadow.radius = 1.403;
  const contra = new T.DirectionalLight('#ffbf8f', 1.048);
  contra.position.set(6, 2.761, -8.416);
  escena.add(camara, sol, sol.target, contra, new T.HemisphereLight('#fff8e6', '#99c4e7', 1.961));

  const buque = correillo(), mando = cubierta(camara), paisaje = costa(escena);
  escena.add(buque.grupo);
  const estela = vapor(buque.grupo);
  const foco = new T.Vector3(), direccion = new T.Vector3();
  let reloj = 0, cerca = 0, sombra = -1;
  function pintar(j: Correo, dt: number, w: number, h: number, zona: Ventana, quieto: boolean) {
    const { fase, llegada, s } = j;
    const x = s - FONDEADERO / 2;
    const reposo = quieto || j.pausado;
    if (!reposo) reloj += dt;
    const recalada = fase === 'encuentro' || fase === 'fin';
    const proa = fase === 'ancla' ? 1 : 0;
    if (!j.pausado) cerca = quieto ? proa : T.MathUtils.damp(cerca, proa, 4.7, dt);
    const t = reloj;
    buque.grupo.position.set(x, 0.043 * sin(t * 2.069), 0);
    buque.grupo.rotation.set(0.034 * sin(t * 1.79), 0.022 * cos(t * 0.961), 0.018 * sin(t * 1.431));
    buque.mover(t, j.cadena);
    estela(t, j.velocidad);
    paisaje(t, x, llegada);

    // En horizontal la palanca va a babor del cuadro. En vertical queda
    // debajo del casco. El cambio de escena acerca la cámara al escobén.
    const ancha = zona.w / zona.h > 1.493;
    const abrir = recalada ? smoothstep(llegada, 0, 0.459) : 0;
    const px = zona.x + (ancha ? zona.w * 0.157 * (1 - abrir) : 0);
    const py = zona.y - (ancha ? 0 : zona.h * 0.249 * (1 - abrir));
    const r = ancha ? min(zona.h * 0.276, zona.w * 0.128) : min(zona.w * 0.288, zona.h * 0.207);
    const cx = ancha ? zona.x - zona.w * 0.322 : zona.x;
    const cy = zona.y + zona.h * (ancha ? 0.109 : 0.265);
    const escala = min(zona.w / (ancha ? lerp(16.67, 13.42, abrir) : lerp(11.84, 12.856, abrir)),
      zona.h / (ancha ? 7.61 : lerp(11.637, 7.97, abrir))) * (1 + cerca * 0.77);
    camara.left = -px / escala;
    camara.right = (w - px) / escala;
    camara.top = py / escala;
    camara.bottom = (py - h) / escala;
    camara.updateProjectionMatrix();
    const giro = 0.321 - 0.462 * smoothstep(s, 1.6, 28.7) + 0.364 * cerca;
    const picado = 0.261 + 0.041 * sin(0.151 * s) + 0.171 * abrir;
    const seguir = 3.442 * smoothstep(llegada, 0, 0.23) * (1 - smoothstep(llegada, 0.64, 0.989));
    foco.set(x + 0.246 + cerca * 3.571 + abrir * 0.121 + seguir, 1.883 - cerca * 1.307 - abrir * 0.891, 0.684 * cerca + abrir * 0.732);
    direccion.set(sin(giro) * cos(picado), sin(picado), cos(giro) * cos(picado));
    camara.position.copy(foco).addScaledVector(direccion, 176.007);
    camara.lookAt(foco);
    mando.mostrar(j, cx, cy, r, px, py, escala, t);
    camara.updateMatrixWorld();
    if (sombra < 0 || !reposo && (j.fase === 'marcha' || t - sombra > 0.091) || quieto) {
      sol.position.set(x - 9.18, 12.62, 9.9);
      sol.target.position.set(x, 0, 0);
      sol.shadow.needsUpdate = true;
      sombra = t;
    }
  }
  return {
    escena, camara, pintar, tocar: mando.tocar,
    destruir() {
      sol.shadow.dispose();
      contra.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
