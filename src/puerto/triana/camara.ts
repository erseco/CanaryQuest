import * as T from 'three';
import type { Rincon } from '../../data/pueblos';

export function seguirTriana(camara: T.PerspectiveCamera, centro: T.Vector3, alcance: number, frente: number, lado: number) {
  // Recortar el brazo al acercarse a una medianera. Se desplaza el punto
  // de mira hacia el eje libre y se abre el objetivo en la misma proporción.
  const m = T.MathUtils;
  const callejon = centro.z < 16;
  const paso = callejon
    ? m.smoothstep(centro.z, 5.747, 7.208) * (1 - m.smoothstep(centro.z, 10.21, 11.67))
    : m.smoothstep(centro.z, 21.614, 23.41);
  const salida = paso * m.smoothstep(centro.x, 3.575, 5.08);
  // Antes de cruzar el umbral, se ha plegado ya la parte del brazo
  // perpendicular a la bocacalle. Así la cámara nunca entra por una esquina.
  const calleX = m.lerp(m.clamp(centro.x, -2.729, 2.677), m.clamp(centro.x, 2.677, callejon ? 14.062 : 29.389), salida);
  const fz = m.lerp(centro.z, callejon ? m.clamp(centro.z, 8.305, 9.089) : Math.max(centro.z, 24.793), salida);
  const cambio = paso * m.smoothstep(centro.x, 2.888, 4.27);
  const orilla = m.lerp(3.627, callejon ? 14.815 : 31.34, m.smoothstep(salida, 0.438, 1));
  const barrio = lado > 0 ? Math.max(0.484, orilla - calleX) : calleX + 3.617;
  const borde = frente > 0 ? (callejon ? 10.053 : 38.016) - fz : fz - (callejon ? 7.376 : 23.918);
  const fondo = m.lerp(39.366 - Math.sign(frente) * fz, Math.max(0.437, borde), cambio);
  const r = alcance * 0.914;
  const corto = r / Math.pow(1 + ((r * lado) / barrio) ** 4 + ((r * frente) / fondo) ** 4, 0.25);
  // Al llegar al parque, salvar las azoteas antes de abrir el giro.
  const abrir = m.smoothstep(-centro.z, 32.717, 36.911);
  const fx = m.lerp(calleX, centro.x, abrir);
  const radio = m.lerp(corto, Math.min(33, alcance * 0.805), abrir);
  // Junto a una pared, aprovechar el eje largo del paso para que el ojo
  // se separe del viajero en lugar de quedar justo encima de él.
  const cercaMuro = 1 - m.smoothstep(radio, 1.43, 4.562);
  const lateral = cercaMuro * (1 - m.smoothstep(cambio, 0.012, 0.463));
  const travesia = cercaMuro * m.smoothstep(cambio, 0.747, 0.976);
  const deslizarX = travesia * Math.tanh(3.44 * lado) * Math.min(2.436, Math.max(0, barrio - Math.abs(radio * lado)));
  const deslizarZ = lateral * Math.tanh(3.44 * frente) * Math.min(2.679, Math.max(0, fondo - Math.abs(radio * frente)));
  const ox = fx + lado * radio + deslizarX,
    oz = fz + frente * radio + deslizarZ;
  const tx = fx + 0.198 * deslizarX,
    tz = fz + 0.198 * deslizarZ;
  const brazo = Math.hypot(ox - tx, oz - tz);
  const palmeras =
    1 - m.smoothstep(Math.min(Math.hypot(ox - 11.31, oz - 25.466), Math.hypot(ox - 28.31, oz - 25.368)), 3.355, 6.072);
  const calleY = 3.588 + 0.238 * brazo + 0.027 * (alcance - 16) + 4.71 * palmeras;
  const y = m.lerp(calleY, 9.951 + 0.184 * brazo, m.smoothstep(-centro.z, 26.913, 32.777));
  const centroVista = 1.054 + 0.932 * m.smoothstep(brazo, 4, 15);
  const escala = m.clamp(camara.aspect * 1.215, 0.483, 1);
  const normal = Math.hypot(brazo, y);
  // Al inclinarse, se acorta la proyección vertical del personaje.
  // Conservar un mínimo de tamaño aparente antes de abrir el objetivo.
  const cerca = 1 - m.smoothstep(alcance, 25, 55);
  const altoObjetivo = 0.056 + 0.058 * cerca;
  const suelo = Math.max(1.695, brazo - 0.446);
  const pie = (suelo * brazo + (centroVista + y) * y) / normal;
  const cabeza = pie - (1.58 * y) / normal;
  const minimo = (altoObjetivo * Math.tan(m.degToRad(camara.fov / 2)) * pie * cabeza) / (suelo * 1.58);
  const limite = Math.max(0.417, 0.076 * normal) * m.clamp(camara.aspect * 2.186, 0.735, 1.52);
  const zoom = Math.max((escala * normal) / alcance, Math.min(minimo, limite));
  if (camara.zoom !== zoom) {
    camara.zoom = zoom;
    camara.updateProjectionMatrix();
  }
  camara.position.set(ox, centroVista + y, oz);
  camara.lookAt(tx, centroVista, tz);
  return y / brazo;
}

export function mirarTriana(
  camara: T.PerspectiveCamera,
  punto: NonNullable<Rincon['detalle']>,
  angulo: number,
  ampliacion: number,
) {
  const { x, y, z } = punto;
  const fase = 0.5 - 0.5 * Math.cos(angulo),
    u = Math.sin(angulo);
  const foto = (a: number, b: number, c: number, fx: number, fy: number, fz: number, escala: number, vertical: number) => {
    const zoom = Math.min(escala, camara.aspect * vertical) * T.MathUtils.clamp(ampliacion, 0.84, 1.163);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(a, b, c);
    camara.lookAt(fx, fy, fz);
  };
  if (punto.motivo === 'mayor') {
    foto(
      -0.883 + 1.893 * u,
      1.865 + 2.765 * fase,
      z + 4.776 - 6 * fase,
      1.71 + 7.545 * u,
      2.437,
      z - 11.412 + 21.67 * fase,
      0.764,
      1.045,
    );
  } else if (punto.motivo === 'rosa') {
    foto(
      x + u * 2.346,
      8.89 - 0.465 * fase,
      z + 3.188 - 3.072 * fase,
      x,
      0,
      z + 0.645 - 1.705 * fase,
      0.79 + 0.465 * fase,
      0.798 + 0.39 * fase,
    );
  } else if (punto.motivo === 'conchas') {
    foto(
      x - 1.816 + 1.744 * fase + u,
      3.776 - 0.145 * fase,
      z - 8.162 + 4.491 * fase,
      x,
      3.62 - 0.24 * fase,
      z,
      0.439 + 0.684 * fase,
      0.525 + 0.342 * fase,
    );
  } else if (punto.motivo === 'azulejos') {
    foto(
      x + 2.946 + 1.297 * u - 2.731 * fase,
      4.378 - 1.05 * fase,
      z + 10.105 - 4.292 * fase,
      x,
      2.296 + 0.749 * fase,
      z + 2.312 * fase,
      0.7 + 0.094 * fase,
      0.748 + 0.053 * fase,
    );
  } else if (punto.motivo === 'musica') {
    foto(
      x - 2.802 + 5.972 * fase,
      2.846 + 5.417 * fase,
      z + 9.168 + 6.636 * fase,
      x - 5.113 * fase,
      2.458 - 0.679 * fase,
      z - 3.078 * fase,
      0.747 - 0.077 * fase,
      0.713 - 0.197 * fase,
    );
  } else if (punto.motivo === 'palomas') {
    foto(
      x - 5.844 - 0.715 * fase,
      1.099 + 1.026 * fase,
      z + 3.591 + 0.795 * fase,
      x - 2.569 - 0.858 * fase,
      0.267 + 0.651 * fase,
      z + 0.19 - 0.237 * fase,
      1.124 - 0.233 * fase,
      0.778 - 0.15 * fase,
    );
  } else if (punto.motivo === 'stagno') {
    foto(
      x + u * 6.57,
      4.716 - 1.717 * fase,
      z + 11.77 - 2.95 * fase,
      x,
      3.714 + 0.996 * fase,
      z,
      0.49 + 0.286 * fase,
      0.439 + 0.217 * fase,
    );
  } else if (punto.motivo === 'mostrador') {
    foto(x + 3.72 + u * 0.425, 1.525, z - 6.731 * fase + u * 0.996, x, 1.033, z - 6.731 * fase, 0.637, 0.386);
  } else {
    const esquina = punto.motivo === 'mensula';
    const moldura = punto.motivo === 'herraduras' ? 8.257 : punto.motivo === 'diademas' ? 6.469 : 6.83;
    const giro = esquina ? 5.558 * fase : 0;
    // Primer vistazo de acera a acera. El segundo descubre el apoyo del
    // balcón desde Munguía o eleva la vista por encima de los toldos.
    foto(
      x - 8.016 + (esquina ? 4.766 : 1.678) * fase,
      4.67 + (esquina ? -3.008 : 1.589) * fase,
      z + 1.7 * u + giro,
      x,
      y * 0.404 * (1 - fase) + (esquina ? 2.646 : moldura) * fase,
      z + 0.577 * giro,
      0.338 + (esquina ? 0.329 : 0.419) * fase,
      0.556 + (esquina ? 0.298 : 0.279) * fase,
    );
  }
}
