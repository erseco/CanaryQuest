import * as T from 'three';
import { suelo } from './perfil';
import type { Rincon } from '../../data/pueblos';
const { smoothstep, clamp, lerp } = T.MathUtils;

function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
export function seguirGaroe(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const brazo = alcance * 0.634;
  const x = p.x + lado * brazo,
    z = p.z + frente * brazo;
  const lejos = smoothstep(alcance, 20, 37);
  const rezago = Math.max(0, lado * (pos.x - p.x) + frente * (pos.z - p.z));
  const alArbol =
    (1 - smoothstep(Math.hypot(p.x - 11.19, p.z - 3.13), 1.721, 7.23)) * smoothstep(-frente, 0.468, 0.916);
  const mira = p.y + 1.116 + 0.525 * lejos + 0.774 * alArbol - 0.498 * rezago - 0.474 * Math.max(0, p.y - pos.y);
  const pared = smoothstep(z + 0.24 * x, -5.117, 0.341) * (1 - smoothstep(x, 7.219, 12.681));
  const risco = smoothstep(x, 3.239, 9.876) * smoothstep(z, -3.517, 2.127);
  const copa = 1 - smoothstep(Math.hypot(x - 12.31, z - 8.465), 5.521, 9.115);
  let y = Math.max(
    6.513 + 5.623 * pared,
    6.214 + 6.594 * risco,
    5.653 + 7.61 * copa,
    mira + brazo * (0.713 + 0.201 * lejos - 0.212 * alArbol),
  );
  // Al girar hacia el interior del barranco, una cresta puede ocultar
  // al viajero aunque la cámara ya esté por encima de la tierra.
  // El mismo perfil que pinta la malla, desde el viajero hasta el objetivo.
  const pie = pos.y + 0.463;
  for (let i = 1; i <= 96; i++) {
    const u = i / 96;
    const h = suelo(lerp(pos.x, x, u), lerp(pos.z, z, u)) + 0.814 * u;
    y = Math.max(y, pie + (h - pie) / u);
  }
  const pendiente = (y - mira) / brazo;
  lente(c, Math.hypot(1, pendiente) * clamp(c.aspect * 1.063, 0.465 + 0.216 * lejos, 1) * (0.911 - 0.158 * alArbol));
  c.position.set(x, y, z);
  c.lookAt(p.x, mira, p.z);
  return pendiente;
}
type Vista = [number, number, number, number, number, number, number, number];
export function mirarGaroe(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const f = (1 - Math.cos(giro)) * 0.5,
    u = Math.sin(giro);
  const ver = (a: Vista, b: Vista, dx = 0, dz = 0) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, Math.min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.128));
    c.position.set(v(0) + dx * u, v(1), v(2) + dz * u);
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'centro':
      return ver(
        [-27.18, 10.285, -4.3, -24.362, 9.271, 3.869, 0.893, 0.792],
        [-23.893, 9.692, 3.76, -26.883, 9.312, 5.111, 0.932, 0.722],
        1.213,
        -0.212,
      );
    case 'lomas':
      return ver(
        [-13.328, 8.245, -6.003, -3.984, 6.14, -11.364, 0.764, 0.746],
        [-11.241, 7.872, -9.202, -6.659, 7.346, -35.182, 0.903, 0.764],
      );
    case 'herrerillo':
      return ver(
        [x - 0.038, y + 0.643, z + 1.694, x, y, z, 1.31, 1.123],
        [x + 0.892, y + 0.268, z + 1.168, x, y, z, 1.462, 1.226],
      );
    case 'bocas':
      return ver(
        [12.263, 2.686, -4.358, 14.779, 2.052, -0.589, 0.959, 0.861],
        [7.411, 5.294, -6.927, 12.579, 2.453, 0.319, 0.73, 0.676],
        -0.147,
        -1.286,
      );
    case 'arbol':
      return ver(
        [12.76, 6.857, -0.715, x, 6.663, z, 0.531, 0.529],
        [9.838, 4.528, 3.292, 12.856, 4.574, 8.159, 0.733, 0.649],
        -0.293,
        -0.417,
      );
    case 'hoja':
      return ver(
        [9.958, 6.452, 6.522, 10.628, 5.367, 7.478, 1.43, 1.263],
        [10.162, 5.287, 6.199, 10.517, 5.317, 7.436, 1.674, 1.326],
        0.063,
        -0.085,
      );
    case 'agua':
      return ver(
        [17.364, 5.514, -9.454, 21.799, 1.512, -4.478, 0.879, 0.748],
        [19.221, 2.961, -5.132, 20.509, 1.518, -2.772, 0.923, 0.822],
        -0.262,
        -0.109,
      );
    case 'rana':
      return ver(
        [x + 0.647, y + 0.794, z - 1.446, x, y, z, 1.352, 1.248],
        [x + 0.206, y + 0.271, z - 0.979, x, y, z, 1.316, 1.216],
      );
    case 'vuelta':
      return ver(
        [26.826, 4.279, -8.326, 13.633, 3.264, -7.284, 0.93, 0.799],
        [23.213, 4.869, -11.698, 11.38, 4.856, 2.107, 0.712, 0.736],
      );
  }
}
