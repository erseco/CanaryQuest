import * as T from 'three';
import { mirarEstaca, seguirEstaca } from './estaca/camara';
import { mirarTacoron, seguirTacoron } from './tacoron/camara';
import { mirarPozo, seguirPozo } from './pozo/camara';
import { mirarPena, seguirPena } from './pena/camara';
import { mirarReyes, seguirReyes } from './reyes/camara';
import { mirarPlayas, seguirPlayas } from './playas/camara';
import { mirarBonanza, seguirBonanza } from './bonanza/camara';
import { mirarTimijiraque, seguirTimijiraque } from './timijiraque/camara';
import { mirarGaroe, seguirGaroe } from './garoe/camara';
import { mirarSabinar, seguirSabinar } from './sabinar/camara';
import { mirarVega } from './betancuria/camara';
import { mirarBarba, seguirBarba } from './barba/camara';
import { mirarAzul, seguirAzul } from './azul/camara';
import { mirarJoapira, seguirJoapira } from './joapira/camara';
import { mirarTeror, seguirTeror } from './teror/camara';
import { mirarVegueta, seguirVegueta } from './vegueta/camara';
import { mirarTriana, seguirTriana } from './triana/camara';
import { LLEGADA, MIRADA_INICIAL, TORRE } from './sitios/orchilla-plano';
import { TORRE as CAMPANARIO, LLEGADA as MENTIDERO } from './sitios/pinar-plano';
import { CHICO, GRANDE } from './sitios/salmor-plano';
import { SALINERO } from './sitios/frontera-plano';
import { FARO as MASPALOMAS } from './sitios/dunas-plano';
import { GARZAS } from './maspalomas/pesca';
import { MURETE } from './sitios/julan-plano';
import { PERCHA } from './sitios/espigon-plano';
import type { Panorama } from '../data/panoramas';
import type { Plano, Rincon } from '../data/pueblos';

export const DISTANCIA_INICIAL = 25.5;
const lenteDeEntrada = new WeakMap<T.PerspectiveCamera, number>();

/** Sigue al viajero también en llano. El centro conserva la cota del camino
 * para que cambiar el zoom no altere la inclinación de las cuestas. */
export function seguirPaseo(
  camara: T.PerspectiveCamera, centro: T.Vector3, pos: T.Vector3, plano: Plano,
  angulo: number, distancia: number, alto: number, dt: number, pendienteAnterior?: number,
) {
  // Solo el seguimiento urbano cambia la lente a cada paso. Recuperar el
  // zoom recibido si se reutiliza esa cámara para otro paseo.
  const anterior = lenteDeEntrada.get(camara);
  if (plano.sitio === 'la-estaca' || plano.sitio === 'tacoron' || plano.sitio === 'pozo' || plano.sitio === 'pena' || plano.sitio === 'reyes' || plano.sitio === 'playas' || plano.sitio === 'bonanza' || plano.sitio === 'timijiraque' || plano.sitio === 'garoe' || plano.sitio === 'sabinar' || plano.sitio === 'azul' || plano.sitio === 'barba' || plano.sitio === 'joapira' || plano.sitio === 'teror' || plano.sitio === 'triana' || plano.sitio === 'vegueta') {
    if (anterior === undefined) lenteDeEntrada.set(camara, camara.zoom);
  } else if (anterior !== undefined) {
    lenteDeEntrada.delete(camara);
    camara.zoom = anterior;
    camara.updateProjectionMatrix();
  }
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
  const faro = plano.sitio === 'orchilla'
    ? 1 - T.MathUtils.smoothstep(Math.hypot(centro.x - TORRE.x, centro.z - TORRE.z), 13.72, 23.5) : 0;
  if (plano.sitio === 'orchilla') {
    // Dejar sitio a la torre sin mirar desde dentro de la ladera
    // al volver por la pista del muelle.
    const cono = T.MathUtils.smoothstep(-frente, 0.19, 0.69)
      * (1 - T.MathUtils.smoothstep(Math.abs(centro.x + alcance * lado - 25), 6.1, 21));
    const x = centro.x + lado * alcance, z = centro.z + frente * alcance;
    const cerca = 1 - T.MathUtils.smoothstep(Math.hypot(x - TORRE.x, z - TORRE.z), 2.09, 6.99);
    const ladera = 1 - T.MathUtils.smoothstep(Math.hypot(x - 25, z + 27), 9, 15);
    inclinacion = Math.max(base, 0.429 + 0.396 * cono, 0.43 + 0.571 * ladera,
      0.43 + 0.75 * cerca * (1 - T.MathUtils.smoothstep(alcance, 25.9, 38)));
    // Desde la punta suroeste se ve la torre completa sin apartar
    // al viajero del centro. Al girar o echar a andar se recupera el picado.
    const llegada = (1 - T.MathUtils.smoothstep(Math.hypot(centro.x - LLEGADA.x, centro.z - LLEGADA.z), 1.29, 8.376))
      * T.MathUtils.smoothstep(Math.cos(angulo - MIRADA_INICIAL.angulo), 0.569, 0.961);
    inclinacion = T.MathUtils.lerp(inclinacion, 0.184, llegada);
  }
  const plaza = plano.sitio === 'valverde'
    ? (1 - T.MathUtils.smoothstep(Math.hypot(centro.x + 9.76, centro.z - 10.83), 1.91, 5.67))
      * T.MathUtils.smoothstep(frente * 0.77 - lado * 0.638, 0.648, 0.946)
      * T.MathUtils.smoothstep(centro.y, 1.72, 3.21)
      * T.MathUtils.smoothstep(alcance, 17.5, 21.4) : 0;
  if (plano.sitio === 'valverde') {
    // Al pie de la arcada hay dos terrazas a distinta altura.
    const cerca = T.MathUtils.smoothstep(centro.z, 1.29, 6.09)
      * (1 - T.MathUtils.smoothstep(centro.z, 8.53, 9.5))
      * T.MathUtils.smoothstep(centro.x, -11.34, -8.13)
      * (1 - T.MathUtils.smoothstep(centro.x, 3.17, 5.86));
    const alto = T.MathUtils.lerp(base, 1.421, cerca * T.MathUtils.smoothstep(frente, 0.08, 0.684));
    // A zoom corto el caserío queda detrás del objetivo, salvo al
    // subir por El Cabo y al girar hacia el lomo sobre el instituto.
    const cercaCalle = 1 - T.MathUtils.smoothstep(alcance, 16, 23);
    const sur = T.MathUtils.smoothstep(frente, 0.11, 0.71);
    const monte = sur * T.MathUtils.smoothstep(centro.z, 7.72, 18.39);
    const torre = T.MathUtils.smoothstep(lado + frente, 0.56, 1)
      * (1 - T.MathUtils.smoothstep(centro.z, -6.79, 1.53));
    const cuestaVilla = 0.54 + 0.237 * cercaCalle
      + Math.max(0.33 * monte, 0.37 * torre * (1 - T.MathUtils.smoothstep(alcance, 19.8, 24.7)));
    inclinacion = T.MathUtils.lerp(Math.max(alto, cuestaVilla), 0.302, plaza);
  }
  if (plano.sitio === 'el-julan') {
    // De entrada se ven los dos pisos, al doblar se mira sobre la cornisa.
    const cerca = 1 - T.MathUtils.smoothstep(alcance, 16, 29);
    const este = T.MathUtils.smoothstep(-lado, 0.1, 0.8);
    const risco = T.MathUtils.smoothstep(frente, 0.17, 0.87) * T.MathUtils.smoothstep(centro.z, -6.68, 11.6);
    const curva = (1 - T.MathUtils.smoothstep(centro.z, -3.2, 4))
      * (1 - T.MathUtils.smoothstep(centro.x, -22.1, -17.2))
      * T.MathUtils.smoothstep(-lado * .901 - frente * .434, .885, .984);
    const alto = T.MathUtils.smoothstep(centro.z, 11.4, 17.12) * cerca;
    const sobrePinar = Math.max(base, .644 + .286 * cerca, .736 + .621 * risco + .23 * este, .746 + 1.355 * alto);
    const lejos = T.MathUtils.smoothstep(alcance, 31, 54);
    inclinacion = T.MathUtils.lerp(T.MathUtils.lerp(sobrePinar, .825, lejos), .231, curva);
  }
  if (plano.sitio === 'el-pinar') {
    // Solo a la llegada se ve la fachada del Casino casi de frente.
    const portada = (1 - T.MathUtils.smoothstep(Math.hypot(centro.x - MENTIDERO.x, centro.z - MENTIDERO.z), 1.6, 6.671))
      * T.MathUtils.smoothstep(frente * 0.946 - lado * 0.324, 0.764, 0.942);
    const callejon = T.MathUtils.smoothstep(centro.z, 7, 17) * (1 - T.MathUtils.smoothstep(centro.z, 33.6, 43));
    const encima = (1 - T.MathUtils.smoothstep(alcance, 16.06, 21.408))
      * (1 - T.MathUtils.smoothstep(Math.hypot(
        centro.x + lado * alcance - CAMPANARIO.x,
        centro.z + frente * alcance - CAMPANARIO.z,
      ), 2.715, 7.618));
    inclinacion = T.MathUtils.lerp(Math.max(base, 0.554 + 0.284 * callejon, 0.554 + 0.471 * encima), 0.318, portada);
  }
  if (plano.sitio === 'risco') {
    // De lado se asoma por encima de las medianeras. En la avenida
    // se abre la vista en la dirección de la marcha, hacia la mercería.
    const cuesta = 1 - T.MathUtils.smoothstep(centro.x, 16, 27);
    const ladera = T.MathUtils.smoothstep(-lado, 0.13, 0.67);
    const cerca = 1 - T.MathUtils.smoothstep(alcance, 16, 24.7);
    const sobreTejados = Math.max(base, 0.711 + 0.363 * cuesta, 0.706 + ladera * cerca * 0.484,
      0.691 + 0.403 * T.MathUtils.smoothstep(Math.abs(lado), 0.16, 0.546));
    inclinacion = T.MathUtils.lerp(sobreTejados, base, T.MathUtils.smoothstep(alcance, 26, 44));
  }
  let accesoGtc = 0, cumbre = 0;
  if (plano.sitio === 'roque') {
    // De frente al GTC, distinguir a pie la puerta y la gran compuerta.
    const dx = 19.5 - centro.x, dz = -38 - centro.z;
    const d = Math.hypot(dx, dz);
    const hacia = T.MathUtils.smoothstep(-(dx * lado + dz * frente) / Math.max(1, d), .485, .931);
    accesoGtc = hacia * (1 - T.MathUtils.smoothstep(d, 15, 23));
    // Al lado de los roques aún se ve la cúpula por encima del Galileo.
    cumbre = (1 - T.MathUtils.smoothstep(Math.hypot(centro.x, centro.z), 3.27, 8.44))
      * T.MathUtils.smoothstep(-(dx * lado + dz * frente) / Math.max(1, d), .866, .981);
    inclinacion = T.MathUtils.lerp(base, .219, cumbre);
    // Al girar desde las explanadas el ojo puede acabar dentro de una
    // cúpula. Elevarlo gradualmente antes de cruzar el tambor.
    const x = centro.x + lado * alcance, z = centro.z + frente * alcance;
    const salvar = (a: number, b: number, r: number, cota: number) => {
      const junto = 1 - T.MathUtils.smoothstep(Math.hypot(x - a, z - b), r, r + 5.61);
      const alto = Math.max(0, cota + 0.91 - centro.y);
      const largo = alcance * Math.sqrt(1 + base * base);
      const sobre = alto / Math.sqrt(Math.max(1, largo * largo - alto * alto));
      inclinacion = Math.max(inclinacion, T.MathUtils.lerp(inclinacion, sobre, junto));
    };
    salvar(19.5, -38, 8.15, 12.421);
    salvar(34, 11, 4.46, 8.86);
    salvar(26.5, 18.5, 3.13, 9.91);
    salvar(5, 2.3, 3.7, 6.4);
    inclinacion = T.MathUtils.lerp(inclinacion, .145, accesoGtc);
  }
  if (plano.sitio === 'teide') {
    // Dejar el Pilón por encima del paseo, sin meter la cámara dentro
    // del edificio de la estación al volver por las dos rampas.
    const cerca = 1 - T.MathUtils.smoothstep(alcance, 17, 36);
    const x = centro.x + lado * alcance, z = centro.z + frente * alcance;
    const estacion = Math.max(Math.abs(x + 2.91) - 5.42, Math.abs(z) - 3.84);
    const cima = Math.hypot(x + 12.62, z + 34.66);
    inclinacion = Math.max(base, base + .449 * cerca * (1 - T.MathUtils.smoothstep(estacion, 0, 5)),
      .883 * (1 - T.MathUtils.smoothstep(cima, 3.81, 24)));
    // El tejado de la estación queda entre el viajero y la cámara
    // al caminar por detrás. Seguir la cornisa por encima del hastial.
    for (let d = 2.4; d <= 14.5; d += 2) {
      const px = Math.abs(centro.x + d * lado + 2.897) - 4.65;
      const pz = Math.abs(centro.z + d * frente - .131) - 3.14;
      const pared = 1 - T.MathUtils.smoothstep(Math.max(px, pz), -.376, 2.894);
      inclinacion = Math.max(inclinacion, pared * Math.min(1.562, 7.158 / (d - 1.335)));
    }
  }
  if (plano.sitio === 'jameos') {
    // Al girar desde el jardín, pasar por encima del hastial del auditorio.
    const cerca = 1 - T.MathUtils.smoothstep(alcance, 16, 25);
    const oeste = T.MathUtils.smoothstep(-centro.x - lado * alcance, 31, 39);
    const norte = T.MathUtils.smoothstep(-centro.z - frente * alcance, 5, 10.74);
    inclinacion = base + Math.max(.379 * oeste, .208 * norte) * cerca;
  }
  if (plano.sitio === 'la-estaca') return seguirEstaca(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'tacoron') return seguirTacoron(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'pozo') return seguirPozo(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'pena') return seguirPena(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'reyes') return seguirReyes(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'playas') return seguirPlayas(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'bonanza') return seguirBonanza(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'timijiraque') return seguirTimijiraque(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'garoe') return seguirGaroe(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'sabinar') return seguirSabinar(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'azul') return seguirAzul(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'barba') return seguirBarba(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'joapira') return seguirJoapira(camara, centro, pos, alcance, frente, lado);
  if (plano.sitio === 'teror') return seguirTeror(camara, centro, alcance, frente, lado);
  if (plano.sitio === 'vegueta') return seguirVegueta(camara, centro, alcance, frente, lado);
  if (plano.sitio === 'triana') return seguirTriana(camara, centro, alcance, frente, lado);
  let nave = 0;
  if (plano.sitio === 'betancuria') {
    // Salvar la torre a corta distancia y los tejados al cruzar el
    // barranco. A gran distancia, el valle se cierra a ambos lados.
    const cerca = 1 - T.MathUtils.smoothstep(alcance, 15, 33);
    const torreX = -5.14 - centro.x, torreZ = 1.23 - centro.z;
    const enEje = 1 - T.MathUtils.smoothstep(Math.abs(torreX * frente - torreZ * lado), 2.72, 8.31);
    const haciaTorre = enEje * T.MathUtils.smoothstep(torreX * lado + torreZ * frente, 2.5, 6);
    const x = centro.x + lado * alcance;
    const monte = T.MathUtils.smoothstep(Math.max(-17 - x, x - 36) / alcance, 0.44, 0.97);
    inclinacion = Math.max(base, 0.463 + 0.325 * cerca, 0.46 + 0.428 * monte,
      0.46 + 1.147 * haciaTorre * cerca * cerca);
    // En San Buenaventura se ve la distribución del crucero desde
    // dentro, manteniendo la portada de frente al llegar por el patio.
    const brazo = T.MathUtils.smoothstep(centro.x, 6.97, 10.851);
    nave = T.MathUtils.smoothstep(centro.x, -4.355, 1.837)
      * T.MathUtils.smoothstep(-centro.z + 4.49 * brazo, 46.923, 53.148);
    inclinacion = T.MathUtils.lerp(inclinacion, 1.137 + 0.115 * cerca, nave);
  }
  if (plano.cota) {
    // Solo levantar la vista cuando una cresta cercana tapa la bajada.
    for (const d of [0.85, 1.4, 2, 2.8, 4.2, 6.3]) {
      const cota = plano.cota(centro.x + lado * d, centro.z + frente * d);
      inclinacion = Math.max(inclinacion, Math.min(0.9, (cota - centro.y) / d + 0.03));
    }
  }
  if (plano.cota || plano.sitio === 'frontera' || plano.sitio === 'restinga' || plano.sitio === 'caleta' || plano.sitio === 'tamaduste' || plano.sitio === 'valverde' || plano.sitio === 'el-pinar' || plano.sitio === 'el-julan' || plano.sitio === 'risco')
    inclinacion = T.MathUtils.damp(pendienteAnterior ?? inclinacion, inclinacion, 5, dt);
  if (plano.sitio === 'guinea') {
    // De espaldas al risco, levantar el objetivo al alejar la cámara.
    // La cota del paseo termina al pie del cono de derrubios.
    const cerca = -frente * alcance - centro.z - 20.25 - 0.463 * (alcance - 16);
    inclinacion = Math.max(inclinacion, base + 1.075 * T.MathUtils.smoothstep(cerca, -4.7, 18.37));
  }
  if (plano.sitio === 'dunas') {
    // Con el hotel a la espalda, asomarse por encima de las dos
    // alas para ver el arranque de la escalera y la primera baliza.
    const { x, z } = centro;
    const cerca = 1 - T.MathUtils.smoothstep(alcance, 16, 24);
    const terraza =
      (1 - T.MathUtils.smoothstep(Math.hypot(x - 8, z + 5.4), 2.3, 9.3)) * T.MathUtils.smoothstep(-frente, 0.06, 0.65);
    const barrio = T.MathUtils.smoothstep(-z - frente * alcance, 2, 9);
    // La linterna sobresale del palmeral. Medir su distancia a la
    // visual evita picar la cámara cuando queda a un lado.
    const faro = (MASPALOMAS[0] - x) * lado + (MASPALOMAS[1] - z) * frente;
    const cruzado = Math.abs((MASPALOMAS[0] - x) * frente - (MASPALOMAS[1] - z) * lado);
    const torre =
      (1 - T.MathUtils.smoothstep(cruzado, 1.97, 6.7)) *
      T.MathUtils.smoothstep(faro, 0, 4.7) *
      (1 - T.MathUtils.smoothstep(faro - alcance, 1.35, 7));
    inclinacion = Math.max(
      inclinacion,
      0.54 + 0.298 * cerca * barrio,
      1.32 * terraza,
      torre * Math.min(1.413 + 0.97 * (1 - T.MathUtils.smoothstep(alcance, 16, 23)), 18.55 / Math.max(1, faro - 2.95)),
    );
  }
  // Compensar el aumento de distancia al subir para conservar el tamaño del viajero.
  const escala = Math.sqrt((1 + base * base) / (1 + inclinacion * inclinacion));
  // En Guinea también se compensa el acortamiento aparente del cuerpo
  // al mirar desde la parte alta del risco.
  const radio = alcance * escala * (plano.sitio === 'guinea' ? Math.min(1, escala)
    : plano.sitio === 'dunas' ? 1 - .244 * T.MathUtils.smoothstep(alcance, 19.8, 29.3) * T.MathUtils.smoothstep(inclinacion, .78, 1.33)
    : plano.sitio === 'betancuria' ? 1 - .294 * nave
    : plano.sitio === 'teide' ? 1 - .146 * T.MathUtils.smoothstep(inclinacion, .861, 1.53)
    : plano.sitio === 'valverde' ? Math.min(1, Math.sqrt(escala)) : 1 + .199 * accesoGtc);
  const margen = alto < 660 ? 0.026 : 0.051;
  const balcones = plano.sitio === 'tamaduste'
    ? 1.137 * T.MathUtils.smoothstep(frente, 0.18, 0.69) * T.MathUtils.smoothstep(centro.z, -3.2, 4.1)
      * (1 - T.MathUtils.smoothstep(centro.z, 9.6, 14.9)) : 0;
  const linterna = faro * Math.min(3.495, Math.max(0, radio * (0.105 - margen) - 0.534));
  const entrada = plano.sitio === 'el-julan' ? Math.min(1.37, Math.max(0, .66 - inclinacion) * 3.53)
    : plano.sitio === 'el-pinar' ? Math.min(1.33, Math.max(0, 0.558 - inclinacion) * 5.38) : 0;
  const techo = T.MathUtils.lerp(Math.min(2.2, radio * margen), Math.min(5.372, radio * .196), accesoGtc);
  // En las rampas el centro todavía sigue el paso anterior. Reservar
  // espacio para las botas cuando el viajero corre hacia la cámara.
  const hueco = plano.sitio === 'teide' || plano.sitio === 'jameos' || plano.sitio === 'timanfaya' ? T.MathUtils.clamp(
    radio * (plano.sitio === 'teide' ? .103 : .116) - techo - Math.max(0, centro.y - pos.y)
      - Math.max(0, lado * (pos.x - centro.x) + frente * (pos.z - centro.z)) * (inclinacion + .16),
    0, 2.396,
  ) : 0;
  const mira = centro.y + hueco + entrada + linterna + cumbre * Math.min(1.63, radio * .085) + techo + balcones + Math.max(0, radio * (0.096 - margen)) * plaza;
  camara.position.set(
    centro.x + lado * radio,
    mira + radio * inclinacion + (plano.sitio === 'dunas' ? 1.36 * (1 - T.MathUtils.smoothstep(
      Math.hypot(centro.x + lado * radio - MASPALOMAS[0], centro.z + frente * radio - MASPALOMAS[1]), 1.93, 5.32)) : 0),
    centro.z + frente * radio,
  );
  camara.lookAt(centro.x, mira, centro.z);
  return inclinacion;
}

/** Centra la zona que admite toques si el pie del diálogo llega a taparla.
 * Mismo frustum para dibujar y para detectar el toque. En las pantallas
 * más bajas también reducimos la escala para que quepa todo el borde. */
export function dejarHuecoAlPie(
  camara: T.PerspectiveCamera, vasija: boolean, ancho: number, alto: number, cabecera: number, pie: number,
) {
  const f = Math.min(1, ancho / alto * 0.84);
  // Envolvente del relieve a máxima ampliación y de las puntas de la Polar.
  const arriba = alto * (vasija ? 0.5 - 0.184 * f : 0.224);
  const abajo = alto * (vasija ? 0.5 + 0.318 * f : 0.546);
  encajarEnPantalla(camara, ancho, alto, cabecera, pie, arriba, abajo);
}

/** Proyecta el intervalo vertical del motivo en la parte libre del lienzo. */
export function encajarEnPantalla(
  camara: T.PerspectiveCamera, ancho: number, alto: number, cabecera: number, pie: number, arriba: number, abajo: number,
) {
  const espacio = pie - cabecera - 16;
  if (espacio < 1 || pie >= abajo + 8) {
    if (camara.view?.enabled) camara.clearViewOffset();
    return;
  }
  const escala = Math.min(1, espacio / (abajo - arriba));
  camara.setViewOffset(
    ancho, alto, (ancho - ancho / escala) / 2, abajo - (pie - 8) / escala,
    ancho / escala, alto / escala,
  );
}

/** Encuadres cercanos de la laja de La Caleta, del monolito de Pancho
 * y de las paradas de La Maceta. El giro conserva el motivo también en vertical. */
export function mirarDetalle(
  camara: T.PerspectiveCamera, punto: NonNullable<Rincon['detalle']>, angulo: number, distancia: number,
) {
  const { x, y, z } = punto;
  if (punto.tema === 'cantil' || punto.tema === 'pasarela-caleta') {
    const roca = punto.tema === 'cantil';
    const u = (1 - Math.cos(angulo)) / 2, arco = Math.sin(angulo);
    const v = (a: number, b: number) => T.MathUtils.lerp(a, b, u);
    const zoom = Math.min(roca ? v(.788, 1.032) : v(.705, .685), camara.aspect * (roca ? .84 : .674))
      * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .79, 1.158);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    if (roca) {
      camara.position.set(v(-8.613, -13.447) + .61 * arco, v(3.022, .539) + .427 * Math.abs(arco), v(23.873, 22.56) + 1.32 * arco);
      camara.lookAt(v(x, -14.719), v(.316, y), z);
    } else {
      camara.position.set(v(.279, -2.803) + 1.36 * arco, v(2.139, 4.504) + .96 * Math.abs(arco), v(30.203, 29.324) - .76 * arco);
      camara.lookAt(v(x, -8.59), v(y, .697), v(z, 19.236));
    }
    return;
  }
  if (punto.tema === 'estaca') return mirarEstaca(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'tacoron') return mirarTacoron(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'pozo') return mirarPozo(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'pena') return mirarPena(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'reyes') return mirarReyes(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'playas') return mirarPlayas(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'bonanza') return mirarBonanza(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'timijiraque') return mirarTimijiraque(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'garoe') return mirarGaroe(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'sabinar') return mirarSabinar(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'vega') return mirarVega(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'azul') return mirarAzul(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'barba') return mirarBarba(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'joapira') return mirarJoapira(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'teror') return mirarTeror(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'vegueta') return mirarVegueta(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'triana') return mirarTriana(camara, punto, angulo, DISTANCIA_INICIAL / distancia);
  if (punto.tema === 'lavapies') {
    // Dejar la rejilla por encima del pie del diálogo. Al girar hacia el
    // paseo alto la cámara salva la baranda junto a las escaleras.
    const zoom = Math.min(.869, camara.aspect * 1.29) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .79, 1.066);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const radio = 3.93;
    const alto = 1.09 + 2.26 * T.MathUtils.smoothstep(-Math.cos(angulo), .14, .87);
    camara.position.set(x + radio * Math.sin(angulo), y + alto, z + radio * Math.cos(angulo));
    camara.lookAt(x - .18, y - .18 / zoom, z - .17);
    return;
  }
  if (punto.tema === 'charca') {
    // De la barra de arena a la garceta en la orilla opuesta. El objetivo
    // queda entre el pecho y el punto en que el pico corta el agua.
    const u = punto.acercamiento ?? 0;
    const k = u * u * (3 - 2 * u);
    const ave = GARZAS[0], dx = T.MathUtils.lerp(x, ave.x + 0.221, k);
    const dz = T.MathUtils.lerp(z, ave.z + 0.342, k);
    const radio = T.MathUtils.lerp(12.14, 2.673, k);
    const altura = T.MathUtils.lerp(10.62, .781 + .976 * T.MathUtils.smoothstep(-Math.sin(angulo - .274), .023, .734), k);
    const zoom = Math.min(.825 + .175 * k, camara.aspect * (.84 + .069 * k)) *
      T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .81, 1.052);
    if (zoom !== camara.zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(dx + radio * Math.sin(angulo), altura, dz + radio * Math.cos(angulo));
    camara.lookAt(dx, T.MathUtils.lerp(y, -0.591, k), dz);
    return;
  }
  if (punto.tema === 'faro-maspalomas') {
    // De la punta vista desde el mar a la galería. El jugador puede girar
    // durante el ascenso sin perder la linterna ni reiniciar el recorrido.
    const u = punto.acercamiento ?? 0;
    const k = u * u * (3 - 2 * u);
    const radio = T.MathUtils.lerp(39.2, 8.82, k);
    const alto = T.MathUtils.lerp(12.54, 16.59, k);
    const zoom = Math.min(1, camara.aspect * T.MathUtils.lerp(1.812, 1.37, k)) *
      T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .84, 1.06 + .01 * k);
    if (zoom !== camara.zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x + Math.sin(angulo) * radio, alto, z + Math.cos(angulo) * radio);
    camara.lookAt(x, T.MathUtils.lerp(y, 15.29, k), z);
    return;
  }
  if (punto.tema === 'molino') {
    // De la entrada de mar al mecanismo trasero, alrededor de la peana.
    const cerca = .5 - .5 * Math.cos(angulo - SALINERO.giro);
    const radio = 5.912 + .367 * cerca;
    const dx = x - .057 * cerca;
    const altura = y + .481 + .097 * cerca;
    const escala = Math.min(.863, .842 * camara.aspect) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .776, 1.081);
    if (camara.zoom !== escala) {
      camara.zoom = escala;
      camara.updateProjectionMatrix();
    }
    camara.position.set(dx + radio * Math.sin(angulo), altura + 2.453 - 1.127 * cerca, z + radio * Math.cos(angulo));
    camara.lookAt(dx, altura, z);
    return;
  }
  if (punto.tema === 'ensenada') {
    // De lado se reconoce la casa sobre la lengua de lava. La cámara
    // gira sin salir del hueco entre el murete y la punta del mirador.
    const giro = 1.041 + .324 * Math.sin(angulo - 1.041);
    const zoom = Math.min(.827, camara.aspect * .679) *
      T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .79, 1.184);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x + 13.576 * Math.sin(giro), y + 3.037, z + 13.576 * Math.cos(giro));
    camara.lookAt(x, y - .453, z);
    return;
  }
  if (punto.tema === 'salmor' || punto.tema === 'cantadal') {
    // Prismáticos en el mirador. Desde el segundo puesto se barre
    // el perfil de la costa hasta ver las dos puntas separadas.
    const costa = punto.tema === 'cantadal';
    const u = costa ? 0 : Math.sin(angulo);
    const giro = costa ? T.MathUtils.smoothstep(Math.sin(angulo), -.99, -.2) : 1;
    const cerca = .5 * (1 - u);
    const fx = T.MathUtils.lerp(CHICO.x, GRANDE.x, cerca);
    const fz = T.MathUtils.lerp(CHICO.z, GRANDE.z, cerca);
    const foco = 2.275 - 1.06 * u + .377 * u * u;
    const zoom = Math.min(1.357, camara.aspect * .832) *
      T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .79, 1.23) *
      (1 + (.47 + .255 * u) * u * u) * (.74 + .26 * giro);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x, y + 1.754 + (1 - giro) * 1.132, z - (costa ? 1.058 : .133));
    camara.lookAt(T.MathUtils.lerp(x + 7.963, fx, giro), T.MathUtils.lerp(.672, foco, giro),
      T.MathUtils.lerp(z - 12.673, fz, giro));
    return;
  }
  if (punto.tema === 'rambleta' || punto.tema === 'jameos' || punto.tema === 'hilario') {
    // Mover el ojo dentro del arco libre de cada parada, también al usar Q/R.
    const ver = (radio: number, alto: number, giro: number, escala: number, vertical: number) => {
      const zoom = Math.min(escala, vertical * camara.aspect) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .79, 1.174);
      if (camara.zoom !== zoom) {
        camara.zoom = zoom;
        camara.updateProjectionMatrix();
      }
      camara.position.set(x + radio * Math.sin(giro), y + alto, z + radio * Math.cos(giro));
      camara.lookAt(x, y, z);
    };
    const a = Math.sin(angulo);
    switch (punto.motivo) {
      case 'aguja':
        ver(3.622, 3.147 + 1.682 * a, .334 * a, .874, .873);
        break;
      case 'funicular':
        if (punto.cabina?.siguiendo) {
          // Al entrar en cada estación, mirar a lo largo de los cables
          // desde la boca abierta, dejando fuera de cuadro los dos testeros.
          const salida = T.MathUtils.smoothstep(z, 2, 20);
          const llegada = T.MathUtils.smoothstep(z, 51, 79);
          const giro = T.MathUtils.lerp(.274 + .082 * a, .946 + .324 * a, salida);
          ver(10.215, 2.864, T.MathUtils.lerp(giro, 2.867 + .083 * a, llegada), .768, .912);
        }
        else ver(15.171, 4.197, .411 * a, .742, .689);
        break;
      case 'ucanca':
        ver(64.412, 32.477, 2.924 + .071 * a, .635, .92);
        break;
      case 'pilon':
        ver(30.148, -5.451, .531 + .118 * a, .786, .802);
        break;
      case 'fortaleza':
        ver(42.379, 22.657, -.652 + a * .129, .704, .731);
        break;
      case 'negra':
        ver(5.193, 2.724, 1.63 + a * .367, .857, .711);
        break;
      case 'viejo': {
        const mar = 1 - T.MathUtils.smoothstep(a, .28, .987);
        ver(38.671, 21.674 + a * 2.226, 1.471 - .419 * a + .443 * mar, .633, .767);
        camara.lookAt(x, y + 15.317 * mar, z);
        break;
      }
      case 'vapor':
        ver(8.012, 2.44, Math.PI - .753 * a, .79, .686);
        break;
      case 'horno': {
        const verPozo = T.MathUtils.smoothstep(-a, -.1, .622);
        ver(7.783 - 6.96 * verPozo, 1.877 + 4.042 * verPozo, a * .38, .684 + .373 * verPozo, .632 + .309 * verPozo);
        break;
      }
      case 'cristalera': {
        const mesa = T.MathUtils.smoothstep(-a, -.028, .578);
        ver(14.55 - 6.518 * mesa, 3.623 - 3.32 * mesa, a * .626 + .078 * mesa, .624 + .383 * mesa, .608 + .296 * mesa);
        break;
      }
      case 'mirador': {
        const mirar = punto.reflejo ? T.MathUtils.smoothstep(a, -.176, .709) : 0;
        ver(punto.reflejo ? 3.263 - 1.513 * mirar : 3.641, punto.reflejo ? .315 - .161 * mirar : .194,
          1.708 + a * .611, punto.reflejo ? .969 + .295 * mirar : 1.07, .936 + .153 * mirar);
        break;
      }
      case 'cuervo': {
        const alas = punto.cuervo?.amplitud ?? 0;
        const cerca = T.MathUtils.smoothstep(DISTANCIA_INICIAL - distancia, 0, 7);
        // Dar espacio a la cola al posarse y a las puntas de las primarias al girar.
        ver(2.304 + 3.207 * alas + cerca * (.369 + .049 * alas),
          .413 + 1.676 * alas, angulo, .736 + .076 * alas, .611 + .069 * alas);
        break;
      }
      case 'guagua':
        ver(13.594, 2.275, a * 1.009, .802, .775);
        break;
      case 'chico':
        ver(8.874, 2.235, a * 1.095 - .057, .501, .524);
        break;
      case 'lago': {
        const cambio = T.MathUtils.smoothstep(a, .46, .998);
        ver(7.741, 3.214 - 2.887 * cambio, 1.296 + .41 * Math.sin(angulo - 1.073),
          .334 + .269 * cambio, .594 + .034 * cambio);
        break;
      }
      case 'jameito':
        ver(.571, .94, angulo, .393, .384);
        break;
      case 'cofre':
        ver(3.128, 1.716, a * 1.793, .876, .827);
        break;
      case 'piscina':
        ver(9.074, 6.692, a * 1.866, .568, .54);
        break;
      default:
        ver(7.481, 2.73, Math.PI / 2 + .682 * Math.sin(angulo - Math.PI / 2), .648, .628);
    }
    return;
  }
  if (punto.tema === 'sebo') {
    // Cada pez está en la calle. Desde él se mira el motivo sin pasar
    // con la cámara por los paños de cal del otro lado del callejón.
    const centrar = (unidades: number, horizontal: number) => {
      const zoom = Math.min(unidades, horizontal * camara.aspect) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.875, 1.31);
      if (camara.zoom !== zoom) {
        camara.zoom = zoom;
        camara.updateProjectionMatrix();
      }
    };
    const a = Math.atan2(Math.sin(angulo), Math.cos(angulo));
    if (punto.motivo === 'risco') {
      // Situar el ojo al sur de la linterna, ya sobre el pretil.
      centrar(0.88, 1.228);
      camara.position.set(x, y + 0.617, z + 0.672);
      camara.lookAt(x - 15 * Math.sin(a), y + 1.246, z + 0.672 - 15 * Math.cos(a));
    } else if (punto.motivo === 'lonja') {
      const paso = T.MathUtils.smoothstep(-a, -0.325, 1.88);
      const lado = T.MathUtils.clamp(a, -2.23, 0.891);
      centrar(0.843 - 0.253 * paso, 0.813 - 0.319 * paso);
      camara.position.set(
        x + 4.589 * Math.sin(0.416 + lado * 0.67) + 4.63 * paso,
        y + 2.163 + 1.83 * paso,
        z + 6.37 * Math.cos(0.55 * lado) + 3.914 * paso,
      );
      camara.lookAt(x - 7.886 * paso, y - 0.311 * paso, z - 0.47 + 1.427 * paso);
    } else if (punto.motivo === 'carmen') {
      const giro = T.MathUtils.clamp(a, -0.91, 0.83);
      centrar(0.487, 0.427);
      camara.position.set(x + 5.38 * Math.sin(giro), y + 1.286, z + 7.433);
      camara.lookAt(x - 0.635, y + 1.275, z);
    } else if (punto.motivo === 'jable' || punto.motivo === 'laja') {
      const arena = punto.motivo === 'laja';
      const giro = T.MathUtils.clamp(a, -1.21, 1.19);
      const llegar = T.MathUtils.smoothstep(arena ? -giro : giro, -0.433, 0.417);
      const radio = (arena ? 6.68 : 6.033) - (arena ? 3.482 : 2.381) * llegar;
      centrar(0.816, 0.788);
      camara.position.set(
        x + radio * Math.sin(giro),
        y + (arena ? 2.824 : 1.103) - llegar * (arena ? 1.393 : 0.67),
        z + radio * Math.cos(giro),
      );
      camara.lookAt(x - (arena ? 0.74 : 0.974) * llegar, y - (arena ? 0 : 0.45 * llegar), z);
    } else {
      centrar(0.753, 0.821);
      const k = T.MathUtils.smoothstep(a, -1.68, 0.557);
      const radio = 9.314 - k * 5.596;
      camara.position.set(x + radio * Math.sin(a), y + 3.459 - 2.994 * k, z + radio * Math.cos(a));
      camara.lookAt(x, y - 0.412 + 0.715 * k, z);
    }
    return;
  }
  if (punto.tema === 'julan') {
    const curva = x < -17, atril = x > 12, terraza = z < -5;
    const zoom = Math.min(1, camara.aspect * 1.17) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .877, 1.284);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const a = Math.atan2(Math.sin(angulo), Math.cos(angulo));
    if (terraza) {
      const giro = T.MathUtils.clamp(a, -1.175, .985);
      camara.position.set(x, y + .283, z - .334);
      camara.lookAt(x - 16 * Math.sin(giro), y - 2.383, z - 16 * Math.cos(giro));
      return;
    }
    const giro = curva ? T.MathUtils.clamp(a, -2.471, -1.072) : T.MathUtils.clamp(a, -.729, .826);
    const radio = curva ? 16.233 : atril ? 2.715 : x > 0 ? 6.535 : 8.86;
    const alto = curva ? 2.169 + 4.528 * T.MathUtils.smoothstep(giro, -1.89, -1.065)
      : atril ? 2.385 : x > 0 ? 1.46 : 1.246;
    camara.position.set(x + Math.sin(giro) * radio, y + alto, z + Math.cos(giro) * radio);
    camara.lookAt(x, y, z);
    return;
  }
  if (punto.tema === 'buscador') {
    // Límite de giro hacia la cúpula del Nordic, detrás de la mesa.
    const orientacion = T.MathUtils.clamp(Math.atan2(Math.cos(angulo), -Math.sin(angulo)), -1.168, 1.168);
    const zoom = Math.min(.907, camara.aspect * .907) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .768, 1.237);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x - 3.543 * Math.cos(orientacion), y + 1.768, z + 3.543 * Math.sin(orientacion));
    camara.lookAt(x, y + .212, z);
    return;
  }
  if (punto.tema === 'gran-telescopio') {
    // De la base de hormigón a la ranura de observación. Tomar el
    // ángulo más corto para que al dar una vuelta no haya un salto.
    const delta = Math.abs(Math.atan2(Math.sin(angulo - punto.segunda), Math.cos(angulo - punto.segunda)));
    const deFrente = 1 - T.MathUtils.smoothstep(delta, .127, .916);
    const radio = 25.264 - deFrente * 6.21;
    const alto = 3.412 + deFrente * 2.914;
    const aumento = T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .689, 1.363);
    const zoom = Math.min(.873, camara.aspect * .91) * aumento;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x + radio * Math.sin(angulo), y + alto, z + radio * Math.cos(angulo));
    camara.lookAt(x, y - 1.453 + deFrente * 1.976, z);
    return;
  }
  if (punto.tema === 'cernicalo') {
    // Dejar sitio a las primarias ya desde el primer aleteo. El objetivo
    // sube con la batida y se mantiene centrado durante el cernido.
    const lejos = Math.hypot(x - MURETE.x, y - MURETE.y, z - MURETE.z);
    const alas = punto.vuelo?.amplitud ?? T.MathUtils.smoothstep(lejos, 0, .086);
    const libre = T.MathUtils.smoothstep(lejos, .291, 3.673);
    const radio = 2.186 + 1.596 * alas + .449 * libre;
    const altura = .756 + alas * .451 + libre * .484;
    const aumento = T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, .664, 1.096);
    const zoom = Math.min(1, camara.aspect * (.991 - .14 * alas)) * aumento;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x + radio * Math.sin(angulo), y + altura, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + .267 - .095 * alas, z);
    return;
  }
  if (punto.tema === 'graja') {
    // Dejar sitio a los dedos de las alas antes de que baje en picado.
    const avance = T.MathUtils.smoothstep(Math.hypot(x - PERCHA.x, y - PERCHA.y, z - PERCHA.z), 0.045, 0.689);
    const radio = 2.184 + avance * 2.742;
    const aumento = T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.731, 1.091);
    const zoom = Math.min(1, camara.aspect * (0.983 - 0.126 * avance)) * aumento;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x + radio * Math.sin(angulo), y + 0.685 + avance * 1.463, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + 0.219 - 0.212 * avance, z);
    return;
  }
  if (punto.tema === 'espigon-roque') {
    // Ojo sobre el atril. Poder mirar a ambos lados del lomo estrecho
    // sin que la cámara atraviese la pared de enfrente al arrastrar.
    const cerca = x < -8, final = x < -14;
    const zoom = Math.min(cerca ? 0.817 : 1.058, Math.max(0.567, camara.aspect * 1.137))
      * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.743, 1.754);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const sur = Math.sin(angulo), oeste = Math.cos(angulo);
    const picado = (cerca ? 0.219 : 0.108) + (final ? 0.092 * Math.max(0, sur) : 0);
    const alto = y + (final ? 3.13 : cerca ? 2.533 : 2.746);
    camara.position.set(x + 0.482 * sur, alto, z + 0.482 * oeste);
    camara.lookAt(x - 15.518 * sur, alto - 16 * picado, z - 15.518 * oeste);
    return;
  }
  if (punto.tema === 'santa-maria' || punto.tema === 'campanario') {
    const torre = punto.tema === 'campanario';
    const u = torre ? T.MathUtils.smoothstep(-angulo, 0.293, -punto.segunda) : T.MathUtils.smoothstep(angulo, 0.016, punto.segunda);
    const zoom = Math.min(torre ? 0.683 + 0.243 * u : 0.906, camara.aspect * (torre ? 0.918 : 1.114))
      * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.71, 1.46);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    if (torre) {
      camara.position.set(x - 4.832 + 5.44 * u, 8.67 + 1.19 * u, z + 16.715 - 11.323 * u);
      camara.lookAt(x + 2.53 * (1 - u), y + 0.603 + 3.182 * u, z + 1.312 * u);
    } else {
      const fx = x + 2.678 * u;
      camara.position.set(fx + 0.31 - 1.617 * u, 3.527 + 1.776 * u, z + 9.315 - 6.739 * u);
      camara.lookAt(fx, y + 3.611 * u, z + 0.228 * u);
    }
    return;
  }
  if (punto.tema === 'puentes') {
    // El barranco es estrecho. Recorrerlo de una orilla a otra sin
    // cruzar el pretil ni los tablones al girar o ampliar en vertical.
    const muro = x < 15, madera = z > 13;
    const cos = Math.cos(angulo), sin = Math.sin(angulo);
    const zoom = Math.min(0.761, Math.max(0.426, camara.aspect * 0.648)) * DISTANCIA_INICIAL / distancia;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    if (muro) camara.position.set(19.956 + 0.685 * cos, 1.323 + 0.817 * cos, z + 1.862 * sin);
    else if (madera) camara.position.set(x + 4.613 * sin, 4.257 + 0.834 * cos, 20.236 + 0.611 * cos);
    else camara.position.set(x + 2.214 * sin, 1.056 + 0.62 * cos, 12.305 + 0.327 * cos);
    camara.lookAt(x, y, z);
    return;
  }
  if (punto.tema === 'mata') {
    // De la entrada acristalada a la esquina que mira a la subida.
    const giro = T.MathUtils.smoothstep(Math.cos(angulo - punto.segunda), 0.529, 1);
    const zoom = Math.min(0.771, camara.aspect * 0.546) * DISTANCIA_INICIAL / distancia;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const radio = 12.671 + giro * 0.811;
    const eje = x + 1.212 - 5.69 * giro;
    camara.position.set(eje + radio * Math.sin(angulo), y + 7.862 + giro * 2.717, z + radio * Math.cos(angulo));
    camara.lookAt(eje, y + 2.157, z);
    return;
  }
  if (punto.tema === 'bizcocho') {
    const k = T.MathUtils.smoothstep(angulo, -1.757, punto.segunda);
    const zoom = T.MathUtils.lerp(
      Math.min(0.627, camara.aspect * 0.728), Math.min(0.819, camara.aspect * 0.934), k,
    ) * DISTANCIA_INICIAL / distancia;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const radio = T.MathUtils.lerp(2.526, 1.56, k);
    camara.position.set(x + radio * Math.sin(angulo), y + 1.17 + k * 0.22, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + T.MathUtils.lerp(0.534, 0.223, k), z + T.MathUtils.lerp(0.504, -0.068, k));
    return;
  }
  if (punto.tema === 'linterna' || punto.tema === 'meridiano') {
    const torre = punto.tema === 'linterna';
    const aumento = DISTANCIA_INICIAL / distancia;
    const zoom = Math.min(torre ? 1 : 0.904, Math.max(0.536, camara.aspect * 1.4)) * aumento;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const giro = T.MathUtils.smoothstep(Math.cos(angulo - punto.segunda), torre ? 0.589 : 0.51, 1);
    const radio = torre ? 27.846 - giro * 16.91 : 8.275 - 3.26 * giro;
    const altura = torre ? 9.57 + 3.925 * giro : 2.849 - 1.76 * giro;
    camara.position.set(x + radio * Math.sin(angulo), y + altura, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + (torre ? 5.897 + 4.993 * giro : 1.415 + 0.853 * giro), z);
    return;
  }
  const frenteIglesia = T.MathUtils.smoothstep(angulo, -1.939, -0.717);
  const campanario = 1 - T.MathUtils.smoothstep(angulo, -Math.PI, -2.936);
  const escala = punto.tema === 'varada' ? Math.min(0.742, camara.aspect * (0.672 + 0.091 * T.MathUtils.smoothstep(angulo, 0.114, punto.segunda)))
    : punto.tema === 'san-antonio' ? Math.min(0.437 + 0.305 * frenteIglesia, camara.aspect * (0.408 + 0.266 * frenteIglesia))
    : punto.tema === 'mentidero' ? Math.min(0.742, camara.aspect * (0.765 - 0.188 * T.MathUtils.smoothstep(angulo, 0.216, 2.931)))
    : punto.tema === 'campanas' ? Math.min(0.583 + 0.215 * campanario, camara.aspect * 1.089)
    : punto.tema === 'lagarto' ? Math.min(1.059, camara.aspect * 0.884)
    : punto.tema === 'rodadero' ? Math.min(0.858, Math.max(0.54, camara.aspect * 0.94))
    : punto.tema === 'aves' ? Math.min(0.908, camara.aspect * 0.779) : Math.min(0.742, camara.aspect * 0.765);
  const maximo = punto.tema === 'vencejo' ? Math.min(0.85, camara.aspect * 0.991) : Infinity;
  const zoom = Math.min(maximo, escala * DISTANCIA_INICIAL / distancia);
  if (camara.zoom !== zoom) {
    camara.zoom = zoom;
    camara.updateProjectionMatrix();
  }
  if (punto.tema === 'varada') {
    // De los dos cantiles al cabo de proa del barquillo azul.
    const k = T.MathUtils.smoothstep(angulo, 0.114, punto.segunda);
    const centro = x - 2.146 * k, radio = 5.611 - 2.773 * k;
    camara.position.set(centro + radio * Math.sin(angulo), y + 4.584 - 1.665 * k, z + radio * Math.cos(angulo));
    camara.lookAt(centro, y - 0.349 + 0.33 * k, z);
    return;
  }
  if (punto.tema === 'carro') {
    const zoom = Math.min(1.038, camara.aspect * 1.047) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.841, 1.192);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const giro = T.MathUtils.clamp(angulo, 0.253, 2.031);
    camara.position.set(x + 2.579 * Math.sin(giro), y + 1.863, z + 2.579 * Math.cos(giro));
    camara.lookAt(x, y - 0.056, z);
    return;
  }
  if (punto.tema === 'pimienta') {
    const zoom = Math.min(0.997, camara.aspect * 0.977) * T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.702, 1.191);
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    const giro = T.MathUtils.clamp(angulo, -0.544, 0.755);
    camara.position.set(5.41 + 2.98 * Math.sin(giro), 1.245 + 0.433 * y, z + 2.958 * Math.cos(giro));
    camara.lookAt(x * 0.738 + 5.472 * 0.262, y * 0.569 + 0.204, z);
    return;
  }
  if (punto.tema === 'herrerillo') {
    // Alejarse antes de que abra las primarias, sea cual sea el sentido del vuelo.
    const avance = T.MathUtils.smoothstep(y - (1.065 + 0.3655 * T.MathUtils.clamp((z - 10.187) / 3.341, 0, 1)), 0.048, 0.47);
    const radio = 0.913 + avance * 0.841;
    const aumento = T.MathUtils.clamp(DISTANCIA_INICIAL / distancia, 0.67, 1.14);
    const zoom = Math.min(1.016, camara.aspect * (1.022 - 0.188 * avance)) * aumento;
    if (camara.zoom !== zoom) {
      camara.zoom = zoom;
      camara.updateProjectionMatrix();
    }
    camara.position.set(x + radio * Math.sin(angulo), y + 0.359 + avance * 0.383, z + radio * Math.cos(angulo));
    camara.lookAt(x, y + 0.128 - 0.088 * avance, z);
    return;
  }
  if (punto.tema === 'serin') {
    // Dejar sitio a las primarias al abrir las alas y al segundo
    // aleteo, cuando la mirada ya ha cruzado el canto del pretil.
    const giro = T.MathUtils.smoothstep(angulo,3.217,3.582);
    const viaje = T.MathUtils.smoothstep(-x,0.024,2.887);
    const r = 0.831 + 0.865 * giro + 0.438 * viaje;
    camara.position.set(x+r*Math.sin(angulo),y+0.359+0.09*giro,z+r*Math.cos(angulo));
    camara.lookAt(x,y+0.142-0.499*viaje,z);
    return;
  }
  if (punto.tema === 'mentidero') {
    const giro = 1 - T.MathUtils.smoothstep(angulo, 0.216, 2.931);
    const r = 9.462 + 6.14 * giro;
    camara.position.set(x + r * Math.sin(angulo), y + 6.177 + 1.52 * giro, z + r * Math.cos(angulo));
    camara.lookAt(x, y + 1.114 + 1.22 * giro, z - 7.521 * giro);
    return;
  }
  if (punto.tema === 'publiteca') {
    const giro = T.MathUtils.smoothstep(angulo, 2.773, 3.282);
    const r = 4.603 - 1.548 * giro;
    camara.position.set(x + r * Math.sin(angulo), y + 1.837, z + r * Math.cos(angulo));
    camara.lookAt(x - 0.472 * (1 - giro), y + 1.138, z - 0.414);
    return;
  }
  if (punto.tema === 'la-paz') {
    const g = T.MathUtils.smoothstep(angulo, 3.052, 3.381);
    camara.position.set(x + 0.372 - 0.913 * g, y + 4.73 - 1.694 * g, z - 8.86 + g * 9.133);
    camara.lookAt(x - 1.94 * g, y + 1.546 - g * 1.829, z + 4.32 + g * 15.722);
    return;
  }
  if (punto.tema === 'san-antonio') {
    const g = frenteIglesia;
    // Subir primero junto al portón. En la diagonal directa se
    // atravesaría la escalera exterior del campanario.
    camara.position.set(x - 4.214 - 5.719 * g * g, y + 2.89 + g * 5.11, z - 0.791 + 12.361 * g);
    camara.lookAt(x + g * 0.314, y + 2.572 + 0.837 * g, z);
    return;
  }
  if (punto.tema === 'campanas') {
    const g = campanario;
    const r = 11.714 - 8.321 * g;
    camara.position.set(x + r * Math.sin(angulo), y + 5.293 + 3.626 * g, z + r * Math.cos(angulo));
    camara.lookAt(x, y + 6.171 + 2.592 * g, z);
    return;
  }
  if (punto.tema === 'taibique') {
    const g = 1 - T.MathUtils.smoothstep(angulo, -2.772, -1.657);
    camara.position.set(x - 4.452 + 4.223 * g, y + 7.475 - 5.431 * g * g, z - 4.619 + g * 9.983);
    camara.lookAt(x + 16.119 - g * 10.317, y + 2.679 - 4.372 * g, z + 2.892 + 17.87 * g);
    return;
  }
  if (punto.tema === 'vencejo') {
    const giro = T.MathUtils.smoothstep(angulo, -0.741, 1.113);
    const radio = 2.431 - 0.886 * giro;
    camara.position.set(x + radio * Math.sin(angulo), y + 0.693 + 1.657 * giro, z + radio * Math.cos(angulo));
    camara.lookAt(x, y - 0.295, z);
    return;
  }
  if (punto.tema === 'cuesta') {
    const giro = 1 - T.MathUtils.smoothstep(angulo, 0.06, 0.117);
    const radio = 11.281 - 0.56 * giro;
    camara.position.set(x + radio * Math.sin(angulo) - 0.862 * giro,
      6.741 - 1.55 * giro, z + radio * Math.cos(angulo) - 0.226);
    camara.lookAt(x - 1.559 * giro, y + 3.91 * giro, z - 2.163 * giro);
    return;
  }
  if (punto.tema === 'barranco') {
    const giro = T.MathUtils.smoothstep(angulo, -1.318, -1.067);
    const px = x - 7.92, pz = z + 4.384;
    camara.position.set(px, 2.94 - 1.25 * giro, pz);
    camara.lookAt(px - 8.714 * Math.sin(angulo), y - 2.334 * (1 - giro), pz - 8.714 * Math.cos(angulo));
    return;
  }
  if (punto.tema === 'torre') {
    const cerca = T.MathUtils.smoothstep(angulo, -1.19, -0.768);
    const radio = 16.12 - 12.35 * cerca;
    camara.position.set(x + radio * Math.sin(angulo), 7.84 + 1.005 * cerca, z + radio * Math.cos(angulo));
    camara.lookAt(x, 5.425 + 2.823 * cerca, z);
    return;
  }
  if (punto.tema === 'terrazas') {
    const giro = T.MathUtils.smoothstep(angulo, 1.276, 2.71);
    const radio = 5.743 + 3.975 * giro;
    camara.position.set(x + radio * Math.sin(angulo), 7.196 - 1.791 * giro, z + radio * Math.cos(angulo));
    camara.lookAt(x - 1.792 + 2.337 * giro, y - 1.733 + 1.725 * giro, z + 1.678 * giro);
    return;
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
  if (punto.tema === 'lajial') {
    // Barrido desde los pliegues hasta la colada rota contigua.
    const bloques = T.MathUtils.smoothstep(Math.cos(angulo - punto.segunda), 0.16, 1);
    const radio = 4.496 - 0.588 * bloques, foco = x + 3.974 * bloques;
    camara.position.set(foco + radio * Math.sin(angulo), y + 3.694, z + radio * Math.cos(angulo));
    camara.lookAt(foco, y - 0.286 * bloques - 0.296 / zoom, z);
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

/** El menú queda a la izquierda en horizontal. En vertical la portada
 * reserva el hueco entre el título y los mandos. Descentrar el frustum
 * conserva la fuga de las fachadas mientras cambia la ventana. */
export function marcoPanorama(camara: T.PerspectiveCamera, ancho: number, alto: number) {
  const horizontal = ancho / alto >= 1.16;
  // Con menos de 760 px de alto el menú ocupa una proporción mayor.
  const margen = horizontal ? 0.055 : 0.123 - 0.04 * T.MathUtils.smoothstep(alto, 568, 760);
  camara.zoom = 1;
  camara.setViewOffset(ancho, alto, horizontal ? -0.194 * ancho : 0,
    alto * margen, ancho, alto);
}

export function mirarPanorama(
  camara: T.PerspectiveCamera, centro: T.Vector3, plano: Panorama, t: number,
) {
  const { foco, giro, distancia, picado, arco = 0.242 } = plano;
  centro.set(...foco);
  const angulo = giro + arco * Math.sin(t * 0.129);
  // En El Hierro el brazo alargado choca con la ladera detrás de la cueva.
  const margen = plano.pueblo === 'charco-azul' ? .19 : .38;
  const d = distancia * (1 + margen * (1 - T.MathUtils.smoothstep(camara.aspect, 0.45, 0.91)));
  const radio = d * Math.cos(picado);
  camara.position.set(
    centro.x + radio * Math.sin(angulo),
    centro.y + d * Math.sin(picado),
    centro.z + radio * Math.cos(angulo),
  );
  camara.lookAt(centro);
}
