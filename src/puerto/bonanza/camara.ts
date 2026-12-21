import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import { EJE, local } from '../sitios/bonanza-plano';

const { cos, sin, abs, max, hypot, min } = Math;
const { smoothstep, lerp, clamp } = T.MathUtils;
function lente(c: T.PerspectiveCamera, zoom: number) {
  if (c.zoom === zoom) return;
  c.zoom = zoom;
  c.updateProjectionMatrix();
}
export function seguirBonanza(
  c: T.PerspectiveCamera,
  p: T.Vector3,
  pos: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const lejos = smoothstep(alcance, 21, 49);
  // Acortar la pluma junto al monte evita dejar el visor dentro de la
  // pared cuando se sigue al viajero por la curva.
  const muro = (x: number, z: number) =>
    max(0.244 * x - z - 14, -x - 0.256 * z - 31.169, hypot(min(0, x + 12.84), min(0, z - 3.74)) - 20.899);
  const r0 = alcance * 0.638;
  const r = r0 * (1 - 0.381 * smoothstep(muro(p.x + r0 * lado, p.z + r0 * frente), 0.64, 11.67));
  const x = p.x + r * lado,
    z = p.z + r * frente;
  const abertura = smoothstep(-frente, 0.43, 0.885) * (1 - smoothstep(abs(p.x), 6.279, 16.366));
  const salida = max(0, (pos.x - p.x) * lado + (pos.z - p.z) * frente);
  const y = p.y + 1.126 - 0.621 * salida + 0.516 * abertura - 0.668 * max(0, p.y - pos.y);
  const risco = muro(x, z);
  const bajoTunel = smoothstep(x, 5.861, 12.113) * (1 - smoothstep(z, 1.341, 9.248));
  const h = max(
    y + r * (0.568 + 0.21 * lejos - 0.184 * abertura),
    5.812 + 16.09 * smoothstep(risco, 0.1, 8.446) + 24.01 * smoothstep(risco, 8.446, 20.796),
    6.145 + 19.65 * bajoTunel + 13.371 * smoothstep(x, 12.884, 23.23),
    5.822 + 4.643 * (1 - smoothstep(hypot(x - 6.351, z + 7.61), 1.586, 4.355)),
  );
  const pendiente = (h - y) / r;
  const escala = max(
    0.581 + 0.109 * lejos + 0.336 * smoothstep(pendiente, 0.891, 2.067),
    clamp(c.aspect, 0, 1) * (0.878 - 0.25 * abertura),
  );
  lente(c, (hypot(1, pendiente) * escala * r) / r0);
  c.position.set(x, h, z);
  c.lookAt(p.x, y, p.z);
  return pendiente;
}
type Vista = [number, number, number, number, number, number, number, number];
export function mirarBonanza(
  c: T.PerspectiveCamera,
  p: NonNullable<Rincon['detalle']>,
  giro: number,
  ampliacion: number,
) {
  const f = (1 - cos(giro)) * 0.5,
    u = sin(giro);
  const ver = (a: Vista, b: Vista) => {
    const v = (i: number) => lerp(a[i], b[i], f);
    lente(c, min(v(6), v(7) * c.aspect) * clamp(ampliacion, 0.8, 1.147));
    c.position.set(v(0), v(1), v(2));
    c.lookAt(v(3), v(4), v(5));
  };
  const { x, y, z } = p;
  switch (p.motivo) {
    case 'paso':
      return ver(
        [-1.017, 6.51, -11.189, 9.966, 6.491, -7.924, 0.887, 0.651],
        [2.816, 7.823, 0.405, 9.781, 5.981, -8.178, 0.67, 0.497],
      );
    case 'via':
      return ver(
        [5.924, 5.867, -3.621, 10.199, 5.646, -2.564, 0.829, 0.619],
        [7.356, 6.734, -0.661, 11.561, 3.078, 15.854, 0.661, 0.624],
      );
    case 'arco': {
      // Frente al túnel, volar más alto y pegado al roque. En sentido
      // contrario hay espacio para rodearlo por mar a distancia constante.
      const curva = Math.abs(Math.atan2(u, cos(giro))) / Math.PI;
      const t = lerp(-2.6947, EJE.angulo - 0.01775 - (u < 0 ? 0 : 2 * Math.PI), curva);
      const costa = max(u, 0),
        radio = 19.7 - costa * 9.018;
      const altura = lerp(6.884, 4.654, f) + abs(u) * (u < 0 ? 2.946 : 5.184);
      const zoom = (1 - 0.405 * costa) * lerp(0.769, 0.905, f) * (1 - 0.108 * abs(u));
      const encuadre = lerp(0.857, 0.991, f) - 0.159 * max(0, -u) * smoothstep(f, 0.44, 0.692);
      lente(c, min(zoom, c.aspect * 0.716 * (1 - 0.398 * costa)) * encuadre * clamp(ampliacion, 0.8, 1.147));
      c.position.set(EJE.x + radio * sin(t), altura, EJE.z + radio * cos(t));
      c.lookAt(EJE.x, lerp(2.372, 3.484, f) - 0.638 * abs(u), EJE.z);
      return;
    }
    case 'salado':
      return ver(
        [x - 1.771, y + 0.411, z - 1.623, x, y + 0.095, z, 1.075, 0.85],
        [x + 1.163, y + 1.266, z + 0.135, x, y + 0.226, z, 0.786, 0.699],
      );
    case 'callaos':
      return ver(
        [x + 1.442, y + 2.799, z + 2.379, x + 0.372, -0.581, z + 0.642, 0.836, 0.703],
        [-12.123, 0.99, -0.385, -14.421, -0.543, -0.998, 1.067, 0.877],
      );
    case 'dique':
      return ver(
        [-20.66, 6.35, -1.051, x, y + 0.65, z, 0.526, 0.492],
        [-12.368, 7.613, 2.773, x, y - 0.516, z, 0.793, 0.57],
      );
    case 'charran':
      return ver(
        [x + 3.89, y + 1.492, z - 2.627, x, y - 0.063, z, 1.062, 0.897],
        [x + 1.889, y + 0.559, z - 1.976, x, y + 0.036, z, 0.791, 0.817],
      );
    case 'ventana': {
      // La vuelta por el lado alto recorre además todo el ancho del dique.
      // Al verlo de canto abrimos el plano para enseñar la cresta y el pie.
      const lado = u * u;
      const distancia = u < 0 ? 17.064 : 10.77;
      const ojo = lerp(4.656, 4.921, f) + u * distancia;
      const altura = lerp(1.728, 1.253, f) + abs(u) * (u < 0 ? 6.684 : 3.943);
      const zoom = lerp(1.115, 1.323, f);
      const vertical = lerp(1.032, 1.139, f);
      lente(
        c,
        lerp(min(zoom, vertical * c.aspect), min(0.519, 0.422 * c.aspect), lado) * clamp(ampliacion, 0.8, 1.147),
      );
      c.position.set(...local(ojo, altura, lerp(-9.821, 6.93, f)));
      c.lookAt(...local(lerp(4.576, 4.626, f) * (1 - lado), lerp(lerp(1.586, 1.236, f), 4.106, lado), 0));
      return;
    }
    case 'bahia':
      return ver(
        [-23.328, 7.262, 8.386, -31.518, 4.276, 22.764, 0.636, 0.46],
        [-11.27, 8.166, 24.417, -24.959, 3.881, 8.173, 0.727, 0.512],
      );
  }
}
