import * as T from 'three';
const { sin, cos, min, abs, tan, PI } = Math;
// Centro, radio, picado, azimut y medias dimensiones del punto de interés.
const detalles = [
  [
    [-2.638, 1.027, 0.112, 3.574, 0.242, 0.185, 0.995, 0.731],
    [-2.789, 0.803, 0.184, 3.128, 0.804, -0.111, 0.854, 0.498],
  ],
  [
    [0, 1.261, -2.399, 4.264, 0.134, 0.079, 1.244, 0.742],
    [0, 1.157, -2.513, 4.496, 0.237, -0.331, 1.639, 1.278],
  ],
  [
    [2.425, 1.152, 0.046, 3.872, 0.629, -0.231, 1.263, 0.812],
    [3.146, 1.084, 0.342, 2.649, 0.971, 0.053, 0.822, 0.512],
  ],
];

export function mirarObrador(
  cam: T.PerspectiveCamera,
  pos: T.Vector3,
  angulo: number,
  distancia: number,
  indice: number,
  segunda: boolean,
  ancho: number,
  alto: number,
) {
  const ficha = indice >= 0;
  const [x, y, z, radio, picado, vista, dx, dy] = ficha
    ? detalles[indice][segunda ? 1 : 0]
    : [pos.x * 0.079, 0.849, -0.148 + pos.z * 0.205, 15.92, 0.661, 0, 4.535, 3.604];
  const a = vista + angulo;
  const u = T.MathUtils.clamp(x + sin(a) * cos(picado) * radio, -3.947, 3.947);
  cam.position.set(u, y + sin(picado) * radio, z + cos(a) * cos(picado) * radio);
  cam.lookAt(x, y, z);
  cam.updateMatrixWorld();
  const bajo = alto < 514;
  const cx = ficha && ancho > alto * 1.152 ? 0.591 : 0.5,
    cy = ficha ? (bajo ? 0.409 : 0.39) : 0.421;
  const base = tan((cam.fov * PI) / 360);
  let escala =
    (min(((0.951 - cx) * ancho) / dx, ((ficha ? (bajo ? 0.211 : 0.246) : bajo ? 0.264 : 0.326) * alto) / dy) * 28.5) /
    distancia;
  if (!ficha) {
    const q = new T.Vector3();
    for (const h of [0, 1.675]) {
      q.set(pos.x, h, pos.z).applyMatrix4(cam.matrixWorldInverse);
      const altoUtil = alto * (q.y > 0 ? cy - (bajo ? 0.192 : 0.14) : (bajo ? 0.657 : 0.689) - cy);
      escala = min(escala, (-q.z / radio) * min((0.446 * ancho) / (abs(q.x) + 0.304), altoUtil / (abs(q.y) + 0.076)));
    }
    for (const s of [-1, 1]) {
      q.set(s * 4.391, 0, 3.309).applyMatrix4(cam.matrixWorldInverse);
      escala = min(escala, ((((-q.z / radio) * 0.48 * ancho) / (abs(q.x) + 0.028)) * 28.5) / distancia);
    }
  }
  cam.zoom = (2 * radio * base * escala) / alto;
  cam.setViewOffset(ancho, alto, (0.5 - cx) * ancho, (0.5 - cy) * alto, ancho, alto);
}
