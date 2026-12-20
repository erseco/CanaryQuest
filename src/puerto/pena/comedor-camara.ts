import * as T from 'three';
const { min, max, sin, cos, tan, PI, hypot } = Math;
const { clamp, smoothstep: suave } = T.MathUtils;
// Ojo y centro de interés, seguidos de la mitad del ancho y el alto.
// Las seis parejas quedan a la vista por encima de la segunda línea.
const pares = [
  [
    [1.341, 4.677, 1.421, -1.933, 4.498, 0.616, 1.456, 0.768],
    [0.181, 4.884, -0.354, -1.768, 4.642, -0.033, 0.538, 0.353],
  ],
  [
    [-0.649, 2.994, -2.253, 2.219, 1.582, -3.993, 1.993, 1.429],
    [0.102, 2.461, -3.732, -2.126, 0.648, -8.112, 3.664, 1.835],
  ],
  [
    [-1.471, 1.551, -6.633, -3.083, 1.414, -8.636, 0.974, 1.158],
    [-0.674, 2.18, -7.713, -2.056, 2.926, -9.427, 0.571, 0.66],
  ],
  [
    [-3.32, 2.034, -10.433, -4.422, 0.909, -11.57, 0.815, 0.49],
    [-5.735, 2.257, -10.237, -2.795, 1.21, -11.468, 3.117, 1.783],
  ],
  [
    [1.22, 2.177, -10.967, -0.96, 1.378, -14.32, 3.399, 2.011],
    [-0.878, 1.622, -13.361, -23.41, -23.481, -62.663, 7.223, 4.049],
  ],
  [
    [4.359, 1.728, -6.239, 5.63, 1.304, -8.967, 1.43, 0.929],
    [5.312, 2.092, -7.707, 5.599, 1.169, -8.364, 0.871, 0.341],
  ],
];

export function camaraSala() {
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
      const alto = suave(pos.z, -7.021, -4.336);
      const paso = suave(-pos.z, 7.193, 8.483);
      const r = 5.789 + 0.677 * alto - 1.144 * paso;
      // En la escalera miramos entre los pasamanos. El eje se desplaza
      // hacia dentro al acercarse a una mesa junto al cristal.
      const giro = angulo * (1 - 0.523 * paso - 0.599 * alto);
      const x = pos.x * (1 - 0.576 * paso - 0.441 * alto) + r * sin(giro),
        z = pos.z + r * cos(giro);
      const y = pos.y + 5.781 + alto * 0.973 + paso * 0.391;
      c.position.set(x, y, z);
      c.lookAt(pos.x, pos.y + 0.939, pos.z - 0.216);
      const d = hypot(x - pos.x, z - pos.z, y - pos.y - 0.94);
      zoom = ((focal * d * min((0.934 * w) / 2.37, (1.006 * hueco) / 1.939)) / h) * clamp(28.5 / distancia, 0.719, 1.264);
    } else {
      const [x, y, z, u, v, b, semi, alto] = pares[i][Number(segunda)];
      const a = angulo * (i === 4 && segunda ? 0.016 : 0.42);
      c.position.set(u + (x - u) * cos(a) + (z - b) * sin(a), y, b + (z - b) * cos(a) - (x - u) * sin(a));
      c.lookAt(u, v, b);
      const d = hypot(x - u, y - v, z - b);
      zoom = ((focal * d * min((0.904 * w) / semi, (0.894 * hueco) / alto)) / h) * clamp(28.5 / distancia, 0.819, 1.159);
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
