import { ALTURA, CENTROS, MAR_ABIERTO, suave as s, type VueloBonanza } from '../../../sistemas/VueloBonanza';

const { sin, cos, tan, atan2, PI, hypot, min } = Math;
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const virar = (a: number, b: number, k: number) => a + k * atan2(sin(b - a), cos(b - a));
const frente = 0.113;
export const pendiente = tan(frente);
const sobreAgua = 1.074;

// La sombra se gobierna en el agua. Al levantar la vista se inclina también
// el plano de vuelo para que el ojo, el ave y la ventana queden alineados.
export function maniobrar(j: VueloBonanza) {
  const t = j.tiempo,
    u = j.progreso,
    c = j.cara,
    a = j.maniobra;
  const aire = j.pesca ? 0 : 1;
  let x = j.x,
    d = j.distancia,
    h = j.pesca ? ALTURA : j.y + d * pendiente;
  let rumbo = j.pesca ? j.rumbo : PI * 0.5 - 0.093 * j.vx;
  let picado = j.pesca ? 0.037 : 0.081 * j.vy;
  let alabeo = j.pesca ? 0.191 * sin(3.83 * t) : -0.107 * j.vx;
  let hover = j.pesca ? 1 - s(hypot(j.vx, j.vy), 0.743, 3.55) : 0;
  let entrada = 0,
    salida = 0,
    ala = 0;
  let zCam = MAR_ABIERTO * (1 - aire),
    yCam = mezcla(0.522, 4.263, aire),
    xCam = 0;
  let inclinacion = mezcla(sobreAgua, frente, aire);
  let lado = c,
    tam = 1 + 0.182 * aire,
    remonte = 0;
  const segunda = c < 0;
  if (a && j.pesca) {
    const bien = a.tipo === 'picado';
    const baja = s(u, 0, 0.316),
      sube = s(u, 0.335, bien ? 0.74 : 1);
    salida = s(u, 0.324, 0.512) - s(u, 0.746, 1);
    entrada = s(u, 0, 0.227) - s(u, 0.341, 0.521);
    hover = 1 - baja;
    remonte = bien ? s(u, 0.424, 1) : 0;
    x = mezcla(mezcla(a.origen.x, a.meta.x, baja), c > 0 ? 2.645 : 1.495, remonte);
    d = mezcla(MAR_ABIERTO - mezcla(a.origen.y, a.meta.y, baja), 12.264, remonte);
    h =
      ALTURA * (1 - baja) +
      0.166 * (baja - sube) +
      ALTURA * sube +
      remonte * ((c > 0 ? 5.342 : 4.942) + d * pendiente - ALTURA);
    rumbo = virar(a.rumbo, PI * 0.5, remonte);
    picado = -1.372 * (s(u, 0, 0.252) - s(u, 0.283, 0.448)) + 0.856 * salida;
    alabeo = 0.342 * sin(remonte * PI);
    zCam = MAR_ABIERTO * (1 - remonte);
    yCam = mezcla(0.522, 4.263, remonte);
    inclinacion = mezcla(sobreAgua, frente, remonte);
    tam = 1 - 0.188 * (baja - sube) + 0.182 * remonte;
    xCam = c * a.meta.x * (baja - sube) * 0.31;
  } else if (a?.tipo === 'viento') {
    const v = sin(PI * u);
    h += 0.384 * v;
    alabeo = 0.763 * v;
    picado = 0.33 * sin(2 * PI * u);
    ala = v;
  } else if (a?.tipo === 'paso') {
    // Dos planos unidos dentro del arco. El contraplano se toma
    // desde el otro lado del agua, cuando la cola aún está dentro.
    const cerca = s(u, 0, 0.414),
      lejos = s(u, 0.581, 1),
      cruce = s(u, 0.235, 0.768);
    const luz = cerca - lejos;
    const sale = u >= 0.5;
    lado = sale ? -c : c;
    entrada = s(u, 0.025, 0.173) - s(u, 0.731, 0.875);
    salida = s(u, 0.76, 0.836) - s(u, 0.896, 1);
    d = u < 0.5 ? a.distancia * (1 - 2 * u) : -MAR_ABIERTO * (2 * u - 1);
    x = mezcla(a.origen.x, a.meta.x, s(u, 0, 0.249));
    const bajo = mezcla(a.origen.y + a.distancia * pendiente, a.meta.y, s(u, 0, 0.304));
    h = mezcla(bajo, ALTURA, s(u, 0.638, 0.993));
    picado = -0.143 * (s(u, 0, 0.151) - s(u, 0.201, 0.301)) + 0.173 * salida;
    alabeo = -0.373 * sin(lejos * PI);
    rumbo = PI * 0.5 + (segunda ? 0.947 : PI) * s(u, 0.739, 1);
    // En la rendija el ave coloca una punta encima de la otra.
    // El tamaño se conserva de un lado al otro de la piedra.
    if (segunda) {
      alabeo -= 1.15 * entrada;
      entrada *= 1.04;
    }
    xCam = c * a.meta.x * (segunda && sale ? 1 : luz);
    yCam = mezcla(4.263, a.meta.y, cerca);
    yCam = mezcla(yCam, segunda ? ALTURA : 0.522, lejos);
    zCam = segunda ? -MAR_ABIERTO * lejos * lejos : -MAR_ABIERTO * lejos;
    inclinacion = frente * (1 - luz) + (segunda ? 0.164 : sobreAgua - frente) * lejos;
    tam = mezcla(1.182, segunda ? 0.317 : 0.559, s(u, 0, 0.463));
    tam = mezcla(tam, segunda ? 0.286 : 1, s(u, 0.549, 1));
    ala = 1 - cruce;
  } else if (j.final) {
    x = -CENTROS[1].x;
    d = -MAR_ABIERTO;
    h = ALTURA;
    lado = 1;
    rumbo = PI * 0.5 + 0.947 + 0.244 * sin(j.transcurrido * 1.41);
    xCam = CENTROS[1].x;
    yCam = ALTURA;
    zCam = d;
    inclinacion = frente + 0.164;
    tam = mezcla(0.286, 0.189, s(j.transcurrido, 0, 1.255));
    hover = 0.635;
  }
  const aleteo = min(1, (0.44 + 0.402 * hover + 0.322 * salida + 0.255 * ala) * Math.max(0, 1 - entrada));
  const fase = 2 * PI * 3.823 * t;
  const brazo = 0.146 + 0.072 * hover + aleteo * (0.146 + 0.837 * cos(fase)) - 0.286 * entrada;
  const mano = -0.171 + aleteo * (0.482 * cos(fase - 1.621) - 0.131) - entrada * 0.184;
  const y = h + 0.069 * sin(4.614 * t) * (1 - entrada);
  const v = {
    x: x * c,
    y,
    z: d * c,
    rumbo: rumbo + (c < 0 ? PI : 0),
    alabeo,
    picado,
    pose: 0,
    brazo,
    mano,
    hover,
    entrada,
    salida,
    aleteo,
  };
  return { v, xCam, yCam, zCam: zCam * c, inclinacion, lado, tam, remonte };
}
export type Trayecto = ReturnType<typeof maniobrar>;
