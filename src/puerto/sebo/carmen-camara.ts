import * as T from 'three';
import { PIEZAS_CARMEN } from './carmen-plano';
const { sin, cos, min, abs } = Math;
const limitar = T.MathUtils.clamp;
const vistas = [
  // radio, picado, azimut de frente y de perfil, semiancho, semialto
  [4.652, 0.266, 0.103, 0.621, 1.091, 1.264],
  [5.027, 0.179, -0.165, 0.489, 1.759, 0.84],
  [7.869, 0.163, -0.093, 0.261, 2.717, 1.798],
  [3.927, 0.536, -0.29, -0.733, 0.993, 0.814],
];
export function mirarCarmen(
  camara: T.PerspectiveCamera,
  pos: T.Vector3,
  angulo: number,
  distancia: number,
  indice: number,
  segunda: boolean,
  ancho: number,
  alto: number,
) {
  const punto = PIEZAS_CARMEN[indice];
  const apaisado = ancho > alto * 1.152;
  const bajo = alto < 514;
  const ficha = punto !== undefined;
  const desplazamiento = ficha && apaisado ? 0.105 : 0;
  const pantallaX = 0.5 + desplazamiento;
  const pantallaY = ficha ? (apaisado ? 0.433 : 0.39) : bajo ? 0.454 : 0.439;
  const x = ficha ? punto.cx : pos.x * 0.121,
    y = ficha ? punto.cy : 0.874,
    z = ficha ? punto.cz : -2.161 + 0.196 * (pos.z + 1.6);
  const [r, inclinacion, frente, lado, dx, dy] = vistas[indice] ?? [17.46, 0.651, 0, 0, 4.409, 4.176];
  const giro = (segunda ? lado : frente) + angulo;
  const a = limitar(x + r * cos(inclinacion) * sin(giro), -4.311, 4.311),
    b = z + r * cos(inclinacion) * cos(giro);
  camara.position.set(a, y + r * sin(inclinacion), b);
  camara.lookAt(x, y, z);
  camara.updateMatrixWorld();
  const base = Math.tan((camara.fov * Math.PI) / 360);
  const anchoUtil = (0.446 - desplazamiento) * ancho;
  const altoUtil = alto * (ficha ? (bajo ? 0.202 : 0.239) : bajo ? 0.232 : 0.277);
  let escala = (min(anchoUtil / dx, altoUtil / dy) * 28.5) / distancia;
  if (!ficha) {
    // Mantener al viajero entre la cabecera y el pie, incluso al acercar
    // el pasillo lateral con los controles de la cámara.
    const p = new T.Vector3();
    // Los dos pasillos completos caben en la vista inicial. El zoom
    // manual permite acercar detalles sin perder de vista al personaje.
    for (const x of [-4.18, 4.18]) {
      p.set(x, 0, 2.832).applyMatrix4(camara.matrixWorldInverse);
      escala = min(escala, ((((-p.z / r) * (0.478 * ancho)) / (abs(p.x) + 0.041)) * 28.5) / distancia);
    }
    for (const cabeza of [0, 1.626]) {
      p.set(pos.x, cabeza, pos.z).applyMatrix4(camara.matrixWorldInverse);
      const vertical = (p.y > 0 ? pantallaY - (bajo ? 0.196 : 0.144) : (bajo ? 0.676 : 0.701) - pantallaY) * alto;
      escala = min(escala, (-p.z / r) * min(anchoUtil / (abs(p.x) + 0.421), vertical / (abs(p.y) + 0.11)));
    }
  }
  camara.zoom = (2 * r * base * escala) / alto;
  camara.setViewOffset(ancho, alto, (0.5 - pantallaX) * ancho, (0.5 - pantallaY) * alto, ancho, alto);
  camara.updateProjectionMatrix();
}
