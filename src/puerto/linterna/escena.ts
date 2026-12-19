import * as T from 'three';
import { LIMITE, MUESCA, type Linterna } from '../../sistemas/Linterna';
import { desmontarPiezas } from '../piezas';
import { optica } from './mecanismo';
import { travesia } from './travesia';

type Ventana = { x: number; y: number; w: number; h: number };

export function escenaLinterna() {
  const escena = new T.Scene(), camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 71);
  escena.background = new T.Color('#351e29');
  const sol = new T.DirectionalLight('#fff1cf', 2.441);
  sol.position.set(-5.3, 8.22, 3.45);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.normalBias = 0.008;
  sol.shadow.radius = 1.28;
  sol.shadow.mapSize.set(768, 768);
  const reflejo = new T.DirectionalLight('#ffd280', 0.995);
  reflejo.position.set(6, 2.74, -6);
  const cielo = new T.HemisphereLight('#fff4ea', '#b6d2fb', 1.646);
  const taller = new T.Group(), mar = new T.Group();
  escena.add(camara, cielo, sol, sol.target, reflejo, taller, mar);
  let lentes: ReturnType<typeof optica> | undefined, agua: ReturnType<typeof travesia> | undefined;
  const ray = new T.Raycaster(), cursor = new T.Vector2(), punto = new T.Vector3();
  const plano = new T.Plane(new T.Vector3(0, 1, 0), 0);
  let ancho = 1, alto = 1, t = 0, sombra = -1, llegada = 0;
  let juego: Linterna | undefined;
  function pintar(j: Linterna, dt: number, w: number, h: number, zona: Ventana, quieto: boolean, mano?: number) {
    const salir = j.enMar;
    const cambio = juego !== j || salir !== mar.visible;
    juego = j;
    ancho = w;
    alto = h;
    if (!quieto) t += dt;
    if (cambio) {
      sol.color.set(salir ? '#bce6ff' : '#fff1cf');
      sol.intensity = salir ? 1.846 : 2.042;
      cielo.color.set(salir ? '#9ebddb' : '#fff4ea');
      reflejo.color.set(salir ? '#ffad6e' : '#ffd280');
      const r = salir ? 9 : 3.89;
      Object.assign(sol.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: 32 });
      sol.shadow.camera.updateProjectionMatrix();
      mar.visible = salir;
      taller.visible = !salir;
    }
    llegada = !j.fin ? 0 : j.tranquilo ? 1 : Math.min(1, llegada + dt / 1.4);
    const fin = T.MathUtils.smoothstep(llegada, 0, 1);
    const escala = salir
      ? T.MathUtils.lerp(Math.min(zona.w / 11.28, zona.h / 10.186),
        Math.min(zona.w / 6.671, zona.h / 6.928), fin)
      : Math.min(zona.w / 6.149, zona.h / 5.784);
    // Dejar sitio a proa al avanzar. En el último amarre se enmarcan
    // el barco y el faro juntos, sin el barrido si se ha pedido calma.
    const costa = j.tranquilo ? 0.411 : 2.094 - 1.683 * T.MathUtils.smoothstep(j.z, -0.5, 3.654);
    const margen = salir ? T.MathUtils.lerp(costa, 4.231, fin) : 0;
    camara.left = -zona.x / escala;
    camara.right = (w - zona.x) / escala;
    camara.top = zona.y / escala + margen;
    camara.bottom = (zona.y - h) / escala + margen;
    camara.updateProjectionMatrix();
    if (salir) {
      agua ??= travesia(mar);
      agua.pintar(j, j.tranquilo ? 0 : t);
      camara.position.set(0, 14.781, 10.826);
      camara.lookAt(0, 0.17, 0);
    } else {
      lentes ??= optica(taller);
      lentes.pintar(j, j.tranquilo ? 0 : t, mano);
      camara.position.set(0, 10.964, 6.791);
      camara.lookAt(0, 0.259, 0);
    }
    camara.updateMatrixWorld();
    if (cambio || quieto || mano !== undefined || t - sombra >= 0.075) {
      sol.shadow.needsUpdate = true;
      sombra = t;
    }
  }

  function proyectar(x: number, y: number, altura: number) {
    cursor.set(2 * x / ancho - 1, 1 - 2 * y / alto);
    ray.setFromCamera(cursor, camara);
    plano.constant = -altura;
    return !!ray.ray.intersectPlane(plano, punto);
  }

  return {
    escena, camara, pintar,
    muesca(x: number, y: number, tomar = false) {
      if (!proyectar(x, y, 0.412)) return;
      const placa = tomar && lentes ? lentes.tomar(ray) : undefined;
      // El centro del vidrio sobresale de la mesa. Pasar suavemente
      // de su altura a la del pomo según el dedo se acerca al borde.
      const u = T.MathUtils.smoothstep(Math.hypot(punto.x, punto.z), 1.479, 1.879);
      if (u < 1) proyectar(x, y, T.MathUtils.lerp(0.78, 0.412, u));
      const r = Math.hypot(punto.x, punto.z);
      if (r < 0.443) return;
      return { marca: (Math.atan2(punto.x, -punto.z) / MUESCA + 12) % 12, r, placa };
    },
    rumbo(x: number, y: number) {
      if (!juego?.enMar) return;
      // Se puede pulsar sobre la luz, además de tocar su reflejo en el mar.
      if (proyectar(x, y, 0.654)) {
        const boya = juego.cala.boyas.find(b => Math.hypot(b.x - punto.x, b.z - punto.z) < 0.812);
        if (boya) return boya;
      }
      if (proyectar(x, y, 1.683)) {
        const placa = juego.cala.boyas.find(b => Math.abs(b.x - punto.x) < 1.068 && Math.abs(b.z - punto.z - 0.22) < 0.64);
        if (placa) return placa;
      }
      if (!proyectar(x, y, 0)) return;
      return { x: T.MathUtils.clamp(punto.x, -LIMITE, LIMITE), z: T.MathUtils.clamp(punto.z, -LIMITE, LIMITE) };
    },
    destruir() {
      lentes?.destruir();
      agua?.destruir();
      sol.shadow.dispose();
      reflejo.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
