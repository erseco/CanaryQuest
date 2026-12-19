import * as T from 'three';
import { CESTOS, type Agua, type Barquilla } from '../../sistemas/Barquilla';
import { ALCANCE } from '../../sistemas/Palada';
import { NIVEL_MAR } from '../oleaje';
import type { ventanaDiorama } from '../diorama';

type Ventana = ReturnType<typeof ventanaDiorama>;
const { cos, sin, PI, max, min, abs } = Math;

/** El bote ocupa el centro de un disco que incluye las palas y la estela.
 * Ajustamos el segundo tramo al eje largo del teléfono. También giramos
 * las entradas y la flecha de deriva, sin alterar el puerto. */
export function vistaBarquilla() {
  const camara = new T.PerspectiveCamera(33, 1, 0.095, 210);
  const mar = new T.Plane(new T.Vector3(0, 1, 0), -NIVEL_MAR);
  const puntero = new T.Vector2(),
    rayo = new T.Raycaster(),
    p = new T.Vector3();
  let w = 0,
    h = 0,
    lado = 0;
  function encuadrar(b: Barquilla, ancho: number, alto: number, ventana: Ventana, izar = 0) {
    w = ancho;
    h = alto;
    const c = CESTOS[b.recogidos] ?? b;
    const d = Math.hypot(c.x - b.x, c.z - b.z);
    const cerca = max(izar, min(1, max(0, (ALCANCE - d) / 0.625)));
    const detalle = cerca * cerca * (3 - 2 * cerca);
    lado = ventana.h > ventana.w * 1.17 && b.recogidos === 1 ? -PI / 2 : 0;
    const u = sin(lado),
      v = cos(lado),
      picado = (lado ? 1.283 : 1.13) - detalle * (lado ? 0.185 : 0.381);
    const s = sin(picado),
      k = cos(picado);
    const dx = (c.x - b.x) * v - (c.z - b.z) * u,
      dz = (c.x - b.x) * u + (c.z - b.z) * v;
    const radio = c === b ? 1.95 : 3.969 - detalle * 2.234;
    const centro = (d: number) => (min(-radio, d - 1.18) + max(radio, d + 1.18)) / 2;
    const a = centro(dx),
      f = centro(dz);
    const cx = b.x + a * v + f * u,
      cz = b.z + f * v - a * u;
    const y = NIVEL_MAR + 0.337;
    const focal = h / Math.tan((camara.fov * PI) / 360);
    let r = 0;
    function incluir(x: number, z: number, dy: number) {
      r = max(r, z * k + dy * s + focal * max(abs(x) / ventana.w, abs(z * s - dy * k) / ventana.h));
    }
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        incluir(i * radio - a, j * radio - f, -0.29);
        incluir(i * 1.48 - a, j * 1.48 - f, 0.6);
        incluir(dx + i * 1.11 - a, dz + j * 1.11 - f, -0.298);
        incluir(dx + i * 0.66 - a, dz + j * 0.66 - f, 1.364);
        if (c !== b && d <= ALCANCE) {
          // Reservar altura para la lazada en el vértice del lanzamiento.
          const u = 0.5 + 0.508 / Math.max(1.748, d);
          incluir(dx * u + i * 0.529 - a, dz * u + j * 0.529 - f, 1.904);
        }
      }
    camara.setViewOffset(w, h, w / 2 - ventana.x, h / 2 - ventana.y, w, h);
    camara.position.set(cx + r * k * u, y + r * s, cz + r * k * v);
    camara.lookAt(cx, y, cz);
    camara.updateMatrixWorld();
  }
  function tocar(x: number, y: number, objetivo?: Agua) {
    if (!w || !h) return;
    puntero.set((x / w) * 2 - 1, 1 - (y / h) * 2);
    rayo.setFromCamera(puntero, camara);
    if (objetivo) {
      for (const altura of [0.186, 0.849, 1.374]) {
        p.set(objetivo.x, NIVEL_MAR + altura, objetivo.z).project(camara);
        if (Math.hypot(((puntero.x - p.x) * w) / 2, ((puntero.y - p.y) * h) / 2) < 25) return objetivo;
      }
    }
    if (rayo.ray.intersectPlane(mar, p)) return { x: p.x, z: p.z };
  }
  function direccion(x: number, y: number) {
    return { x: x * cos(lado) + y * sin(lado), z: y * cos(lado) - x * sin(lado) };
  }
  function deriva(a: Agua) {
    return Math.atan2(a.z * cos(lado) + a.x * sin(lado), a.x * cos(lado) - a.z * sin(lado));
  }
  return { camara, encuadrar, tocar, direccion, deriva };
}
