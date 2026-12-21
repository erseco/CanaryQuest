import { BILLETES, alturaEstacion, sueloEstacion } from './estaca/terminal-plano';
import { NAIPES, sueloFonda } from './pozo/fonda-plano';
import { BARRA, escalera, sueloComedor } from './pena/comedor-plano';
import { MANDO_GTC, sueloGtc } from './gtc/pasarela';
import { BANCOS as BANCOS_REYES, sueloReyes, peldaños } from './reyes/nave-plano';
import { BANCOS, sueloCarmen } from './sebo/carmen-plano';
import { PUEBLOS, type Pueblo, type CasaPuerto, type Suelo } from '../data/pueblos';

export const PASTOR = { x: 4.5, z: 1 };
export const INICIO = { x: -5, z: 2.8 };
export const MUELLE = { x: -6.5, z: 3.35 };
/** Salida por carretera hacia el otro pueblo: en Mogán queda al final del barrio del espigón. */
export function camino(pueblo: Pueblo, desde?: Pueblo) {
  const { salidas, carretera } = PUEBLOS[pueblo];
  for (const salida of [salidas.desvio, salidas.guagua]) {
    if (salida && salida.destino === desde) return { x: salida.x, z: salida.z };
  }
  return carretera ?? { x: pueblo === 'mogan' ? 30.6 : 13.5, z: -5.3 };
}
/** Donde se coge y se deja el barco. */
export const muelle = (pueblo: Pueblo) => PUEBLOS[pueblo].embarcadero ?? MUELLE;
/** Donde aparece el viajero al entrar sin venir de otro pueblo. */
export const inicio = (pueblo: Pueblo) => PUEBLOS[pueblo].inicio ?? INICIO;
export type PuntoPuerto = typeof INICIO;
export const umbral = (c: CasaPuerto) => c.acceso ?? ({ x: c.x, z: c.z + c.fondo / 2 + 0.52 });

type Rect = [number, number, number, number];
const PUEBLO_IDS = Object.keys(PUEBLOS) as Pueblo[];
/** Pueblo que es también terminal del ferry (Agaete, Playa Blanca): se entra en él y en él se desembarca. */
export const puebloDeTerminal = (terminal: string) => PUEBLO_IDS.find((p) => PUEBLOS[p].poi === terminal);
/** Rectángulo que abarca todo lo pisable: las orillas, más la playa y el espigón donde los hay. */
function zona(pueblo: Pueblo): Rect {
  const { orillas, playa, espigon, suelos } = PUEBLOS[pueblo].plano;
  if (suelos?.length) return [
    Math.min(...suelos.map(s => s.r[0])), Math.min(...suelos.map(s => s.r[1])),
    Math.max(...suelos.map(s => s.r[2])), Math.max(...suelos.map(s => s.r[3])),
  ];
  if (!orillas.length) return [0, 0, 0, 0];
  return [
    playa ? -30.4 : Math.min(...orillas) - 6.2,
    -9.8,
    Math.max(...orillas) + 6.2,
    espigon !== undefined ? 12.9 : playa ? 4.85 : 3.4,
  ];
}
function obstaculos(pueblo: Pueblo): Rect[] {
  const { casas, plano } = PUEBLOS[pueblo];
  const rects: Rect[] = casas.map((c) => [
    c.x - c.ancho / 2 - 0.17,
    c.z - c.fondo / 2 - 0.17,
    c.x + c.ancho / 2 + 0.17,
    c.z + c.fondo / 2 + 0.17,
  ]);
  rects.push(...(plano.vallas ?? []));
  for (const c of plano.canales) rects.push([c - 1.75, -5.1, c + 1.75, 0.35], [c - 1.75, 1.65, c + 1.75, 4]);
  // Mar frente al muelle: todo salvo el ancho del espigón.
  const oeste = plano.playa ? -14.4 : -99;
  if (plano.espigon !== undefined)
    rects.push([oeste, 3.45, plano.espigon - 0.95, 99], [plano.espigon + 0.95, 3.45, 99, 99]);
  else if (plano.playa) rects.push([oeste, 3.45, 99, 99]);
  if (plano.playa)
    rects.push(
      [-99, 4.85, -14.4, 99], // mar frente a la playa
      [-15, -0.3, -14.4, 4.85], // muro del muelle: la arena queda más baja
      [-99, -99, -14.6, -6.05], // matorral tras la playa
    );
  return rects;
}
const zonas = Object.fromEntries(PUEBLO_IDS.map((p) => [p, zona(p)])) as Record<Pueblo, Rect>;
const limites = Object.fromEntries(PUEBLO_IDS.map((p) => [p, obstaculos(p)])) as Record<Pueblo, Rect[]>;
const dentro = ([a, b, c, d]: Rect, x: number, z: number, holgura = 0) =>
  x >= a - holgura && x <= c + holgura && z >= b - holgura && z <= d + holgura;
// Movimiento, altura y rutas comparten la misma tolerancia en las uniones de suelos.
const MARGEN_SUELO = 0.01;
export function transitable(x: number, z: number, pueblo: Pueblo = 'mogan') {
  const { suelos } = PUEBLOS[pueblo].plano;
  // Trazado propio: se pisa donde hay suelo; en los demás, dentro del rectángulo del pueblo.
  const enSuelo = suelos ? suelos.some((s) => dentro(s.r, x, z, MARGEN_SUELO)) : dentro(zonas[pueblo], x, z);
  return enSuelo && !limites[pueblo].some((r) => dentro(r, x, z));
}
/** Tramo del segmento a→b que cae dentro del rectángulo, como fracciones de 0 a 1. */
function tramo(a: PuntoPuerto, b: PuntoPuerto, r: Rect, margen = 0): [number, number] | null {
  const x0 = r[0] - margen, x1 = r[2] + margen;
  if (Math.max(a.x, b.x) < x0 || Math.min(a.x, b.x) > x1) return null;
  const z0 = r[1] - margen, z1 = r[3] + margen;
  if (Math.max(a.z, b.z) < z0 || Math.min(a.z, b.z) > z1) return null;
  let entrada = 0, salida = 1;
  const dx = b.x - a.x, dz = b.z - a.z;
  if (dx !== 0) {
    const u = (x0 - a.x) / dx, v = (x1 - a.x) / dx;
    entrada = Math.max(entrada, Math.min(u, v));
    salida = Math.min(salida, Math.max(u, v));
  }
  if (dz !== 0) {
    const u = (z0 - a.z) / dz, v = (z1 - a.z) / dz;
    entrada = Math.max(entrada, Math.min(u, v));
    salida = Math.min(salida, Math.max(u, v));
  }
  return entrada <= salida ? [entrada, salida] : null;
}
/** El segmento entero se puede caminar: no toca obstáculos ni se sale del suelo. */
function despejado(a: PuntoPuerto, b: PuntoPuerto, pueblo: Pueblo) {
  // Un pelo de holgura: rozar justo la esquina de un obstáculo también cuenta como tocarlo.
  for (const r of limites[pueblo]) {
    if (!tramo(a, b, r, 1e-6)) continue;
    // Un jugador puede haberse detenido a menos de una millonésima
    // del muro. Dejarle salir, siempre que no toque la propia pared.
    if (!(dentro(r, a.x, a.z, 1e-6) || dentro(r, b.x, b.z, 1e-6)) || tramo(a, b, r)) return false;
  }
  const { suelos } = PUEBLOS[pueblo].plano;
  if (!suelos) return dentro(zonas[pueblo], b.x, b.z);
  // Un paso de la cuadrícula casi siempre cabe en una sola losa.
  const intervalos: [number, number][] = [];
  for (const s of suelos) {
    const intervalo = tramo(a, b, s.r, MARGEN_SUELO);
    if (!intervalo) continue;
    if (intervalo[0] === 0 && intervalo[1] === 1) return true;
    intervalos.push(intervalo);
  }
  // Al cruzar varias losas la unión debe cubrir el segmento sin huecos.
  let cubierto = 0;
  for (const [t0, t1] of intervalos.sort((p, q) => p[0] - q[0])) {
    if (t0 > cubierto + 1e-9) return false;
    cubierto = Math.max(cubierto, t1);
  }
  return cubierto >= 1 - 1e-9 && transitable(b.x, b.z, pueblo);
}

const MARGEN_MURO = 0.00001;
// Las puntas de una rampa y los callejones junto a una puerta pueden
// contener al viajero sin contener un solo centro de la cuadrícula.
// Solo si falla la búsqueda normal, partir cada suelo en rectángulos
// sin obstáculos y cruzar entre ellos por el centro de su intersección.
function despejarSuelo(suelo: Rect, muros: Rect[]): Rect[] {
  let piezas = [suelo];
  for (const [x0, z0, x1, z1] of muros) {
    const izq = x0 - MARGEN_MURO, der = x1 + MARGEN_MURO;
    const fondo = z0 - MARGEN_MURO, frente = z1 + MARGEN_MURO;
    const siguiente: Rect[] = [];
    for (const r of piezas) {
      const [a, b, c, d] = r;
      if (c <= izq || a >= der || d <= fondo || b >= frente) {
        siguiente.push(r);
        continue;
      }
      if (a < izq) siguiente.push([a, b, izq, d]);
      if (c > der) siguiente.push([der, b, c, d]);
      const l = Math.max(a, izq), u = Math.min(c, der);
      if (b < fondo) siguiente.push([l, b, u, fondo]);
      if (d > frente) siguiente.push([l, frente, u, d]);
    }
    piezas = siguiente;
  }
  return piezas;
}

function salirDelBorde(desde: PuntoPuerto, hasta: PuntoPuerto, pueblo: Pueblo): PuntoPuerto[] {
  const { suelos } = PUEBLOS[pueblo].plano;
  const m = MARGEN_SUELO;
  const pisos: Rect[] = suelos?.map(({ r: [a, b, c, d] }) => [a - m, b - m, c + m, d + m]) ?? [zonas[pueblo]];
  const libres = pisos.flatMap(r => despejarSuelo(r, limites[pueblo]));
  const cola: number[] = [];
  const anterior = new Map<number, { padre: number; paso: PuntoPuerto }>();
  for (let i = 0; i < libres.length; i++) {
    if (!dentro(libres[i], desde.x, desde.z, MARGEN_MURO)) continue;
    cola.push(i);
    anterior.set(i, { padre: -1, paso: desde });
  }
  for (let n = 0; n < cola.length; n++) {
    const i = cola[n], r = libres[i];
    if (dentro(r, hasta.x, hasta.z, MARGEN_MURO) && despejado(anterior.get(i)!.paso, hasta, pueblo)) {
      const pasos = [hasta];
      for (let j = i; ; ) {
        const { padre, paso } = anterior.get(j)!;
        if (padre === -1) return pasos;
        pasos.unshift(paso);
        j = padre;
      }
    }
    for (let j = 0; j < libres.length; j++) {
      if (anterior.has(j)) continue;
      const s = libres[j];
      const a = Math.max(r[0], s[0]), b = Math.max(r[1], s[1]);
      const c = Math.min(r[2], s[2]), d = Math.min(r[3], s[3]);
      if (a > c || b > d) continue;
      const paso = { x: (a + c) / 2, z: (b + d) / 2 };
      if (!despejado(anterior.get(i)!.paso, paso, pueblo)) continue;
      anterior.set(j, { padre: i, paso });
      cola.push(j);
    }
  }
  return [];
}

const DIRECCIONES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

// El plano no cambia al caminar. Para cada centro de la cuadrícula basta recordar
// en qué direcciones se probó a salir (bits 0–3) y cuáles tenían paso (4–7).
// Solo se conserva la cuadrícula del último pueblo en el que hubo que buscar un rodeo.
let pasosDelPueblo: { pueblo: Pueblo; salidas: Uint8Array } | undefined;

// El camino directo sirve en una plaza. En callejones y muelles la cuadrícula busca el rodeo
// y después se quitan los recodos que el viajero puede atravesar en línea recta.
export function rutaPuerto(
  desde: PuntoPuerto,
  hasta: PuntoPuerto,
  pueblo: Pueblo = 'mogan',
): PuntoPuerto[] {
  if (!transitable(hasta.x, hasta.z, pueblo)) return [];
  const libre = (a: PuntoPuerto, b: PuntoPuerto) => despejado(a, b, pueblo);
  if (libre(desde, hasta)) return [hasta];
  // Una celda por medio metro. Dejar una fila de margen para examinar
  // a los vecinos de borde sin confundirlos con los de la fila siguiente.
  const [x0, z0, x1, z1] = zonas[pueblo];
  const izq = Math.floor(x0 * 2) - 1, norte = Math.floor(z0 * 2) - 1;
  const ancho = Math.ceil(x1 * 2) - izq + 2, alto = Math.ceil(z1 * 2) - norte + 2;
  if (pasosDelPueblo?.pueblo !== pueblo) {
    pasosDelPueblo = { pueblo, salidas: new Uint8Array(ancho * alto) };
  }
  const { salidas } = pasosDelPueblo;
  const vistos = new Uint8Array(ancho * alto);
  const cola = [desde], padres = [-1];
  let fin = -1;
  for (let i = 0; i < cola.length; i++) {
    const p = cola[i];
    if (Math.hypot(p.x - hasta.x, p.z - hasta.z) < 0.8 && libre(p, hasta)) {
      fin = i;
      break;
    }
    const cx = Math.round(p.x * 2), cz = Math.round(p.z * 2);
    const origen = (cz - norte) * ancho + cx - izq;
    // El primer tramo sale de la posición exacta del viajero, que puede estar
    // al otro lado de un muro respecto al centro de su celda.
    const conocidas = i === 0 ? 0 : salidas[origen];
    for (let d = 0; d < DIRECCIONES.length; d++) {
      const [dx, dz] = DIRECCIONES[d];
      const x = cx + dx, z = cz + dz;
      const clave = (z - norte) * ancho + x - izq;
      if (vistos[clave]) continue;
      const bit = 1 << d;
      if ((conocidas & bit) && !(conocidas & (bit << 4))) continue;
      const q = { x: x / 2, z: z / 2 };
      if (!(conocidas & bit)) {
        const pasa = libre(p, q);
        if (i !== 0) salidas[origen] |= pasa ? bit | (bit << 4) : bit;
        if (!pasa) continue;
      }
      vistos[clave] = 1;
      cola.push(q);
      padres.push(i);
    }
  }
  const pasos = fin < 0 ? salirDelBorde(desde, hasta, pueblo) : [hasta];
  for (let j = fin; j > 0; j = padres[j]) pasos.unshift(cola[j]);
  const ruta: PuntoPuerto[] = [];
  let ancla = desde;
  for (let k = 0; k < pasos.length; ) {
    let m = k;
    while (m + 1 < pasos.length && libre(ancla, pasos[m + 1])) m++;
    ruta.push((ancla = pasos[m]));
    k = m + 1;
  }
  return ruta;
}
function cotaLosa(s: Suelo, x: number, z: number, cota = s.cota) {
  const [x0, z0, x1, z1] = s.r;
  const px = Math.max(x0, Math.min(x1, x)), pz = Math.max(z0, Math.min(z1, z));
  if (cota) return cota(px, pz);
  if (s.y2 === undefined) return (s.y ?? 0) - (s.baja ?? 0) * Math.max(0, pz - 3.7);
  const t = s.eje === 'x' ? (px - x0) / (x1 - x0) : (pz - z0) / (z1 - z0);
  return (s.y ?? 0) + (s.y2 - (s.y ?? 0)) * t;
}

/** Altura del suelo: la joroba de cada puente, la arena que baja al agua, un pantalán flotante. */
export function alturaPaseo(x: number, z: number, pueblo: Pueblo = 'mogan'): number {
  const { canales, playa, suelos, cota } = PUEBLOS[pueblo].plano;
  if (suelos) {
    // En un cruce manda el suelo que se pisa. Solo al salir por milímetros se
    // prolonga la cota del borde, sin tomar la altura de una rampa vecina.
    // Al reproyectar un borde exacto, la cámara puede introducir redondeos de 10⁻¹².
    const s = suelos.find((s) => dentro(s.r, x, z, 1e-8))
      ?? suelos.find((s) => dentro(s.r, x, z, MARGEN_SUELO));
    if (!s) return cota?.(x, z) ?? 0;
    return cotaLosa(s, x, z, cota);
  }
  if (cota) return cota(x, z);
  if (playa && x < -14.5) return z > 0 ? -0.16 * z : 0;
  if (Math.abs(z - 1) > 0.85) return 0;
  const canal = canales.find((c) => Math.abs(x - c) < 2.2);
  return canal === undefined ? 0 : 0.38 * Math.cos(((x - canal) * Math.PI) / 4.4);
}

/** Una bota puede asomar fuera de la franja transitable. La suela
 * apoya en el borde de esa misma losa, incluso sobre un barranco.
 * Solo se repasan las losas cercanas para los sondeos de ambos pies. */
export function sueloParaBotas(pueblo: Pueblo) {
  const { cota, suelos } = PUEBLOS[pueblo].plano;
  if (cota) return cota;
  if (!suelos?.length) return (x: number, z: number) => alturaPaseo(x, z, pueblo);
  const cerca: Suelo[] = [];
  let cx = Infinity, cz = Infinity;
  return (x: number, z: number) => {
    if (Math.abs(x - cx) > 0.96 || Math.abs(z - cz) > 0.96) {
      cerca.length = 0;
      for (const s of suelos) if (dentro(s.r, x, z, 1.72)) cerca.push(s);
      cx = x;
      cz = z;
    }
    let losa: Suelo | undefined, distancia = Infinity;
    for (const s of cerca) {
      const [x0, z0, x1, z1] = s.r;
      const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1);
      const d = dx * dx + dz * dz;
      if (d < distancia) {
        losa = s;
        distancia = d;
        if (d <= 1e-16) break;
      }
    }
    return losa ? cotaLosa(losa, x, z) : alturaPaseo(x, z, pueblo);
  };
}

type Vector = PuntoPuerto & { y: number };

/** Primera superficie bajo el puntero. Dirección unitaria en coordenadas del mundo.
 * Una pasarela solapada tiene la misma prioridad que al caminar por ella. */
export function tocarPaseo(
  origen: Vector, dir: Vector, pueblo: Pueblo, alcance: number,
  recortado?: (x: number, y: number, z: number) => boolean,
) {
  const { suelos, cota, hueco } = PUEBLOS[pueblo].plano;
  let distancia = alcance;
  let punto: (PuntoPuerto & { distancia: number }) | undefined;
  const probar = (t: number, r: Rect) => {
    if (!(t > 0 && t <= distancia)) return;
    const x = origen.x + t * dir.x, z = origen.z + t * dir.z;
    if (!dentro(r, x, z, MARGEN_SUELO)) return;
    const y = origen.y + t * dir.y;
    if (Math.abs(y - alturaPaseo(x, z, pueblo)) > 0.001 || hueco?.(x, y, z)) return;
    // El peldaño que se ha recortado para ver al viajero tampoco recoge el toque.
    if (recortado?.(x, y, z)) return;
    distancia = t;
    punto = { x, z, distancia };
  };

  const curvas: Suelo[] = [];
  if (suelos && !cota) {
    for (const s of suelos) {
      if (s.cota) {
        curvas.push(s);
        continue;
      }
      const { r, y = 0, y2, eje, baja } = s;
      // Intersección exacta con una losa horizontal o con el plano de una rampa.
      if (y2 === undefined) {
        probar((y - origen.y) / dir.y, r);
        if (baja) probar((y - origen.y - baja * (origen.z - 3.7)) / (dir.y + baja * dir.z), r);
      } else {
        const c = eje === 'x' ? 0 : 1;
        const pendiente = (y2 - y) / (r[c + 2] - r[c]);
        const lado = eje === 'x' ? 'x' : 'z';
        probar((y - origen.y + pendiente * (origen[lado] - r[c])) / (dir.y - pendiente * dir[lado]), r);
      }
    }
    if (!curvas.length) return punto;
  }

  // Los puentes curvos y las dunas no son planos. Buscar solo en las franjas
  // que atraviesa el rayo y afinar el primer cruce con el relieve.
  const final = { x: origen.x + alcance * dir.x, z: origen.z + alcance * dir.z };
  const franjas: Suelo[] = curvas.length ? curvas : suelos ?? [{ r: zonas[pueblo] }];
  for (const s of franjas) {
    const { r } = s;
    const tramoEnSuelo = tramo(origen, final, r, s.cota ? MARGEN_SUELO : 0);
    if (!tramoEnSuelo) continue;
    const diferencia = (t: number) => {
      const x = origen.x + t * dir.x, z = origen.z + t * dir.z;
      const y = cota ? cota(x, z) : s.cota ? cotaLosa(s, x, z) : alturaPaseo(x, z, pueblo);
      return origen.y + t * dir.y - y;
    };
    const hasta = Math.min(distancia, tramoEnSuelo[1] * alcance);
    let antes = tramoEnSuelo[0] * alcance;
    if (antes > hasta) continue;
    let anterior = diferencia(antes);
    if (Math.abs(anterior) < 2e-6) probar(antes, r);
    while (antes < hasta && antes < distancia) {
      // Cerca de las crestas el rayo puede rozar dos veces la arena en pocos centímetros.
      const paso = Math.min(0.7, Math.max(0.004, Math.abs(anterior) * 0.34));
      const t = Math.min(hasta, antes + paso);
      const siguiente = diferencia(t);
      if (Math.abs(siguiente) < 2e-6) probar(t, r);
      if ((anterior > 0) !== (siguiente > 0)) {
        let a = antes, b = t;
        for (let k = 0; k < 15; k++) {
          const mitad = (a + b) / 2;
          if ((diferencia(mitad) > 0) === (anterior > 0)) a = mitad;
          else b = mitad;
        }
        probar((a + b) / 2, r);
        if (distancia <= b) break;
      }
      antes = t;
      anterior = siguiente;
    }
  }
  return punto;
}

/** Mesa a la derecha y muebles a la izquierda. Todo punto libre conecta con el pasillo x = 0. */
export function plantaInterior(casa?: CasaPuerto) {
  // Centro y dimensiones de la mesa, límite lateral y fondo del mueble de la izquierda.
  switch (casa?.interior) {
    case 'estacion': return BILLETES;
    case 'fonda': return NAIPES;
    case 'comedor': return BARRA;
    case 'gtc': return MANDO_GTC;
    case 'carmen': return BANCOS;
    case 'santuario': return BANCOS_REYES;
    case 'obrador': return { x: 2.657, z: 0.006, ancho: 2.813, fondo: 2.086, lado: -1.403, hasta: 1.301 };
    case 'exposicion': return { x: 2.337, z: -.222, ancho: 2.67, fondo: 2.661, lado: -1.571, hasta: 1.064 };
    case 'chachi': return { x: 2.45, z: 0.21, ancho: 2.72, fondo: 1.879, lado: -1.52, hasta: 1.533 };
    case 'mentidero': return { x: 2.276, z: 0.317, ancho: 2.282, fondo: 1.923, lado: -1.533, hasta: 1.327 };
    case 'geologia': return { x: 2.28, z: 0.187, ancho: 2.583, fondo: 1.923, lado: -1.61, hasta: 0.762 };
    case 'colmo': return { x: 2.39, z: 0.192, ancho: 2.33, fondo: 1.47, lado: -1.61, hasta: 0.883 };
    case 'coleccion': return { x: 2.45, z: 0, ancho: 1.82, fondo: 3.76, lado: -1.33, hasta: 0.874 };
    case 'mudada': return { x: 2.29, z: 0.38, ancho: 2.54, fondo: 2.015, lado: -1.6, hasta: 0.67 };
    case 'buceo': return { x: 2.43, z: 0.36, ancho: 2.32, fondo: 1.72, lado: -1.6, hasta: 0.67 };
    case 'queseria': return { x: 2.43, z: 0.14, ancho: 2.16, fondo: 1.94, lado: -1.65, hasta: 0.67 };
    case 'lonja': return { x: 2.64, z: -0.3, ancho: 1.8, fondo: 3.2, lado: -1.6, hasta: 0.9 };
    case 'redes': return { x: 2.45, z: 0.32, ancho: 2.2, fondo: 1.45, lado: -1.8, hasta: 0.5 };
    case 'alfareria': return { x: 2.45, z: -0.4, ancho: 1.95, fondo: 1.95, lado: -1.75, hasta: 0.6 };
    case 'patio': return { x: 2.8, z: -1, ancho: 1.4, fondo: 1.6, lado: -1.5, hasta: 0.88 };
    case 'cocina': return { x: 2.06, z: 0.42, ancho: 2.1, fondo: 1.3, lado: -1.65, hasta: 0.3 };
    case 'reloj': return { x: 2.24, z: -1.24, ancho: 2.54, fondo: 1.26, lado: -1.75, hasta: 0.2 };
    case 'marinero': return { x: 2.32, z: -0.18, ancho: 2.14, fondo: 1.32, lado: -1.82, hasta: 0.4 };
    default: return { x: 2.75, z: -0.6, ancho: 1.5, fondo: 1.9, lado: -2.05, hasta: 0.12 };
  }
}

export function alturaInterior(z: number, casa: CasaPuerto) {
  if (casa.interior === 'estacion') return alturaEstacion(z);
  return casa.interior === 'comedor' ? escalera(z) : casa.interior === 'santuario' ? peldaños(z) : 0;
}

export function sueloInterior(x: number, z: number, casa?: CasaPuerto) {
  if (casa?.interior === 'estacion') return sueloEstacion(x, z);
  if (casa?.interior === 'fonda') return sueloFonda(x, z);
  if (casa?.interior === 'comedor') return sueloComedor(x, z);
  if (casa?.interior === 'gtc') return sueloGtc(x, z);
  if (casa?.interior === 'carmen') return sueloCarmen(x, z);
  if (casa?.interior === 'santuario') return sueloReyes(x, z);
  const m = plantaInterior(casa);
  return (
    Math.abs(x) <= 3.65 && z >= (casa?.interior === 'exposicion' ? -1.667 : -2.05) && z <= 2.8 &&
    !(x > m.x - m.ancho / 2 - 0.25 && Math.abs(z - m.z) < m.fondo / 2 + 0.25) &&
    !(x < m.lado && z < m.hasta)
  );
}

export function enPuertaInterior(x: number, z: number) {
  return Math.abs(x) < 0.85 && z > 2.45;
}

export function juntoALaMesa(x: number, z: number, casa: CasaPuerto) {
  const m = plantaInterior(casa);
  return !enPuertaInterior(x, z) && x > m.x - m.ancho / 2 - 1.15 && Math.abs(z - m.z) < m.fondo / 2 + 0.8;
}
