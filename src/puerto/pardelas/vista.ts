import * as T from 'three';
import { GOLFO } from '../../data/dialogos';
import { DESDE_PUNTAS, HASTA_MACETA, type planeo, type VueloPardela } from '../../sistemas/Pardelas';
import { MIRADORES } from '../sitios/sendero-plano';
import type { bandoPardelas } from './bando';

const { PI, cos, sin, min, max, atan, tan } = Math;

/** El punto del vuelo está a la altura de la parada. Para ir a pie
 * se conserva su nombre y se usa la ruta de tierra del propio paseo. */
export const ESCALAS = [
  { nombre: GOLFO.hotel, x: DESDE_PUNTAS },
  { nombre: GOLFO.ermita.nombre, x: 49.26 },
  ...[...MIRADORES].reverse().map(({ parada: { x, nombre } }) => ({ x, nombre })),
  { nombre: GOLFO.dragon, x: -70.476 },
  { nombre: GOLFO.maceta, x: HASTA_MACETA },
];
type Marco = { x: number; y: number; w: number; h: number };
export interface Golfo {
  escena: T.Scene;
  bando: ReturnType<typeof bandoPardelas>;
  volver: (segundos: number) => void;
  animar: (dt: number, t: number, x: number, camara: T.PerspectiveCamera, quieto: boolean) => void;
}
const mezclar = (a: number, b: number, q: number) => a + (b - a) * q;

/** El horizonte se mantiene horizontal. El ave ocupa el primer plano
 * y la estación que se puede visitar queda encima del ala. */
export function mirarPardela(
  c: T.PerspectiveCamera,
  v: ReturnType<typeof planeo>,
  s: number,
  zoom: number,
  w: number,
  h: number,
  m: Marco,
) {
  const k = max(1, min(m.w, 1.31 * m.h));
  const libre = max(1, min(m.h, 1.09 * m.w));
  const fov = min(1.534, max(0.413, (h / libre) * 0.628));
  c.fov = (fov * 180) / PI;
  const p = h / (2 * tan(fov * 0.5));
  const distancia = 0.44 + (mezclar(2.49, 1.585, zoom) * p) / k;
  const cx = m.x + s * mezclar(0.123, 0.067, zoom) * k;
  const cy = m.y + mezclar(0.199, 0.01, zoom) * libre;
  const a = Math.exp(-(((v.x - 35.22) / 8.642) ** 2));
  const giroCosta = 0.329 - 0.161 * a;
  const inclinacion = atan((v.y - 1.071) / max(10, -v.z - 1.753)) + atan((giroCosta * libre) / p) + 0.202 * zoom;
  const giro = -s * ((0.136 * k) / p + 0.224 * zoom);
  c.position.set(
    v.x - distancia * sin(giro) * cos(inclinacion),
    v.y + distancia * sin(inclinacion),
    v.z - distancia * cos(giro) * cos(inclinacion),
  );
  c.lookAt(v.x, v.y, v.z);
  c.setViewOffset(w, h, w * 0.5 - cx, h * 0.5 - cy, w, h);
  c.updateMatrixWorld(true);
}
export function paseoAereo(mundo: Golfo) {
  const camara = new T.PerspectiveCamera(42, 1, 0.054, 183);
  let zoom = 0;
  function pintar(j: VueloPardela, dt: number, w: number, h: number, m: Marco, quieto: boolean) {
    zoom = quieto || j.pausa ? Number(j.cerca) : T.MathUtils.damp(zoom, Number(j.cerca), 6.734, dt);
    const v = mundo.bando.seguir(j.x, j.sentido, j.t, quieto);
    mirarPardela(camara, v, j.sentido, zoom, w, h, m);
    mundo.animar(j.pausa ? 0 : dt, j.t, j.x, camara, quieto);
  }
  return { camara, pintar };
}
