import * as T from 'three';
import { CADERA, TOBILLO, HUESO, frecuencia } from './marcha';
import { SEMICADERA, type Apoyo, type persona } from './persona';

const { PI, min, max, abs, atan2, atan, sin, cos, hypot, floor } = Math;
const { lerp, smoothstep, clamp } = T.MathUtils;
// Fracción del tiempo entre dos pisadas que una bota soporta el peso.
const CONTACTO = 0.443;
// Límites de la pieza inferior de la suela en persona.ts.
const LADOS = [-0.0925, 0.0925],
  FONDO = [-0.09, 0.194];

function bota() {
  return {
    x: 0,
    z: 0,
    giro: 0,
    subir: 0,
    cabeceo: 0,
    soltar: 0,
    talon: 0,
    punta: 0,
    huella: -Infinity,
    fijoX: 0,
    fijoZ: 0,
    rumbo: 0,
    apoyo: { posicion: new T.Vector3(), giro: new T.Quaternion() },
  };
}

type Pie = ReturnType<typeof bota>;
type Suelo = (x: number, z: number) => number;
export type Pisada = (x: number, z: number, rumbo: number, derecha: boolean, carrera: number, reducir: boolean) => void;

/** La planta se orienta en ambos ejes. Una última consulta en las cuatro
 * esquinas evita que al cruzar el final de la cuesta se hunda la punta. */
function ajustar(
  pie: Pie,
  origen: T.Vector3,
  direccion: number,
  suelo: Suelo,
  esquina: T.Vector3,
  rotacion: T.Euler,
  lateral: number,
  x = pie.x,
  z = pie.z,
  intentos = 3,
) {
  const { giro, apoyo } = pie;
  const c = cos(giro),
    s = sin(giro);
  const fondo = (suelo(x + 0.194 * s, z + 0.194 * c) - suelo(x - 0.09 * s, z - 0.09 * c)) / 0.284;
  const lado = (suelo(x + 0.0925 * c, z - 0.0925 * s) - suelo(x - 0.0925 * c, z + 0.0925 * s)) / 0.185;
  const inclinacion = atan(clamp(fondo, -1.03, 1.03));
  const { giro: q, posicion: p } = apoyo;
  // El talón deja la cuesta antes del despegue, con la punta en la
  // misma piedra. Bajando sucede al revés al recibir el peso.
  const balanceo =
    pie.talon * (0.117 + 0.317 * smoothstep(fondo, 0, 0.286) + 0.655 * smoothstep(fondo, 0.379, 0.739)) -
    pie.punta * (0.067 + 0.347 * smoothstep(-fondo, 0, 0.282) + 0.442 * smoothstep(-fondo, 0.379, 0.739));
  const pendiente = atan(clamp(lado * cos(inclinacion), -0.578, 0.578));
  const a = cos(direccion),
    b = sin(direccion);
  const pivote = balanceo > 0 ? 0.194 : -0.09;
  const angulo = balanceo + pie.cabeceo - inclinacion;
  q.setFromEuler(rotacion.set(angulo, giro - direccion, pendiente, 'YXZ'));
  const avance = pivote * (cos(inclinacion) - cos(angulo));
  const cx = x + s * avance,
    cz = z + c * avance;
  let alto = suelo(cx, cz);
  for (const u of LADOS)
    for (const v of FONDO) {
      esquina.set(u, 0, v).applyQuaternion(q);
      const px = cx + esquina.x * a + esquina.z * b,
        pz = cz - esquina.x * b + esquina.z * a;
      alto = max(alto, suelo(px, pz) - esquina.y);
    }
  p.set(0, TOBILLO, 0).applyQuaternion(q);
  p.x += (cx - origen.x) * a - (cz - origen.z) * b;
  p.z += (cx - origen.x) * b + (cz - origen.z) * a;
  p.y += alto + pie.subir - origen.y;
  // En una cresta o en un cambio de rasante muy pronunciado, buscar
  // apoyo más cerca de la cadera antes de estirar la rodilla del todo.
  if (intentos < 0) return;
  const longitud = (2 * HUESO - 0.006) ** 2 - (p.x - lateral) ** 2 - p.z ** 2;
  const falta = 0.432 - Math.sqrt(max(0.021, longitud)) - p.y;
  const ajuste = falta > 0 ? falta : min(0, 0.313 - p.y);
  if (abs(ajuste) < 0.002) return;
  if (!intentos) {
    if (falta > 0.028 || p.y > 0.398)
      ajustar(
        pie,
        origen,
        direccion,
        suelo,
        esquina,
        rotacion,
        lateral,
        origen.x + lateral * 0.52 * a,
        origen.z - lateral * 0.52 * b,
        -1,
      );
    return;
  }
  const k = ajuste / (0.038 + fondo ** 2 + lado ** 2);
  const recorte = falta > 0 ? min(0.47, falta * 2.35) : 0;
  const px = lerp(x + (s * fondo + c * lado) * k, origen.x + lateral * a, recorte);
  const pz = lerp(z + (c * fondo - s * lado) * k, origen.z - lateral * b, recorte);
  const ox = origen.x + lateral * a,
    oz = origen.z - lateral * b;
  const radio = min(1, 0.297 / max(0.01, hypot(px - ox, pz - oz)));
  ajustar(
    pie,
    origen,
    direccion,
    suelo,
    esquina,
    rotacion,
    lateral,
    lerp(ox, px, radio),
    lerp(oz, pz, radio),
    intentos - 1,
  );
}

/** Guarda cada huella en el mundo mientras sostiene el peso. Si cambia
 * bruscamente el rumbo, se levanta antes de llegar al límite de la pierna. */
export function pasosLibres(viajero: ReturnType<typeof persona>, suelo: Suelo) {
  const botas = [bota(), bota()];
  const pies: [Apoyo, Apoyo] = [botas[0].apoyo, botas[1].apoyo];
  const esquina = new T.Vector3(),
    rotacion = new T.Euler();
  const origen = viajero.position,
    desde = origen.clone();
  let anterior = 0,
    descanso = 1,
    girado = 0,
    inicio = true,
    alAndar = 0;

  return (dt: number, fase: number, peso: number, reducir: boolean, pisar?: Pisada) => {
    const angulo = viajero.rotation.y,
      s = sin(angulo),
      c = cos(angulo);
    const dx = origen.x - desde.x,
      dz = origen.z - desde.z;
    const avance = hypot(dx, dz),
      salto = inicio || avance > 0.41 || abs(origen.y - desde.y) > 0.429;
    const andando = !salto && avance > 1e-8 && fase > anterior;
    const ritmo = min(1, peso),
      carrera = T.MathUtils.clamp((peso - 1) / 0.42, 0, 1);
    const tramo = (0.5 * CONTACTO * PI) / frecuencia(peso);
    // La rodilla ya está orientada como el tronco cuando aterriza.
    // Acotar la desviación evita dejar la primera marca al otro lado
    // del cuerpo si se pulsa la dirección opuesta en ese fotograma.
    const delta = atan2(dx, dz) - angulo;
    const paso = angulo + clamp(atan2(sin(delta), cos(delta)), -0.461, 0.461);
    const a = sin(paso),
      b = cos(paso);
    const cambio = (fase - anterior) / PI;
    const fijo = !andando && !salto && angulo === girado && descanso > 0.278 && desde.equals(origen);
    descanso = salto ? 1 : andando ? 0 : descanso + dt;
    alAndar = andando ? min(1, alAndar + avance) : 0;
    for (let i = 0; i < 2 && !fijo; i++) {
      const pie = botas[i],
        lado = (i ? 1 : -1) * SEMICADERA;
      const x = origen.x + lado * c,
        z = origen.z - lado * s;
      const q = fase / PI + i - 0.5,
        indice = floor(q / 2),
        u = q - indice * 2;
      if (andando) {
        if (pie.huella !== indice && u < CONTACTO) {
          // Interpolar el instante de contacto aunque caiga entre fotogramas.
          const resto = avance * min(1, u / cambio);
          const pendiente = (suelo(x + 0.18 * a, z + 0.18 * b) - suelo(x - 0.18 * a, z - 0.18 * b)) / 0.36;
          // En bajadas muy fuertes, acercar el talón al cuerpo.
          const entrada = tramo - 0.07 * smoothstep(-pendiente, 0.596, 1);
          pie.fijoX = x + a * (entrada - resto);
          pie.fijoZ = z + b * (entrada - resto);
          pie.rumbo = angulo;
          pie.huella = indice;
          pisar?.(pie.fijoX, pie.fijoZ, angulo, i === 1, carrera, reducir);
        }
        const vuelo = smoothstep(u, CONTACTO, CONTACTO + 0.147);
        const t = max(0, (u - CONTACTO) / (2 - CONTACTO));
        const onda = PI * t,
          levante = sin(onda);
        const alcance = -tramo * (cos(onda) + sin(2 * onda) * (0.235 + 0.948 * Math.exp(-18 * levante ** 2)));
        const cruce = abs((pie.fijoX - x) * c - (pie.fijoZ - z) * s);
        const giro = atan2(sin(pie.rumbo - angulo), cos(pie.rumbo - angulo));
        if (u < CONTACTO)
          pie.soltar = max(
            smoothstep(hypot(pie.fijoX - x, pie.fijoZ - z), 0.226, 0.343),
            smoothstep(cruce, 0.113, 0.211),
            smoothstep(abs(giro), 0.585, 1.37),
          );
        const soltar = pie.huella !== indice ? 1 : pie.soltar;
        const libre = max(vuelo, soltar);
        const salida = smoothstep(alAndar, 0, 0.273);
        const distancia = alcance * salida;
        const vaiven = (0.052 + 0.072 * ritmo + 0.055 * carrera) * levante ** 1.047 * (1 + 0.117 * cos(onda));
        pie.x = lerp(pie.fijoX, x + s * distancia, libre);
        pie.z = lerp(pie.fijoZ, z + c * distancia, libre);
        pie.subir = vaiven + 0.074 * soltar * (1 - vuelo);
        pie.giro = angulo + giro * (1 - libre);
        pie.cabeceo = (0.205 + 0.161 * carrera) * sin(2 * onda);
        pie.talon = smoothstep(u, 0.224, 0.461) * (1 - smoothstep(u, 0.58, 0.846));
        pie.punta = 1 - smoothstep(u, 0, 0.22) + smoothstep(u, 1.592, 1.813);
      } else {
        const espera = u < CONTACTO ? 0.086 : 0;
        const fin = espera + 0.141;
        const duracion = max(0, min(1, (descanso - espera) / (fin - espera)));
        const transcurrido = min(dt, max(0, descanso - espera));
        const k = salto || descanso >= fin ? 1 : transcurrido / (fin - descanso + transcurrido);
        const levantar = min(1, hypot(x - pie.x, z - pie.z) * 6) * 0.073 * sin(PI * duracion);
        pie.x = lerp(pie.x, x, k);
        pie.z = lerp(pie.z, z, k);
        pie.subir = max(levantar, pie.subir * (1 - k));
        pie.giro += atan2(sin(angulo - pie.giro), cos(angulo - pie.giro)) * k;
        pie.cabeceo *= 1 - k;
        pie.punta *= 1 - k;
        pie.talon *= 1 - k;
        pie.huella = -Infinity;
      }
      ajustar(pie, origen, angulo, suelo, esquina, rotacion, lado);
    }
    if (fijo && peso < 0.0001) return;
    const pulso = cos((fase - PI * (0.5 + CONTACTO * 0.5)) * 2);
    const y = CADERA - ritmo * (0.027 + (reducir ? 0 : 0.021 + 0.008 * carrera) * pulso);
    viajero.apoyar(pies, y);
    desde.copy(origen);
    anterior = fase;
    girado = angulo;
    inicio = false;
  };
}
