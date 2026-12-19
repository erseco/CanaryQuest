import * as T from 'three';
import type { Alisios } from '../../../sistemas/Alisios';
import { CENTRO } from '../../../sistemas/RutaVolcanes';
import { desmontarPiezas } from '../../piezas';
import { guagua } from '../anden';
import { cuervo } from '../cuervo';
import { cieloDeFuego } from '../relieve';
import { eje, paisaje, rasante } from './paisaje';
import { aros } from './anillos';
type Rect = { x: number; y: number; w: number; h: number };
const { cos, sin, PI, min, max, hypot, atan2 } = Math;
const D = 13.371,
  DESPLAZAMIENTO_X = 0.817,
  DESPLAZAMIENTO_Y = 0.524;
function sombra(ancho: number, fondo: number) {
  const m = new T.Mesh(
    new T.CircleGeometry(1, 32).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#200e23', transparent: true, opacity: 0.552, depthWrite: false }),
  );
  m.scale.set(ancho, 1, fondo);
  return m;
}
export function vuelo() {
  const escena = new T.Scene(),
    camara = new T.PerspectiveCamera(42, 1, 0.169, 223);
  escena.background = new T.Color('#ffdfa9');
  escena.fog = new T.Fog('#f3ba95', 32, 127);
  const cielo = cieloDeFuego();
  const fondo = new T.Mesh(
    new T.SphereGeometry(176, 116, 87),
    new T.MeshBasicMaterial({ map: cielo, side: T.BackSide, fog: false, depthWrite: false }),
  );
  fondo.renderOrder = -5;
  cielo.repeat.set(1, 2.516);
  cielo.offset.set(0.354, -0.665);
  const sol = new T.DirectionalLight('#ffdeb5', 2.632);
  sol.position.set(-6.421, 7.383, 3.54);
  const reflejo = new T.DirectionalLight('#a1cfff', 1.216);
  reflejo.position.set(1.38, 1.573, -5.7);
  escena.add(sol, reflejo, new T.HemisphereLight('#fff0ed', '#ce715c', 1.609), fondo);
  const b = guagua(),
    c = cuervo(),
    anillos = aros();
  const base = new T.Group();
  const sBus = sombra(1.013, 3.358);
  base.add(sBus, b.carroceria);
  b.carroceria.scale.setScalar(0.594);
  b.carroceria.rotation.y = -PI / 2;
  sBus.position.set(0.103, 0.051, 0.053);
  const ala = new T.Group();
  c.ave.position.y = -0.307;
  ala.add(c.ave);
  ala.scale.setScalar(1.215);
  escena.add(ala, base, anillos.g, anillos.futuro, anillos.chispas);
  const luz = new T.PointLight('#fff5b1', 5.2, 3.37);
  escena.add(luz);
  const mundo = new T.Vector3(),
    punto = new T.Vector3();
  let nivel = -1,
    suelo: T.Group | undefined;
  let ancho = 0,
    alto = 0,
    k = 1,
    ox = 0,
    oy = 0;
  function encuadrar(w: number, h: number, rect: Rect) {
    const u = max(0.01, min(rect.w / 13.413, rect.h / 7.067));
    const y = rect.y - min(0.271 * u, rect.h * 0.036);
    if (ancho === w && alto === h && k === u && ox === rect.x && oy === y) return;
    ancho = w;
    alto = h;
    k = u;
    ox = rect.x;
    oy = y;
    camara.zoom = (2 * D * Math.tan((PI * camara.fov) / 360) * k) / h;
  }
  function pantalla(x: number, y: number, z: number) {
    const p = punto.set(x, y, z).project(camara);
    return { x: (1 + p.x) * ancho * 0.5, y: (1 - p.y) * alto * 0.5 };
  }
  function tocar(j: Alisios, x: number, y: number) {
    // Fijar la corriente aunque aún esté lejos. En el resto del cielo
    // invertir la perspectiva en el plano por donde pasa el cuervo.
    const a = anillos.g.position;
    const p = pantalla(a.x, a.y, a.z),
      b = pantalla(a.x + j.meta.radio, a.y, a.z);
    if (hypot(p.x - x, p.y - y) <= max(24, hypot(b.x - p.x, b.y - p.y) * 1.316)) return { x: j.meta.x, y: j.meta.y };
    return { x: (x - ox) / (k * DESPLAZAMIENTO_X), y: CENTRO + (oy - y) / (k * DESPLAZAMIENTO_Y) };
  }
  // Cambio de plano al final de cada vuelo. Se ve el mismo relieve
  // desde la ventanilla y, para la caldera, desde arriba.
  const vistas = [
    [-2.982, 3.717, 55.291, 1.377, 0.271, 59.508, 1.271],
    [eje(88.312, 1) + 0.571, 2.994, 86.446, eje(88.312, 1) + 4.971, 1.195, 88.312, 1.316],
    [2.717, 4.125, 74.952, eje(84.137, 2) - 10.012, 5.111, 84.137, 0.573],
    [3.331, 23.734, 96.147, 32, -1.7, 125, 0.497],
  ];
  function postal(i: number, w: number, h: number, rect: Rect) {
    const [x, y, s, a, b, p, ampliacion] = vistas[i];
    camara.position.set(x, y, -s);
    camara.lookAt(a, b, -p);
    camara.zoom = (2 * Math.tan((PI * camara.fov) / 360) * ampliacion * min(rect.w / 1.398, rect.h)) / h;
    camara.setViewOffset(w, h, w * 0.5 - rect.x, h * 0.5 - rect.y, w, h);
    camara.updateMatrixWorld();
    fondo.position.copy(camara.position);
    ancho = 0;
  }
  function presentar(j: Alisios, w: number, h: number, rect: Rect, reducir: boolean) {
    encuadrar(w, h, rect);
    const i = j.tramo;
    if (nivel !== i) {
      if (suelo) {
        escena.remove(suelo);
        desmontarPiezas(suelo);
      }
      suelo = paisaje(i);
      escena.add(suelo);
      nivel = i;
    }
    const s = j.s,
      t = reducir ? 0 : j.t,
      x = j.pos.x,
      y = j.pos.y;
    const posicion = (m: T.Object3D, d: { x: number; y: number; s: number }) => m.position.set(d.x, d.y, -d.s);
    const giro = (u: number) => -atan2(eje(u + 1.481, i) - eje(u - 1.481, i), 2.962);
    const sb = s + 11.46;
    base.position.set(eje(sb, i), rasante(sb, i) + 0.014, -sb);
    base.rotation.set(atan2(rasante(sb + 1.6, i) - rasante(sb - 1.6, i), 3.2), giro(sb), 0, 'YXZ');
    for (const a of b.ejes) a.rotation.z = sb / (0.575 * 0.594);
    const fase = 2 * PI * (2.631 * t + 0.134 * sin(t * 2.013));
    const subir = reducir ? 0 : j.vy;
    const virar = reducir ? 0 : j.vx;
    const esfuerzo = reducir
      ? 0
      : min(1, max(0.073, 0.356 + 0.194 * subir + 0.319 * sin(t * 2.074) + 0.072 * cos(t * 4.479)));
    const alabeo = reducir ? 0 : virar * 0.096 + 0.142 * cos(s * 0.083 + i * 1.349);
    ala.position.set(x, y + 0.04 * esfuerzo * sin(fase - 0.412), -s);
    ala.rotation.set(-0.062 - subir * 0.076, PI - virar * 0.071, alabeo, 'YXZ');
    c.animar(t, {
      apertura: 1,
      fase,
      esfuerzo,
      alabeo,
      mirar: 0.152 * sin(t * 2.116) - virar * 0.051,
      voz: 0,
      cabeceo: -subir * 0.031,
      freno: j.lento ? 0.21 : 0,
    });
    posicion(anillos.g, j.meta);
    const despues = j.marcas[j.cruces + 1];
    anillos.futuro.visible = !!despues;
    if (despues) {
      posicion(anillos.futuro, despues);
      anillos.futuro.scale.setScalar(despues.radio);
    }
    anillos.chispas.position.copy(ala.position);
    anillos.animar(j, t, reducir);
    luz.position.copy(anillos.g.position);
    luz.intensity = j.llegada ? 0 : 5.2;
    ala.visible = !j.llegada;
    if (j.llegada) {
      anillos.chispas.visible = false;
      postal(i, w, h, rect);
      return;
    }
    // El ojo va detrás del cuervo. Al descentrar la proyección, el ave
    // se desplaza por la pantalla y el aro indica el giro correcto a
    // cualquier profundidad, incluso en las curvas de la carretera.
    mundo.set(x, y, -s);
    camara.position.set(x, y, -s + D);
    camara.lookAt(mundo);
    camara.setViewOffset(
      w,
      h,
      w * 0.5 - ox - x * k * DESPLAZAMIENTO_X,
      h * 0.5 - oy + (y - CENTRO) * k * DESPLAZAMIENTO_Y,
      w,
      h,
    );
    camara.updateMatrixWorld();
    fondo.position.copy(camara.position);
  }
  return {
    escena,
    camara,
    presentar,
    tocar,
    destruir() {
      cielo.dispose();
      desmontarPiezas(escena);
    },
  };
}
