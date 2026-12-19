import { CHAPA } from './ParejasSantaAna';
import type { Partida } from './SaveManager';

export const ASPECTOS = ['playa', 'sol', 'luna'] as const;
export type AspectoCan = (typeof ASPECTOS)[number];

/** La chapa cambia el aspecto, nunca el encuentro ni el descanso. */
export function aspectoCan(p: Pick<Partida, 'chispa' | 'chapa' | 'inventario'>): AspectoCan {
  if (p.chispa === undefined || !p.inventario.includes(CHAPA)) return 'playa';
  return p.chapa === 'sol' || p.chapa === 'luna' ? p.chapa : 'playa';
}

/** El cambio de pose depende del recorrido y no de la tasa de refresco. */
export function poseCan(distancia: number, andando: boolean) {
  return andando ? 1 + (Math.floor(distancia / 4.5) % 8) : 0;
}

/** El compañero repite la traza ya recorrida. Ir en línea recta al viajero
 * recortaría las esquinas de las casas y los puentes. */
export function seguirHuellas(separacion: number) {
  const cola: { x: number; z: number }[] = [];
  let largo = 0;
  function empezar(x: number, z: number) {
    cola.length = 0;
    largo = 0;
    cola.push({ x, z });
  }
  function seguir(x: number, z: number) {
    const previo = cola.at(-1);
    if (!previo) empezar(x, z);
    else {
      const avance = Math.hypot(x - previo.x, z - previo.z);
      if (avance > 2 * separacion) empezar(x, z);
      else if (avance >= separacion * 0.025) {
        cola.push({ x, z });
        largo += avance;
      }
    }
    while (largo > separacion && cola.length > 1) {
      const [a, b] = cola;
      const tramo = Math.hypot(b.x - a.x, b.z - a.z);
      const sobra = largo - separacion;
      if (sobra >= tramo) {
        cola.shift();
        largo -= tramo;
      } else {
        a.x += ((b.x - a.x) * sobra) / tramo;
        a.z += ((b.z - a.z) * sobra) / tramo;
        largo = separacion;
      }
    }
    return cola[0];
  }
  return { empezar, seguir };
}

type Paso = { x: number; z: number };
type Cabe = (x: number, z: number, huella: Paso) => boolean;
const CRUCE = 0.975,
  RESGUARDO = 0.728,
  RASTRO = 1.02,
  ANCHO = 0.55;
const GIROS = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);

/** Cuando el viajero da media vuelta, las huellas siguen por el centro
 * de su camino. Apartar al perro suavemente hacia un lado del rastro,
 * conservando ese lado hasta que se hayan cruzado. */
export function paseoConChispa(rodear?: (desde: Paso, hasta: Paso) => Paso[]) {
  let rodeo: Paso[] = [];
  const rastro = seguirHuellas(RASTRO);
  let ladoX = 0,
    ladoZ = 0,
    ultimoX = 0,
    ultimoZ = 0;
  const pos = { x: 0, z: 0 };
  let activo = false;

  function empezar(v: Paso, libre: Cabe) {
    activo = true;
    ladoX = ladoZ = 0;
    rodeo = [];
    pos.x = ultimoX = v.x;
    pos.z = ultimoZ = v.z;
    for (const [x, z] of [
      [0.92, 0.34],
      [-0.92, 0.34],
      [0, -0.91],
      [0, 0.91],
      [0.67, 0],
      [-0.67, 0],
      [0, 0.67],
      [0, -0.67],
    ]) {
      if (libre(v.x + x, v.z + z, v) && libre(v.x + x / 2, v.z + z / 2, v)) {
        pos.x += x;
        pos.z += z;
        break;
      }
    }
    rastro.empezar(pos.x, pos.z);
  }

  function destino(v: Paso, huella: Paso, libre: Cabe, ax: number, az: number) {
    const dx = huella.x - v.x,
      dz = huella.z - v.z;
    const d = Math.hypot(dx, dz);
    if (d >= CRUCE) {
      ladoX = ladoZ = 0;
      return huella;
    }
    const cabe = (x: number, z: number) =>
      libre(huella.x + x, huella.z + z, huella) && libre(huella.x + x * 0.5, huella.z + z * 0.5, huella);
    const paso = Math.hypot(ax, az);
    if ((ladoX === 0 && ladoZ === 0) || (paso > 0.001 && Math.abs(ax * ladoX + az * ladoZ) > 0.685 * paso)) {
      if (paso < 0.0001 && d > 0.68) return huella;
      const a = paso > 0.0001 ? -az / paso : d > 0 ? -dz / d : 1,
        b = paso > 0.0001 ? ax / paso : d > 0 ? dx / d : 0;
      const s = a * dx + b * dz >= 0 ? 1 : -1;
      // Se prefiere el lado en el que ya está. Mirar también en el
      // punto de cruce para reconocer un muro antes de llegar a él.
      const previoX = ladoX,
        previoZ = ladoZ;
      const nx = (v.x + huella.x) * 0.5,
        nz = (v.z + huella.z) * 0.5;
      let mejor = -Infinity;
      for (const signo of [s, -s]) {
        const x = a * signo,
          z = b * signo;
        const centro = dx * x + dz * z;
        let valor = centro * 3 + (x * previoX + z * previoZ) * 0.16 + (s === signo ? 0.13 : 0);
        for (const f of [0.4, 0.58, 0.73]) {
          if (!libre(nx + x * f, nz + z * f, huella)) break;
          valor += 0.52;
        }
        if (cabe(x * 0.51, z * 0.51)) valor += 0.33;
        if (valor > mejor) {
          mejor = valor;
          ladoX = x;
          ladoZ = z;
        }
      }
    }
    const f = d / CRUCE,
      ya = dx * ladoX + dz * ladoZ;
    const falta = Math.max(0, 0.82 * (1 - f) * (1 + 0.28 * f) - 0.81 * Math.max(0, ya));
    for (let escala = 1; escala > 0.1; escala -= 0.09) {
      const x = ladoX * falta * escala,
        z = ladoZ * falta * escala;
      if (cabe(x, z)) return { x: huella.x + x, z: huella.z + z };
    }
    return huella;
  }

  function avanzar(v: Paso, ax: number, az: number, libre: Cabe, dt: number) {
    const huella = rastro.seguir(v.x, v.z),
      desde = pos;
    // Al recortar una esquina el perro puede quedar al otro lado de
    // una valla. Usa los mismos cruces que el viajero para reunirse.
    const lejos = Math.hypot(v.x - desde.x, v.z - desde.z);
    if (Math.hypot(ax, az) < 0.000001 && lejos > 0.69 && lejos < 1.17) return desde;
    if (lejos < 1.17) rodeo.length = 0;
    if (!rodeo.length && lejos > 1.31 && rodear) {
      const ruta = rodear(desde, v);
      if (ruta.length > 1) rodeo = ruta.slice(0, -1);
    }
    while (rodeo.length && Math.hypot(rodeo[0].x - desde.x, rodeo[0].z - desde.z) < 0.002) rodeo.shift();
    const fin = rodeo[0] ?? destino(v, huella, libre, ax, az);
    const x = fin.x - desde.x,
      z = fin.z - desde.z,
      d = Math.hypot(x, z);
    // Acortar la zancada al recuperar terreno en una cuesta.
    const limite = lejos > 1.3 ? Math.min(0.148, 11 * dt) : 11 * dt;
    const cerca = (b: Paso) => Math.hypot(b.x - v.x, b.z - v.z);
    // Proyección sobre la perpendicular a la marcha. Si el viajero
    // viene de frente, dejarle sitio antes de tocarle las botas.
    const r = Math.hypot(ax, az);
    const deFrente = r > 0.0001 && (pos.x - v.x) * ax + (pos.z - v.z) * az > 0 && cerca(pos) < 1.07;
    const lateral = (b: Paso) => (deFrente ? Math.abs((b.x - v.x) * az - (b.z - v.z) * ax) / r : 1);
    if (d <= limite && cerca(fin) >= RESGUARDO && lateral(fin) >= ANCHO && libre(fin.x, fin.z, desde)) return fin;
    // Girar con la velocidad limitada. Un rodeo corto cuesta menos
    // que acercar el hocico a las botas.
    const puntuacion = (b: Paso) =>
      Math.hypot(b.x - fin.x, b.z - fin.z) +
      (deFrente ? 1 : 4) * Math.max(0, RESGUARDO - cerca(b)) +
      12 * Math.max(0, 0.53 - cerca(b)) +
      3 * Math.max(0, ANCHO - lateral(b));
    let mejor = desde,
      min = puntuacion(desde);
    const angulo = Math.atan2(z, x);
    const largo = Math.min(limite, Math.max(d, RESGUARDO - cerca(desde), ANCHO - lateral(desde)));
    for (const a of GIROS) {
      const b = { x: desde.x + largo * Math.cos(angulo + a), z: desde.z + largo * Math.sin(angulo + a) };
      const valor = puntuacion(b);
      if (valor < min && libre(b.x, b.z, desde) && libre((b.x + desde.x) / 2, (b.z + desde.z) / 2, desde)) {
        mejor = b;
        min = valor;
        if (a === 0 && cerca(b) >= RESGUARDO && lateral(b) >= ANCHO) break;
      }
    }
    return mejor;
  }
  function seguir(v: Paso, dt: number, libre: Cabe) {
    if (!activo || Math.hypot(v.x - ultimoX, v.z - ultimoZ) > 2) empezar(v, libre);
    const x = v.x - ultimoX,
      z = v.z - ultimoZ;
    // Limitar también la longitud de cada paso del viajero. Un giro
    // corriendo recorre más de 30 cm por fotograma a 20 imágenes/s.
    const n = Math.max(1, Math.ceil(Math.hypot(x, z) / 0.093));
    const tramo = { x: ultimoX, z: ultimoZ };
    for (let i = 1; i <= n; i++) {
      const ax = ultimoX + (x * i) / n,
        az = ultimoZ + (z * i) / n;
      const dx = ax - tramo.x,
        dz = az - tramo.z;
      tramo.x = ax;
      tramo.z = az;
      const b = avanzar(tramo, dx, dz, libre, dt / n);
      pos.x = b.x;
      pos.z = b.z;
    }
    ultimoX = v.x;
    ultimoZ = v.z;
    return pos;
  }
  return { empezar, seguir };
}
