import * as T from 'three';
import { EJE_GTC } from './pasarela';
const { min, max, sin, cos, tan, PI, atan2 } = Math;
const { clamp } = T.MathUtils;
// Ojo y motivo en metros, seguidos de la mitad del ancho y el alto.
// Las vistas viajan con el tubo, con su montura o con la galería.
const vistas = [
  [
    [1.32, -3.22, 13.43, 0, -1.774, -1.901, 13.9, 10.45],
    [3.822, -7.453, 10.664, 2.966, -10.07, 7.177, 3.535, 1.699],
  ],
  [
    [1.551, 3.713, 7.789, 0, 0, -5.081, 6.912, 6.847],
    [-2.734, -2.131, -0.689, -2.51, -1.644, -5.247, 2.808, 1.856],
  ],
  [
    [2.651, 0.516, 1.376, 0, 0, 9.376, 6.916, 7.231],
    [-0.777, 1.599, 5.437, 0.067, 0, 9.293, 2.238, 1.446],
  ],
  [
    [0.599, -2.465, 3.027, 0.294, 0, -0.091, 2.914, 2.411],
    [7.659, 2.822, 9.165, 10.516, 0.064, 1.22, 4.432, 3.328],
  ],
  [
    [1.526, 7.719, -4.709, 0, 11.673, 9.15, 11.933, 9.681],
    [-9.181, 1.076, 4.871, -15.58, 0.955, 4.987, 4.221, 3.124],
  ],
  [
    [3.586, 1.951, 2.456, 5.624, 1.386, -0.465, 1.977, 1.157],
    [5.669, 1.771, 1.292, 5.669, 1.718, -0.921, 1.041, 0.611],
  ],
];
export function camaraGtc(eje: T.Group, tubo: T.Group, giro: T.Group) {
  const ojo = new T.Vector3(),
    motivo = new T.Vector3();
  let arriba = 0,
    abajo = 0;
  function marco(cab: number, pie: number) {
    arriba = cab;
    abajo = pie;
  }
  function mirar(
    c: T.PerspectiveCamera,
    pos: T.Vector3,
    angulo: number,
    distancia: number,
    i: number,
    segunda: boolean,
    w: number,
    h: number,
  ) {
    const real = abajo > arriba + 24 && abajo <= h;
    const cab = real ? arriba : 0.117 * h,
      pie = real ? abajo : h * (i >= 0 ? 0.634 : 0.732);
    const hueco = max(21, pie - cab - 14),
      offset = (h - pie - cab) * 0.5;
    const focal = tan((c.fov * PI) / 360);
    let zoom: number;
    if (i < 0) {
      // El ojo se queda en el pasillo cuando el viajero pasa entre
      // los pupitres. Desde los laterales, respetar la barandilla.
      const limite = 4.106 + 2.866 * T.MathUtils.smoothstep(pos.z, -0.197, 0.404);
      const yaw = clamp(
        atan2(pos.x, pos.z - EJE_GTC.z) + angulo * 0.826,
        atan2(-limite - pos.x, 2.843),
        atan2(limite - pos.x, 2.843),
      );
      const r = 7.141;
      const a = sin(yaw),
        b = cos(yaw);
      c.position.set(pos.x + r * a, 3.669, pos.z + r * b);
      c.lookAt(pos.x - 3.177 * a, 4.634, pos.z - 3.177 * b);
      zoom = ((focal * min(0.906 * w, 1.219 * hueco)) / h) * clamp(28.5 / distancia, 0.814, 1.133);
    } else {
      const [x, y, z, dx, dy, dz, semi, alto] = vistas[i][Number(segunda)];
      const a = angulo * (i === 0 || i === 4 ? 0.371 : 0.646);
      ojo.set(dx + (x - dx) * cos(a) + (z - dz) * sin(a), y, dz + (z - dz) * cos(a) - (x - dx) * sin(a));
      motivo.set(dx, dy, dz);
      const base = i === 5 ? undefined : i === 4 ? giro : i === 0 || (i === 3 && segunda) ? eje : tubo;
      if (base) {
        base.updateWorldMatrix(true, false);
        ojo.applyMatrix4(base.matrixWorld);
        motivo.applyMatrix4(base.matrixWorld);
      }
      c.position.copy(ojo);
      c.lookAt(motivo);
      zoom =
        ((focal * ojo.distanceTo(motivo) * min((0.918 * w) / semi, (0.913 * hueco) / alto)) / h) *
        clamp(28.5 / distancia, 0.831, 1.094);
    }
    if (
      c.zoom === zoom &&
      c.view?.enabled &&
      c.view.fullWidth === w &&
      c.view.fullHeight === h &&
      c.view.offsetY === offset
    )
      return;
    c.zoom = zoom;
    c.setViewOffset(w, h, 0, offset, w, h);
  }
  return { marco, mirar };
}
