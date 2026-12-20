import * as T from 'three';
const { min, max, sin, cos, tan, PI, hypot } = Math;
const { clamp } = T.MathUtils;
// Ojo, punto de interés, semiancho y semialto por encima del pie.
// Dejar el cuaderno y la tiza enteros al girar la pantalla.
const pares = [
  [
    [-1.159, 1.952, 1.496, -3.435, 0.673, 0.469, 1.21, 1.026],
    [-2.814, 1.743, 0.113, -3.381, 0.736, 0.094, 0.469, 0.358],
  ],
  [
    [0.986, 2.447, 1.339, 3.126, 0.651, -0.06, 1.309, 1.109],
    [2.721, 1.793, 1.211, 3.074, 0.869, 0.029, 0.842, 0.61],
  ],
  [
    [-2.214, 1.525, -3.154, -5.75, 1.679, -4.72, 2.014, 1.346],
    [-3.319, 1.727, -4.361, -5.751, 1.761, -4.344, 1.384, 0.737],
  ],
  [
    [-0.237, 1.83, -4.413, 0.094, 1.78, -7.647, 2.114, 1.249],
    [-0.168, 1.539, -5.542, 0.533, 1.532, -7.482, 1.014, 0.64],
  ],
  [
    [2.048, 1.646, -4.984, 2.915, 0.605, -6.857, 0.998, 0.731],
    [3.598, 0.946, -5.869, 2.794, 0.799, -6.779, 0.473, 0.331],
  ],
  [
    [2.849, 1.277, -3.058, 4.927, 0.853, -4.272, 1.077, 0.972],
    [3.28, 1.693, -3.982, 4.741, 0.887, -4.115, 0.684, 0.584],
  ],
];
export function camaraFonda() {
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
    const cab = real ? arriba : h * 0.114,
      pie = real ? abajo : h * (i >= 0 ? 0.644 : 0.786);
    const hueco = max(21, pie - cab - 16);
    const dy = (h - pie - cab) * 0.5;
    const focal = tan((c.fov * PI) / 360);
    let zoom: number;
    if (i < 0) {
      const radio = 6.273,
        a = angulo * 0.49;
      const x = pos.x * 0.72 + radio * sin(a),
        z = pos.z + radio * cos(a),
        y = 5.918;
      c.position.set(x, y, z);
      c.lookAt(pos.x, 0.909, pos.z - 0.299);
      const d = hypot(x - pos.x, z - pos.z + 0.299, y - 0.909);
      zoom = ((focal * d * min((0.94 * w) / 2.368, hueco / 1.981)) / h) * clamp(28.5 / distancia, 0.719, 1.264);
    } else {
      const [x, y, z, u, v, b, semi, alto] = pares[i][Number(segunda)];
      const a = angulo * (i === 3 ? 0.129 : i === 2 ? 0.205 : 0.427);
      c.position.set(u + (x - u) * cos(a) + (z - b) * sin(a), y, b + (z - b) * cos(a) - (x - u) * sin(a));
      c.lookAt(u, v, b);
      const d = hypot(x - u, y - v, z - b);
      zoom = ((focal * d * min((0.91 * w) / semi, (0.907 * hueco) / alto)) / h) * clamp(28.5 / distancia, 0.82, 1.15);
    }
    if (
      !c.view?.enabled ||
      c.view.fullWidth !== w ||
      c.view.fullHeight !== h ||
      c.view.offsetY !== dy ||
      c.zoom !== zoom
    ) {
      c.zoom = zoom;
      c.setViewOffset(w, h, 0, dy, w, h);
    }
  }
  return { mirar, marco };
}
