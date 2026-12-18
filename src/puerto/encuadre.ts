import * as T from 'three';
import type { Plano, Rincon } from '../data/pueblos';

export const DISTANCIA_INICIAL = 25.5;

/** Sigue al viajero también en llano. El centro conserva la cota del camino
 * para que cambiar el zoom no altere la inclinación de las cuestas. */
export function seguirPaseo(
  camara: T.PerspectiveCamera, centro: T.Vector3, pos: T.Vector3, plano: Plano,
  angulo: number, distancia: number, alto: number, dt: number, pendienteAnterior?: number,
) {
  const alcance = distancia * (camara.aspect < 1 ? 1.06 : 1);
  // Amortiguar las pisadas sin perder de vista al viajero en una rampa corta.
  // En vertical, compartir el plano entre quien maneja el pescante y la falúa.
  const amarre = plano.sitio === 'frontera' && camara.aspect < 0.85
    ? (1 - T.MathUtils.smoothstep(camara.aspect, 0.43, 0.85))
      * (1 - T.MathUtils.smoothstep(Math.hypot(pos.x - 78, pos.z - 0.5), 1.05, 4.7)) : 0;
  centro.x = T.MathUtils.damp(centro.x, pos.x + 0.94 * amarre, 7.5, dt);
  centro.z = T.MathUtils.damp(centro.z, pos.z - 2.21 * amarre, 7.5, dt);
  centro.y = T.MathUtils.clamp(T.MathUtils.damp(centro.y, pos.y, 8, dt), pos.y - 0.41, pos.y + 0.41);
  const picado = plano.cuesta?.picado ?? (plano.cumbre ? 0.42 : 0.54);
  const mirada = plano.cuesta?.mirada;
  const cuesta = mirada === undefined ? picado
    : T.MathUtils.lerp(mirada, picado, T.MathUtils.clamp(centro.y / 2.2, 0, 1));
  // Solo hay dos hileras de casas en el trazado de canales. En planos grandes,
  // el norte puede quedar a decenas de metros y no debe volver cenital la vista.
  const calle = plano.suelos ? 0.43 : 0.31 + 0.37 * T.MathUtils.smoothstep(-centro.z, 0, 5);
  const frente = Math.cos(angulo), lado = Math.sin(angulo);
  // Desde el dique se levanta la mirada hacia las laderas de La Restinga.
  const dique = plano.sitio === 'restinga' ? 0.114 * T.MathUtils.smoothstep(centro.z, 7, 26) * Math.max(0, frente) : 0;
  const base = Math.min(0.7, (plano.cuesta ? cuesta : calle) - dique + 0.41 * Math.max(0, -frente));
  // En La Maceta se mira por encima del paseo alto. El encuadre se
  // inclina durante la bajada hasta poder distinguir la Y de los vasos.
  let inclinacion = plano.sitio === 'frontera'
    ? T.MathUtils.lerp(base, 1.14, T.MathUtils.smoothstep(-centro.x, 61, 77)
      * (1 - 0.62 * T.MathUtils.smoothstep(distancia, 29, 58))) : base;
  if (plano.sitio === 'frontera') {
    // De espaldas al quiosco se veían las mesas sobre las pilas de
    // lavar. Al bajar, la cámara salva el borde de la terraza superior.
    const pozo = 1 - T.MathUtils.smoothstep(Math.hypot(centro.x + 63, centro.z - 5.79), 3.64, 7.3);
    const terraza = pozo * T.MathUtils.smoothstep(frente, 0.02, 0.68);
    inclinacion = T.MathUtils.lerp(inclinacion, 1.16, terraza);
  }
  if (plano.sitio === 'restinga') {
    // Con la cámara a ras del mar, la coronación del dique se interponía
    // entre el objetivo y las tablas. Desde el centro se ve el peine entero.
    const canal = T.MathUtils.smoothstep(centro.z, 3, 11) * (1 - T.MathUtils.smoothstep(centro.z, 20.86, 26.1));
    const brazos = T.MathUtils.smoothstep(centro.x, -22.5, -17.8) * (1 - T.MathUtils.smoothstep(centro.x, 8, 13));
    const playa = T.MathUtils.smoothstep(centro.x, 1, 4) * (1 - T.MathUtils.smoothstep(centro.x, 12.7, 16))
      * T.MathUtils.smoothstep(centro.z, 1.8, 5.85) * (1 - T.MathUtils.smoothstep(centro.z, 9.5, 14));
    // A pie de la cofradía, que la baranda alta quede por debajo de
    // la puerta también en vertical y con el zoom cerca del viajero.
    const explanada = T.MathUtils.smoothstep(centro.x, 11, 17) * (1 - T.MathUtils.smoothstep(centro.x, 22, 30))
      * T.MathUtils.smoothstep(centro.z, 17, 24.5) * (1 - T.MathUtils.smoothstep(centro.z, 28.7, 30.52));
    inclinacion = T.MathUtils.lerp(T.MathUtils.lerp(base, 0.745, canal * brazos), 0.829, playa);
    inclinacion = T.MathUtils.lerp(inclinacion, 0.629, explanada);
  }
  if (plano.sitio === 'caleta') {
    // Separa en pantalla el borde de lava y los pies, incluso cuando
    // el pasamanos queda delante al remontar la curva de la orilla.
    const costa = T.MathUtils.smoothstep(centro.x, 10.1, 15.54) * (1 - T.MathUtils.smoothstep(centro.x, 32, 42))
      * T.MathUtils.smoothstep(centro.z, 3.78, 8.67);
    inclinacion = T.MathUtils.lerp(base, 0.857, costa);
  }
  if (plano.sitio === 'tamaduste') {
    // Al subir desde el fondo de la ensenada hay que salvar el hombro
    // de la ladera. La calle estrecha se mira por encima de los balcones.
    const risco = T.MathUtils.smoothstep(centro.z, 6.96, 17.58)
      * T.MathUtils.smoothstep(frente, -0.3, 0.59);
    const callejon = T.MathUtils.smoothstep(-centro.z, 8.4, 17.45)
      * T.MathUtils.smoothstep(Math.abs(lado), 0.04, 0.56);
    const oeste = T.MathUtils.smoothstep(-centro.x, 12, 24) * T.MathUtils.smoothstep(-lado, 0.16, 0.75);
    const lejos = T.MathUtils.smoothstep(alcance, 25.5, 43);
    const sur = T.MathUtils.smoothstep(frente, 0.755 - 0.32 * lejos, 0.955 - 0.197 * lejos)
      * T.MathUtils.smoothstep(alcance + centro.z, 21, 31);
    inclinacion = T.MathUtils.lerp(base, Math.max(base, 0.694 + 0.097 * lejos), sur);
    inclinacion = T.MathUtils.lerp(inclinacion, 0.952, Math.max(risco, callejon, oeste));
    const palmeras = 1 - T.MathUtils.smoothstep(alcance, 17.6, 25.49);
    inclinacion = Math.max(inclinacion, base + (0.607 - base) * palmeras);
  }
  if (plano.cota) {
    // Solo levantar la vista cuando una cresta cercana tapa la bajada.
    for (const d of [0.85, 1.4, 2, 2.8, 4.2, 6.3]) {
      const cota = plano.cota(centro.x + lado * d, centro.z + frente * d);
      inclinacion = Math.max(inclinacion, Math.min(0.9, (cota - centro.y) / d + 0.03));
    }
  }
  if (plano.cota || plano.sitio === 'frontera' || plano.sitio === 'restinga' || plano.sitio === 'caleta' || plano.sitio === 'tamaduste')
    inclinacion = T.MathUtils.damp(pendienteAnterior ?? inclinacion, inclinacion, 5, dt);
  if (plano.sitio === 'guinea') {
    // De espaldas al risco, levantar el objetivo al alejar la cámara.
    // La cota del paseo termina al pie del cono de derrubios.
    const cerca = -frente * alcance - centro.z - 20.25 - 0.463 * (alcance - 16);
    inclinacion = Math.max(inclinacion, base + 1.075 * T.MathUtils.smoothstep(cerca, -4.7, 18.37));
  }
  // Compensar el aumento de distancia al subir para conservar el tamaño del viajero.
  const escala = Math.sqrt((1 + base * base) / (1 + inclinacion * inclinacion));
  // En Guinea también se compensa el acortamiento aparente del cuerpo
  // al mirar desde la parte alta del risco.
  const radio = alcance * escala * (plano.sitio === 'guinea' ? Math.min(1, escala) : 1);
  const margen = alto < 660 ? 0.026 : 0.051;
  const balcones = plano.sitio === 'tamaduste'
    ? 1.137 * T.MathUtils.smoothstep(frente, 0.18, 0.69) * T.MathUtils.smoothstep(centro.z, -3.2, 4.1)
      * (1 - T.MathUtils.smoothstep(centro.z, 9.6, 14.9)) : 0;
  const mira = centro.y + Math.min(2.2, radio * margen) + balcones;
  camara.position.set(
    centro.x + lado * radio,
    mira + radio * inclinacion,
    centro.z + frente * radio,
  );
  camara.lookAt(centro.x, mira, centro.z);
  return inclinacion;
}

/** Encuadres cercanos de la laja de La Caleta, del monolito de Pancho
 * y de las paradas de La Maceta. El giro conserva el motivo también en vertical. */
export function mirarDetalle(
  camara: T.PerspectiveCamera, punto: NonNullable<Rincon['detalle']>, angulo: number, distancia: number,
) {
  const { x, y, z } = punto;
  const escala = punto.tema === 'lagarto' ? Math.min(1.059, camara.aspect * 0.884)
    : punto.tema === 'rodadero' ? Math.min(0.858, Math.max(0.54, camara.aspect * 0.94))
    : punto.tema === 'aves' ? Math.min(0.908, camara.aspect * 0.779) : Math.min(0.742, camara.aspect * 0.765);
  const zoom = escala * DISTANCIA_INICIAL / distancia;
  if (camara.zoom !== zoom) {
    camara.zoom = zoom;
    camara.updateProjectionMatrix();
  }
  if (punto.tema === 'rodadero') {
    // De los tres caminos al cono de derrubios, levantando la línea
    // de visión por encima de los tejados del poblado.
    const risco = T.MathUtils.smoothstep(Math.sin(angulo), 0.073, 0.242);
    const mar = 1 - T.MathUtils.smoothstep(Math.cos(angulo), -0.513, 0.763);
    const radio = 17.124;
    camara.position.set(x + radio * Math.sin(angulo), 6.071 + mar * 8.917, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + risco * 8.16 * (1 - mar), z);
    return;
  }
  if (punto.tema === 'tubo') {
    const cerca = T.MathUtils.smoothstep(Math.sin(angulo), 0.231, 0.762);
    const radio = 6.176 - 4.875 * cerca;
    const px = x + 0.577 + 1.46 * cerca;
    camara.position.set(px + radio * Math.sin(angulo), y + 1.558 - cerca * 1.021, z + radio * Math.cos(angulo));
    camara.lookAt(px, y + 0.837 - 0.762 * cerca - (0.641 - 0.571 * cerca) / zoom, z);
    return;
  }
  if (punto.tema === 'lagarto') {
    // Dejar el cristal y sus montantes fuera del centro del encuadre.
    const radio = 1.776;
    camara.position.set(x + radio * Math.sin(angulo), y + 0.642, z + radio * Math.cos(angulo));
    camara.lookAt(x, y - 0.132 / zoom, z);
    return;
  }
  if (punto.tema === 'pilas') {
    // De las tablas al pañuelo. Levantar la cámara sobre la baranda
    // de la rampa al cruzar el eje de los lavaderos.
    const cerca = T.MathUtils.smoothstep(Math.sin(angulo), -0.32, 0.53);
    const radio = 4.367 - 1.146 * cerca;
    camara.position.set(x + radio * Math.sin(angulo), y + 3.16 - 1.34 * cerca, z + radio * Math.cos(angulo));
    camara.lookAt(x + 0.467 - cerca * 0.81, y - 0.324 / zoom + 0.157 * cerca, z - 0.29 + cerca * 0.537);
    return;
  }
  if (punto.tema === 'columnas') {
    // De perfil se aprecia la curvatura. Al girar se sube por encima
    // de las fracturas, sin que la cámara atraviese el cañizo.
    const alto = T.MathUtils.smoothstep(Math.cos(angulo), -0.07, 0.73);
    const radio = 7.61;
    camara.position.set(x + radio * Math.sin(angulo), y + 1.65 + 4.65 * alto, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + 0.09 - 0.29 / zoom, z);
    return;
  }
  if (punto.tema === 'aves') {
    // Por encima de la baranda, desde la altura de los prismáticos.
    // Una y otra cara acercan al centro la especie de la que se habla.
    const lado = Math.sin(angulo);
    camara.position.set(x + 3.64 * lado, y + 2.985, z + 3.64 * Math.cos(angulo));
    camara.lookAt(x + 0.108 * lado, y + 0.362 - 0.136 / zoom, z);
    return;
  }
  camara.position.set(x + 2.118 * Math.sin(angulo), y + 0.289, z + 2.118 * Math.cos(angulo));
  // El extremo visible queda más cerca del objetivo que el pedestal.
  // Al girar, mantenerlo en la parte central del encuadre estrecho.
  const frente = Math.cos(angulo);
  const foco = frente * (frente < 0 ? 0.467 : 0.761);
  camara.lookAt(x - 0.128 * foco, y - 0.09 / zoom, z + foco);
}
