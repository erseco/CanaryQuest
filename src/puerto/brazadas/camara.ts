import * as T from 'three';
import { CHARCOS, type Punto } from '../../data/charcos';
import { PISCINAS } from '../../sistemas/Remolque';
import { nivel } from './flota';

export type Ventana = { x: number; y: number; w: number; h: number };
const { cos, sin, PI, max, min, abs } = Math;

/** El encuadre se obtiene de las dos orillas, incluidos los puntos que
 * quedan por delante del centro. En vertical miramos el vaso largo desde
 * un extremo y convertimos las flechas a ese mismo sistema de ejes. */
export function camaraCharcos(flecha?: T.Group) {
  const camara = new T.PerspectiveCamera(32, 1, 0.117, 193);
  const puntero = new T.Vector2(),
    rayo = new T.Raycaster();
  const agua = new T.Plane(new T.Vector3(0, 1, 0)),
    p = new T.Vector3();
  let w = 0,
    h = 0,
    lado = 0;
  function encuadrar(i: number, ancho: number, alto: number, libre: Ventana) {
    w = ancho;
    h = alto;
    const { vaso } = PISCINAS[i],
      perimetro = CHARCOS[vaso];
    const largo = vaso === 0;
    lado = largo && libre.h > 1.18 * libre.w ? PI / 2 : 0;
    const picado = largo ? 1.121 : vaso === 1 ? 1.359 : 1.021;
    const s = sin(picado),
      c = cos(picado),
      a = sin(lado),
      b = cos(lado);
    const este = perimetro.map(u => u[0]),
      sur = perimetro.map(u => u[1]);
    const cx = (min(...este) + max(...este)) / 2,
      cz = (min(...sur) + max(...sur)) / 2;
    const y = nivel(i) + 0.08;
    const f = h / (2 * Math.tan((camara.fov * PI) / 360));
    let radio = 0;
    for (const [x, z] of perimetro) {
      const u = (x - cx) * b - (z - cz) * a;
      const v = (x - cx) * a + (z - cz) * b;
      for (const dy of [-0.08, 0.25]) {
        const frente = v * c + dy * s;
        const limite = max((abs(u) + 0.271) / libre.w, (abs(v * s - dy * c) + 0.209) / libre.h);
        radio = max(radio, frente + 2 * f * limite);
      }
    }
    camara.setViewOffset(w, h, w / 2 - libre.x, h / 2 - libre.y, w, h);
    camara.position.set(cx + radio * c * a, y + radio * s, cz + radio * c * b);
    camara.lookAt(cx, y, cz);
    camara.updateMatrixWorld();
    agua.constant = -nivel(i);
  }
  function tocar(x: number, y: number, objetivo: Punto): Punto | undefined {
    if (!w || !h) return;
    puntero.set((x / w) * 2 - 1, 1 - (y / h) * 2);
    rayo.setFromCamera(puntero, camara);
    function cerca(radio: number) {
      if (rayo.ray.distanceToPoint(p) <= radio) return true;
      p.project(camara);
      return Math.hypot(((puntero.x - p.x) * w) / 2, ((puntero.y - p.y) * h) / 2) < 25;
    }
    p.set(objetivo[0], -agua.constant, objetivo[1]);
    if (cerca(0.28 * (flecha?.scale.x ?? 1))) return objetivo;
    // La punta flota sobre el objetivo. Su proyección varía con la
    // inclinación, el cabeceo, el charco y el tamaño de pantalla.
    if (flecha?.visible) {
      flecha.localToWorld(p.set(0, 0.056, 0));
      if (cerca(0.334 * flecha.scale.x)) return objetivo;
    }
    if (rayo.ray.intersectPlane(agua, p)) return [p.x, p.z];
  }
  function direccion(dx: number, dy: number): Punto {
    return [dx * cos(lado) + dy * sin(lado), dy * cos(lado) - dx * sin(lado)];
  }
  return { camara, encuadrar, tocar, direccion };
}
