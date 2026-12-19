import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { garganta, trino } from '../sitios/trino';
import { MIRAR_BARRANCO, MURETE } from '../sitios/julan-plano';
import { cernicalo } from './cernicalo';

const { sin, cos, atan2, asin, hypot, min, max } = Math;
const { smoothstep, clamp } = T.MathUtils;
const llamada = [
  [0, 0.101, 1914, 2918, 2234],
  [0.132, 0.175, 2279, 3257, 2059],
  [0.374, 0.098, 1944, 2854, 2144],
  [0.513, 0.167, 2116, 3184, 2047],
] as const;
const roca = new T.Vector3(MURETE.x, MURETE.y, MURETE.z);
const viento = new T.Vector3(23.41, 4.157, -18.761);
// El cernido se interpone entre dos recorridos medidos por distancia.
// El final del primero y el inicio del picado apuntan al mismo lado.
const subida = new T.CatmullRomCurve3([
  roca,
  new T.Vector3(30.116, 2.079, -7.446),
  new T.Vector3(29.221, 3.349, -11.613),
  new T.Vector3(27.714, 3.745, -16.433),
  new T.Vector3(25.359, 4.037, -18.63),
  viento,
]);
const bajada = new T.CatmullRomCurve3([
  viento,
  new T.Vector3(20.815, 3.529, -18.956),
  new T.Vector3(15.358, 0.383, -20.873),
  new T.Vector3(13.137, -1.167, -24.766),
  new T.Vector3(17.39, -1.109, -28.895),
  new T.Vector3(26.137, 0.365, -29.137),
  new T.Vector3(32.78, 1.928, -24.69),
  new T.Vector3(35.316, 3.073, -17.281),
  new T.Vector3(34.266, 2.712, -11.143),
  new T.Vector3(32.17, 1.916, -6.315),
  roca,
]);
const quieto = -0.764,
  centro = -1.644;
const subir = 3.589,
  caer = 6.995,
  fin = 13.356;
const corto = (a: number) => atan2(sin(a), cos(a));
const girar = (a: number, b: number, u: number) => a + corto(b - a) * u;
const instantes = [5.016, 7.901, 13.027, 1.047];

export function vueloDeCernicalo(audio?: Taller['audio']) {
  const ave = cernicalo(),
    { raiz, colocar } = ave;
  const linea = new T.Vector3(),
    proxima = new T.Vector3(),
    pasada = new T.Vector3();
  let lente = 0;
  let tiempo = 0,
    viaje = 0,
    proximidad = 0,
    espera = 0,
    sonido = 0;
  let observando = false,
    siguiendo = false;
  let detener: (() => void) | undefined;
  function callar() {
    detener?.();
    detener = undefined;
  }
  function posar(t: number, voz: number) {
    raiz.position.copy(roca);
    raiz.rotation.set(0, quieto + 0.064 * sin(2.184 * t), 0);
    colocar(t, {
      apertura: 0,
      batida: 0,
      abanico: 0,
      buscar: 0,
      freno: 0,
      mirar: 0.472 * sin(1.571 * t) + 0.079 * sin(t * 5.673),
      voz,
    });
  }
  function volar(s: number, t: number) {
    const tras = s >= caer;
    const r = tras ? bajada : subida;
    const f = tras ? (s - caer) / (fin - caer) : min(1, s / subir);
    const u = f * f * (3 - 2 * f);
    r.getPointAt(u, raiz.position);
    r.getTangentAt(u, linea);
    r.getTangentAt(max(0, u - 0.027), pasada);
    r.getTangentAt(min(1, u + 0.027), proxima);
    const abrir = smoothstep(s, 0.01, 0.301) * (1 - smoothstep(s, fin - 0.371, fin));
    const mandar = smoothstep(s, 0.055, 0.612) * (1 - smoothstep(s, fin - 0.51, fin));
    const cernido = smoothstep(s, subir - 0.555, subir) * (1 - smoothstep(s, caer, caer + 0.729));
    const frenar = smoothstep(s, fin - 1.632, fin - 0.612) * (1 - smoothstep(s, fin - 0.457, fin - 0.034));
    const batir = abrir * max(1 - smoothstep(s, 1.383, 2.133), cernido, smoothstep(s, fin - 2.161, fin - 1.024));
    const curva = clamp(corto(atan2(proxima.x, proxima.z) - atan2(pasada.x, pasada.z)), -0.667, 0.667);
    const a = mandar * (1 - cernido);
    const rumbo = girar(quieto, girar(atan2(linea.x, linea.z), centro, cernido), mandar);
    raiz.rotation.set(-asin(linea.y) * a * 0.813, rumbo, -0.839 * a * curva + 0.063 * abrir * sin(4.549 * t));
    raiz.position.x += cernido * 0.077 * sin(2.093 * t);
    raiz.position.z += cernido * 0.055 * cos(2.093 * t);
    raiz.position.y += cernido * 0.031 * sin(4.14 * t);
    colocar(t, {
      apertura: abrir,
      batida: batir,
      abanico: max(cernido, frenar),
      buscar: cernido,
      freno: frenar,
      mirar: 0.244 * curva * a + 0.164 * cernido * sin(2.737 * t),
      voz: 0,
    });
  }
  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle?: Rincon['detalle'], noche = 0, segunda = false) {
    const ver = detalle?.tema === 'cernicalo';
    const seguir = ver && segunda;
    const arrancar = seguir && !siguiendo;
    const estado = ver ? detalle.vuelo : undefined;
    if (ver !== observando || arrancar) {
      callar();
      sonido = 0;
      espera = 0;
    }
    observando = ver;
    siguiendo = seguir;
    // El reclamo se oye una sola vez al descubrir al ave, incluso con
    // el movimiento reducido. La pausa también interrumpe el audio.
    if (ver && !seguir && viaje === 0) {
      if (sonido < 0.399 && sonido + dt >= 0.399) detener = trino(audio?.(), llamada);
      sonido += dt;
    }
    if (reducir) {
      viaje = tiempo = espera = proximidad = 0;
      lente = seguir ? 1 : 0;
      if (seguir) {
        if (estado?.pose === 4) estado.pose = 0;
        const t = instantes[estado?.pose ?? 0] ?? instantes[0];
        volar(t, t);
      } else posar(0, 0);
    } else if (!seguir || !estado?.pausa) {
      const paso = dt * (seguir && estado?.lento ? 0.238 : 1);
      tiempo += paso;
      const d = hypot(pos.x - roca.x, pos.z - roca.z);
      // Contar el tiempo junto al muro, no el empleado en llegar hasta
      // él desde la curva. Al observar otra parada se reinicia la espera.
      if (!seguir && (detalle || d >= 21 || noche >= 0.43)) espera = 0;
      proximidad = !viaje && !detalle && d < 2.391 && noche < 0.43 ? proximidad + dt : 0;
      const espontaneo = !detalle && noche < 0.43 && (proximidad > 1.891 || (d < 21 && espera > 19.83));
      if (viaje || arrancar || espontaneo || (seguir && espera > 1.178)) {
        // Dar medio segundo a la cámara para retroceder antes de que
        // las alas se desplieguen. En el regreso se cierra con suavidad.
        if (!viaje) viaje = -0.503;
        viaje = viaje + paso * (ver ? 1 : 1.393) || Number.EPSILON;
        if (viaje >= fin) viaje = espera = 0;
      } else espera += paso;
      lente = clamp(lente + (viaje ? paso / 0.521 : -paso / 0.618), 0, 1);
      if (viaje > 0) volar(viaje, tiempo);
      else posar(tiempo, ver && !seguir ? garganta(sonido - 0.416, llamada) : 0);
      if (estado && seguir) {
        estado.pose = viaje === 0 ? 4 : viaje < subir - 0.259 ? 3 : viaje < caer + 0.248 ? 0 : viaje < fin - 1.771 ? 1 : 2;
      }
    }
    if (ver) {
      if (estado) estado.amplitud = smoothstep(lente, 0, 1);
      const { x, y, z } = raiz.position;
      Object.assign(detalle, { x, y, z });
    }
  }
  posar(0, 0);
  return { ave, actualizar, callar };
}

export function vigia(t: Taller) {
  const vuelo = vueloDeCernicalo(t.audio);
  const { raiz, superficies } = vuelo.ave;
  // Sillar de remate fuera de la acera, junto a la vaguada. Aunque el
  // ave esté en el aire se puede elegir su posadero para seguirla.
  const soporte = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  p('#715449', 0, -0.256, 0, 0.723, 0.497, 0.61);
  p('#534242', 0, -0.178, 0, 0.765, 0.127, 0.63);
  p('#94715b', 0, -0.086, 0, 0.831, 0.12, 0.697);
  p('#bf905f', 0, -0.023, 0, 0.821, 0.046, 0.68);
  reunir(soporte);
  soporte.position.copy(roca);
  t.escena.add(soporte, raiz);
  const bloque = soporte.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  return {
    hito: { nombre: MIRAR_BARRANCO.nombre, superficies: [...superficies, bloque] },
    actualizar: vuelo.actualizar,
    callar: vuelo.callar,
  };
}
