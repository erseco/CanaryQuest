import * as T from 'three';
import type { Rincon } from '../../data/pueblos';

const { smoothstep, lerp, clamp } = T.MathUtils;

/** Por el centro de Santa Ana, el horizonte cabe entre las palmeras.
 * Al girar o entrar en una calle, levantar el ojo por encima del caserío
 * sin cambiar el tamaño del viajero al pasar junto a las torres. */
export function seguirVegueta(
  camara: T.PerspectiveCamera,
  centro: T.Vector3,
  alcance: number,
  frente: number,
  lado: number,
) {
  const { x, z } = centro;
  const largo = alcance * 0.823;
  const limite = Math.max(5.983, lado > 0 ? 16.313 - x : x + 15.634);
  const dentroPlaza = 1 - smoothstep(Math.max(-x - 16.5, x - 17.5, z - 13.45), 0, 4.131);
  const brazo = lerp(
    largo,
    largo / Math.pow(1 + ((largo * lado) / limite) ** 8, 0.125),
    dentroPlaza * (1 - smoothstep(alcance, 19, 44)),
  );
  const ox = x + lado * brazo,
    oz = z + frente * brazo;
  const lejos = smoothstep(alcance, 19, 32);
  const dentro = (x0: number, x1: number, z0: number, z1: number, margen: number) =>
    1 - smoothstep(Math.max(x0 - ox, ox - x1, z0 - oz, oz - z1), 0, margen);
  const plaza = dentro(-15.247, 13.545, 5.32, 6.881, 1.624);
  const columnas = dentro(-13.833, 13.866, -0.166, 12.284, 5.431);
  const catedral = dentro(17.614, 30.23, -0.891, 13.04, 3.985);
  const consistorio = dentro(-18.561, -16.21, 0.573, 11.67, 4.822);
  const eje =
    (1 - lejos) *
    plaza *
    smoothstep(-lado, 0.863, 0.997) *
    (1 - smoothstep(Math.abs(z - 6.1), 1.447, 4.114)) *
    (1 - smoothstep(Math.abs(x + 0.934), 2.453, 10.31));
  const portico = 1 - smoothstep(-x, 15.045, 17.953);
  const altura = Math.max(
    7.765 + 1.837 * columnas - 3.794 * plaza,
    9.573 * consistorio,
    14.641 * catedral,
    5.832 + 0.22 * (alcance - 17),
  );
  const mirar = lerp(0.636 + 0.044 * alcance, 4.416, eje) * (0.68 + 0.32 * portico);
  const alto = Math.max(altura, mirar + (0.427 + 0.45 * lejos) * brazo * (1 - eje));
  const oblicua = (alto - mirar) / brazo;
  const escala = clamp(camara.aspect * 1.396, 0.569, 1);
  // Desde arriba el cuerpo se acorta. Compensar una parte, sobre
  // todo en una pantalla estrecha, para distinguir aún la postura.
  const realce = lerp(1, 1.456, smoothstep(oblicua, 0.629, 1.36));
  const zoom = realce * Math.sqrt(1 + oblicua ** 2) * lerp(0.889, 0.763, eje) * escala * (brazo / largo);
  if (camara.zoom !== zoom) {
    camara.zoom = zoom;
    camara.updateProjectionMatrix();
  }
  camara.position.set(ox, alto, oz);
  camara.lookAt(x, mirar, z);
  return oblicua;
}

/** La segunda mirada sigue en el mismo sitio. El giro desplaza la cámara
 * hacia la pieza que menciona el texto, con espacio a los lados en vertical. */
export function mirarVegueta(
  camara: T.PerspectiveCamera,
  punto: NonNullable<Rincon['detalle']>,
  angulo: number,
  ampliacion: number,
) {
  const { x, y, z, motivo } = punto;
  const u = Math.sin(angulo),
    f = (1 - Math.cos(angulo)) * 0.5;
  const vista = (a: number, b: number, c: number, tx: number, ty: number, tz: number, k: number, vertical: number) => {
    const zoom = Math.min(k, vertical * camara.aspect) * clamp(ampliacion, 0.821, 1.197);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(a, b, c);
    camara.lookAt(tx, ty, tz);
  };
  switch (motivo) {
    case 'plaza': {
      // La mirada recorre la explanada y se vuelve hacia el Ayuntamiento.
      const r = 1 - 2 * f;
      vista(
        -12.137 * r,
        3.126 + 9.217 * u * u,
        z + 3.1 * u,
        9.114 * r,
        4.804 - 2.105 * f - 2.355 * u * u,
        z,
        0.609 + 0.159 * f - 0.208 * u * u,
        0.791 + 0.159 * f,
      );
      break;
    }
    case 'canes':
      vista(
        16.782 - 0.291 * f + u * 0.851,
        1.395 + 0.644 * f,
        5.802 + 0.926 * f + u * 0.895,
        x - 0.119,
        y,
        z + 5.969 * f,
        0.976,
        0.648,
      );
      break;
    case 'catedral':
      vista(1.296 + 8.589 * f, 3.407 + 4.188 * f, z + 1.853 * u, x, y + 0.961 * f, z, 0.656 + 0.627 * f, 0.637 + 1.063 * f);
      break;
    case 'palacio':
      vista(
        x - 0.07 + 8.106 * f + u * 0.965,
        2.227 + 1.032 * f,
        z + 5.372 - 0.376 * f,
        x + 6.621 * f,
        y + 1.264 * f,
        z - 0.32 * f,
        0.598 + 0.461 * f,
        0.417 + 0.358 * f,
      );
      break;
    case 'regente':
      vista(
        x + 1.534 + 0.854 * u,
        3.115 + 0.606 * f,
        z + 5.151 - 1.209 * f,
        x + 0.081 * f,
        y + 1.734 * f,
        z,
        0.414 + 0.318 * f,
        0.306 + 0.189 * f,
      );
      break;
    case 'arcos':
      vista(-1.655 - 8.526 * f, 2.741 + 4.153 * f, z - u * 2.151, x, y + 2.812 * f, z, 0.955 + 0.13 * f, 0.816 + 0.312 * f);
      break;
    case 'castillo':
      vista(
        x + 0.258 + 0.812 * u + 3.777 * f,
        2.364 - 1.058 * f,
        z - 3.219 + 1.102 * f,
        x + 2.8 * f,
        y + 0.273 * f,
        z - 0.363 * f,
        0.418 + 0.553 * f,
        0.172 + 0.578 * f,
      );
      break;
    case 'naranjos':
      vista(
        22.964 + 1.251 * u - 1.368 * f,
        6.612 - 1.289 * f,
        16.125 - 1.263 * f,
        22.513 + 0.457 * f,
        2.541 + 0.33 * f,
        13.933 - 0.19 * f,
        0.508 + 0.189 * f,
        0.282 + 0.498 * f,
      );
      break;
    case 'pilar':
      vista(
        x + 1.576 + u * 0.61,
        1.865 + 2.185 * f,
        z + 2.428 + 0.484 * f,
        x,
        y + 0.074 + 1.343 * f,
        z - 2.781 * f,
        0.715 - 0.26 * f,
        0.872 - 0.482 * f,
      );
      break;
    case 'fuente':
      vista(
        -29.398 - 5.485 * f,
        3.596 - 1.584 * f,
        17.352 - 2.208 * f + u * 0.874,
        x + 4.52 * f,
        y + 0.654 * f,
        z + 3.6 * f,
        0.618 - 0.012 * f,
        0.575 + 0.126 * f,
      );
      break;
    case 'colon':
      vista(
        38.788 + 1.297 * u + 3.684 * f,
        2.282 + 1.046 * f,
        8.371 - 2.842 * f,
        x + 3.1 * f,
        y + 0.775 * f,
        z + 0.347 * f,
        0.563 + 0.431 * f,
        0.379 + 0.366 * f,
      );
      break;
  }
}
