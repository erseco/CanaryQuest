import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import { delante, PUESTOS } from './mercado-plano';

const { smoothstep, lerp, clamp } = T.MathUtils;

/** En el centro de la plaza se ve la torre completa. Al dejar su eje el
 * brazo sube por encima de los tejados, incluidos los de las medianías. */
export function seguirTeror(camara: T.PerspectiveCamera, centro: T.Vector3, alcance: number, frente: number, lado: number) {
  const { x, y, z } = centro;
  const lejos = smoothstep(alcance, 21, 38);
  const calle = smoothstep(x, 6.8, 15.5) * (1 - smoothstep(x, 40, 47));
  const largo = alcance * 0.822;
  const brazo = largo * (1 - 0.324 * calle * frente ** 2 * (1 - lejos));
  const ox = x + lado * brazo,
    oz = z + frente * brazo;
  const dentro = (x0: number, x1: number, z0: number, z1: number, margen: number) =>
    1 - smoothstep(Math.max(x0 - ox, ox - x1, z0 - oz, oz - z1), 0, margen);
  const plaza =
    dentro(-7, 7, 14.5, 33, 5.3) *
    smoothstep(frente, 0.931, 0.996) *
    smoothstep(z, -0.45, 7) *
    (1 - smoothstep(Math.abs(x), 2.45, 8.5)) *
    (1 - lejos);
  const monte = 1 - smoothstep(oz, -29.8, -22.3);
  const torre = dentro(6.11, 10.43, -3.9, 0.68, 5.63);
  const iglesia = dentro(-7.12, 7.1, -24.34, 0.38, 5.07);
  const cupula = dentro(-3.85, 3.8, -21.65, -14.13, 3.84);
  const pendiente = 0.441 + 0.34 * lejos + 0.54 * calle * frente ** 2;
  const mirar = y + lerp(1.058 + 0.025 * (alcance - 18), 4.994, plaza);
  const alto = Math.max(
    lerp(8.818 + 4.141 * monte, 6.148, plaza),
    17.68 * torre,
    13.425 * iglesia,
    15.46 * cupula,
    mirar + lerp(pendiente, 0.162, plaza) * brazo,
  );
  const oblicua = (alto - mirar) / brazo;
  const escala = clamp(camara.aspect * 1.433, 0.595, 1);
  const zoom =
    Math.sqrt(1 + oblicua ** 2) *
    lerp(0.949, 0.591, plaza) *
    escala *
    (brazo / largo) *
    lerp(1, 1.31, smoothstep(oblicua, 0.629, 1.31));
  if (camara.zoom !== zoom) {
    camara.zoom = zoom;
    camara.updateProjectionMatrix();
  }
  camara.position.set(ox, alto, oz);
  camara.lookAt(x, mirar, z);
  return oblicua;
}

/** Cada segunda página acerca la mirada al detalle mencionado. Al girar
 * a mano, el recorrido de ida y vuelta siempre queda dentro de la calle. */
export function mirarTeror(
  camara: T.PerspectiveCamera,
  punto: NonNullable<Rincon['detalle']>,
  angulo: number,
  ampliacion: number,
) {
  const { x, y, z, motivo } = punto;
  const u = Math.sin(angulo),
    f = (1 - Math.cos(angulo)) * 0.5;
  const vista = (a: number, b: number, c: number, tx: number, ty: number, tz: number, k: number, vertical: number) => {
    const zoom = Math.min(k, vertical * camara.aspect) * clamp(ampliacion, 0.8, 1.121);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(a, b, c);
    camara.lookAt(tx, ty, tz);
  };
  switch (motivo) {
    case 'plaza': {
      vista(
        -0.436 - 3.243 * f + 1.314 * u,
        3.858 - 2.122 * f,
        19.617 - 13.462 * f,
        lerp(0.512, x, f),
        lerp(5.06, y, f),
        1.21 + 2.361 * f,
        0.517 + 0.311 * f,
        0.588 + 0.248 * f,
      );
      break;
    }
    case 'basilica':
      vista(
        -1.972 * (1 - f) + 1.285 * u,
        1.567 + 4.032 * f,
        13.923 - 9.777 * f,
        x,
        y + 2.063 * f,
        z,
        0.769 + 0.232 * f,
        0.557 + 0.447 * f,
      );
      break;
    case 'bronce':
      vista(
        -1.76 * (1 - f) + 0.913 * u,
        3.326 + 5.357 * f,
        14.53 - 9.213 * f,
        x,
        y - 1.947 + 1.447 * f,
        z,
        0.791 - 0.104 * f,
        0.728 - 0.294 * f,
      );
      break;
    case 'amarilla':
      vista(
        2.567 + 1.387 * f + 1.448 * u,
        1.916 + 8.432 * f,
        16.889 - 14.379 * f,
        x,
        y - 3.123 + 3.388 * f,
        z,
        0.545 + 0.273 * f,
        0.864 - 0.186 * f,
      );
      break;
    case 'teresa':
      vista(
        lerp(16.944, 15.895, f) + 1.576 * u * u,
        2.413 + 1.284 * Math.sin(f * Math.PI) - 0.984 * f,
        1.831 - 8.665 * f,
        lerp(x, 14.224, f),
        lerp(1.924, 1.138, f),
        lerp(-6.481, -9.763, f),
        0.582 + 0.191 * f,
        0.413 + 0.133 * f,
      );
      break;
    case 'pinoTallado':
      vista(
        15.772 + 2.155 * f + 0.526 * u,
        1.631 + 2.19 * f,
        -6.913 - 2.497 * f,
        x,
        y + 1.312 * f,
        z + 0.721,
        0.461 + 0.202 * f,
        0.563 + 0.103 * f,
      );
      break;
    case 'alpispa':
      vista(
        lerp(19.918, x + 0.396, f) + 0.718 * u,
        lerp(2.07, y + 0.104, f),
        0.685 - 2.508 * f,
        x,
        lerp(1.386, y - 0.036, f),
        z - 0.879 * (1 - f),
        0.867 + 0.191 * f,
        0.647 + 0.167 * f,
      );
      break;
    case 'alameda':
      vista(
        lerp(10.636, 12.26, f) + 0.311 * u,
        lerp(2.121, 3.366, f),
        lerp(-13.42, -26.765, f),
        lerp(12.414, 2.42, f),
        lerp(2.366, 7.728, f),
        lerp(-21.78, -19.158, f),
        0.611 - 0.141 * f,
        0.538 - 0.117 * f,
      );
      break;
    case 'huerta':
    case 'horno':
    case 'miel': {
      const lado = PUESTOS[motivo].muestra;
      const ojo = delante(motivo, lado * (0.573 * f - 0.18) + 0.47 * u, 5.726 - 3.183 * f);
      const centro = delante(motivo, lado * f, 0.423 + 0.382 * f);
      vista(ojo.x, 1.798 + 0.249 * f, ojo.z, centro.x, 1.607 - 0.491 * f, centro.z, 0.776 + 0.209 * f, 0.592 + 0.185 * f);
      break;
    }
    case 'episcopal':
      vista(
        7.573 + 5.413 * f,
        1.601 + 2.818 * f,
        -20.114 - 1.356 * f + 1.336 * u,
        x - 0.231,
        y - 0.688 + 1.787 * f,
        z,
        0.679 + 0.108 * f,
        0.378 + 0.149 * f,
      );
      break;
    case 'cruzSiglo':
      vista(
        25.291 + 0.216 * u,
        2.244 + 0.461 * f,
        -20.376 - 4.439 * f,
        x,
        y - 0.328 + 0.584 * f,
        z,
        0.714 + 0.223 * f,
        0.661 + 0.349 * f,
      );
      break;
    case 'esfera':
      vista(
        20.412 + 6.452 * f,
        2.299 + 0.625 * f,
        -21.418 + 0.614 * u,
        x - 0.216,
        y - 0.418 + 0.307 * f,
        z,
        0.659 + 0.05 * f,
        0.433 + 0.234 * f,
      );
      break;
    case 'patronos': {
      // Doblar la esquina antes de entrar en la bocacalle de Herrería.
      const lado = smoothstep(f, 0.273, 0.78);
      const giro = smoothstep(f, 0, 0.255) * (1 - smoothstep(f, 0.794, 1));
      vista(
        lerp(9.784, 22.228, lado),
        1.47 + 1.384 * f,
        6.386 + 4.938 * giro - 0.381 * f,
        lerp(x, 18.86, lado),
        y - 0.694 * f + 0.28 * u,
        z + 2.18 * giro,
        0.361 - 0.007 * f,
        0.256 + 0.06 * f,
      );
      break;
    }
    case 'calle':
      vista(
        15.96 + 10.024 * f,
        1.51 + 1.529 * f,
        11.26 - 0.984 * f,
        26.195 + 1.458 * u,
        2.533 + 1.268 * f,
        10.424 + 3.028 * f,
        0.707 - 0.189 * f,
        0.82 - 0.502 * f,
      );
      break;
    case 'henriquez':
      vista(
        x - 3.116 + 4.732 * f + 1.054 * u,
        2.198 + 0.641 * f,
        13.139 - 0.904 * f,
        x + 0.421 * u,
        y - 0.122 - 2.118 * f,
        z + 0.263,
        0.563 + 0.171 * f,
        0.412 + 0.237 * f,
      );
      break;
    case 'telegrafo':
      vista(
        x + 1.926 - 1.841 * f + u,
        1.36 + 3.106 * f,
        9.174 + 0.597 * f + 0.683 * u * u,
        x - 0.063,
        y + 0.994 * f,
        z - 0.243,
        0.516 + 0.4 * f,
        0.486 + 0.262 * f,
      );
      break;
    case 'barberia':
      vista(
        x - 0.638 - 1.724 * f + u * 0.253,
        1.339 + 0.133 * f,
        11.247 + 0.152 * f,
        x - 0.574 - 1.016 * f,
        y + 0.412 * f,
        z - 0.125,
        0.739 + 0.22 * f,
        0.801 + 0.043 * f,
      );
      break;
    case 'chorizo':
      vista(
        x - 0.911 - 1.096 * f + 0.595 * u,
        1.078 + 0.684 * f,
        10.512 + 2.96 * f,
        x - 0.949 + 0.951 * f,
        y - 0.555 + 1.051 * f,
        z + 0.103,
        0.722 - 0.133 * f,
        0.531 + 0.037 * f,
      );
      break;
  }
}
