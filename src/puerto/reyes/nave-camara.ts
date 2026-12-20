import * as T from 'three';
const { PI, min, max, sin, cos, hypot, abs, tan } = Math;
const { lerp, clamp, smoothstep: suave } = T.MathUtils;
// Ojo, motivo y semiejes del encuadre en metros.
const vistas = [
  [
    [-0.347, 1.343, 2.894, -1.543, 0.748, 1.071, 0.947, 0.498],
    [0.048, 1.717, 2.673, 0, 3.151, -2.712, 2.134, 1.249],
  ],
  [
    [0.074, 1.558, -4.657, 0, 1.871, -10.965, 2.594, 1.781],
    [0.356, 2.047, -7.739, -1.627, 2.411, -10.797, 1.226, 1.065],
  ],
  [
    [1.672, 2.858, -10.641, -1.426, 1.689, -12.841, 2.065, 1.968],
    [-0.597, 0.897, -11.415, 0, 0.604, -13.119, 0.913, 0.578],
  ],
  [
    [0.092, 2.213, -11.591, 0, 2.398, -15.218, 2.356, 1.267],
    [-0.53, 2.876, -13.116, 1.104, 2.512, -15.196, 0.759, 1.089],
  ],
  [
    [0.324, 3.847, -12.91, 0, 4.783, -15.219, 1.271, 1.046],
    [0.13, 3.119, -11.271, 0, 3.188, -15.227, 2.517, 2.842],
  ],
  [
    [-0.136, 2.516, -12.667, 0, 2.408, -15.162, 0.891, 1.236],
    [0.192, 1.206, -13.914, 0, 1.347, -15.005, 0.741, 0.277],
  ],
];
export function camaraNave() {
  let superior = 0,
    inferior = 0;
  const v = new T.Vector3();
  function marco(arriba: number, pie: number) {
    superior = arriba;
    inferior = pie;
  }
  function mirar(
    c: T.PerspectiveCamera,
    pos: T.Vector3,
    angulo: number,
    distancia: number,
    i: number,
    vuelta: boolean,
    w: number,
    h: number,
  ) {
    const ficha = i >= 0;
    const bajo = h < 480;
    const real = inferior > superior + 32 && inferior <= h;
    const cab = real ? superior : (bajo ? 0.154 : 0.112) * h,
      pie = real ? inferior : h * (ficha ? 0.624 : 0.716);
    const hueco = max(30, pie - cab - 12),
      media = (pie + cab) * 0.5;
    const focal = tan((c.fov * PI) / 360);
    let zoom: number;
    if (ficha) {
      const [x, y, z, a, b, d, dx, dy] = vistas[i][Number(vuelta)];
      const u = x - a,
        l = z - d;
      const giro = angulo * (i === 2 ? 0.481 : 0.681);
      c.position.set(
        clamp(a + u * cos(giro) + l * sin(giro), -2.279, 2.279),
        y,
        min(3.069, d + l * cos(giro) - u * sin(giro)),
      );
      c.lookAt(a, b, d);
      zoom =
        ((focal * hypot(c.position.x - a, y - b, c.position.z - d) * min((w * 0.897) / dx, (hueco * 0.921) / dy)) / h) *
        clamp(28.5 / distancia, 0.84, 1.078);
    } else {
      const cerca = suave(-pos.z, 5.67, 12.41);
      const a = pos.x * 0.293,
        b = lerp(0.717, 2.008, cerca),
        d = pos.z - lerp(2.306, 2.143, cerca);
      // Junto a una pared, recoger el giro hacia ella antes de que
      // el alero se interponga entre la cámara y los pies.
      const lateral = suave(pos.x * angulo, 0.225, 0.566);
      c.position.set(a + lerp(11.372, 5.426, lateral) * sin(angulo), b + 9.644, d + 11.372 * cos(angulo));
      c.lookAt(a, b, d);
      c.updateMatrixWorld(true);
      const r = hypot(9.644, 11.372);
      zoom = (((r * focal * min((0.98 * w) / 3.033, hueco / 3.797)) / h) * 28.5) / distancia;
      const caber = (x: number, y: number, z: number) => {
        v.set(x, y, z).applyMatrix4(c.matrixWorldInverse);
        return (-v.z * focal * min((0.92 * w) / (abs(v.x) + 0.33), hueco / (abs(v.y) + 0.241))) / h;
      };
      zoom = min(zoom, caber(pos.x, pos.y, pos.z), caber(pos.x, pos.y + 1.653, pos.z));
      // Al subir el último peldaño se abre la vista hasta la concha.
      if (pos.z < -9.53) {
        const limite = min(zoom, caber(0, 5.756, -15.273), caber(2.269, 1.047, -10.492), caber(-2.269, 1.047, -10.492));
        zoom = lerp(zoom, limite, suave(-pos.z, 9.53, 11.72));
      }
    }
    const offset = h * 0.5 - media;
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
