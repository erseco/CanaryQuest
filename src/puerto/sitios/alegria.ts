import * as T from 'three';
import type { Rincon } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import { herrerillo } from '../serin';
import { garganta, trino } from './trino';

const { sin, cos, atan2, abs, PI } = Math;
const { lerp, smoothstep } = T.MathUtils;

// Dos llamadas separadas y una respuesta en tres notas. Frase original.
const llamada = [
  [0, 0.102, 3150, 3860, 3210],
  [0.187, 0.127, 3150, 3380, 2600],
  [0.461, 0.07, 3353, 2900, 2440],
  [0.559, 0.066, 3229, 2854, 2541],
  [0.644, 0.096, 3310, 2985, 2304],
] as const;
const posaderos = [
  { x: 15, y: 1.4305, z: 13.528, giro: -1.019 },
  { x: 12.803, y: 1.065, z: 10.187, giro: 0.794 },
];
function giro(a: number, b: number, u: number) {
  return a + atan2(sin(b - a), cos(b - a)) * u;
}

/** Puede levantar el vuelo por iniciativa propia o cuando alguien llega a
 * la baranda. Al abrir el primer plano conserva el lugar exacto del ave. */
export function alegria(audio?: Taller['audio']) {
  const ave = herrerillo();
  const { raiz, postura, sombraPie } = ave;
  let actual = 0,
    vuelo = 0,
    espera = 0;
  let salidaY = 0,
    salidaGiro = 0;
  let observado = false,
    sigue = false,
    canto = 0;
  let silencio: (() => void) | undefined;
  function callar() {
    silencio?.();
    silencio = undefined;
  }
  function posar(quieto: boolean) {
    const p = posaderos[actual];
    const t = quieto ? 0 : espera;
    const salto = quieto ? 0 : 0.083 * sin(PI * smoothstep(t % 4.54, 2.351, 2.584));
    const mirar = 0.252 * sin(2.07 * t) + 0.164 * sin(t * 4.479);
    const voz = quieto || !observado || sigue ? 0 : garganta(canto - 0.736, llamada);
    const picar = quieto || voz ? 0 : Math.max(0, 1 - 7.37 * abs((t % 3.786) - 1.715), 1 - 8.86 * abs((t % 3.786) - 2.017));
    raiz.position.set(p.x, p.y + salto, p.z);
    raiz.rotation.set(0, p.giro + 0.086 * sin(t * 2.311), 0);
    sombraPie.visible = true;
    sombraPie.scale.set(0.06, actual ? 0.108 : 0.068, 1);
    sombraPie.position.y = 0.002 - salto;
    postura(t, 0, picar, voz, mirar, 0);
  }
  function cruzar() {
    const a = posaderos[actual],
      b = posaderos[1 - actual];
    const u = vuelo;
    const f = smoothstep(u, 0, 1),
      alto = sin(PI * u);
    const dx = b.x - a.x,
      dz = b.z - a.z;
    // Una curva hacia el centro del cauce deja sitio para las dos alas al despegar.
    const x = lerp(a.x, b.x, f) + 0.416 * sin(PI * f),
      z = lerp(a.z, b.z, f) - 0.483 * sin(PI * f);
    const y = lerp(a.y, b.y, f) + 1.104 * alto + salidaY * (1 - smoothstep(u, 0, 0.28));
    const rumbo = atan2(dx + 0.416 * PI * cos(PI * f), dz - 0.483 * PI * cos(PI * f));
    const orientacion = giro(giro(salidaGiro, rumbo, smoothstep(u, 0, 0.21)), b.giro, smoothstep(u, 0.745, 1));
    const apertura = smoothstep(u, 0.021, 0.142) * (1 - smoothstep(u, 0.843, 0.981));
    const frenar = apertura * smoothstep(u, 0.667, 0.876);
    sombraPie.visible = false;
    raiz.position.set(x, y, z);
    raiz.rotation.set(-0.177 * sin(2 * PI * u), orientacion, (actual ? 0.34 : -0.34) * alto);
    postura(0.986 * u, apertura, 0, 0, 0, frenar);
  }
  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle?: Rincon['detalle'], reverso = false) {
    const cerca = detalle?.tema === 'herrerillo';
    const avanzar = cerca && reverso && !sigue;
    if (observado !== cerca || avanzar) {
      callar();
      canto = 0;
      observado = cerca;
    }
    sigue = cerca && reverso;
    if (!cerca && Math.hypot(pos.x - 14, pos.z - 12) > 33 && !vuelo) return;

    if (reducir) {
      actual = sigue ? 1 : 0;
      vuelo = espera = 0;
    } else {
      espera += dt;
      const p = posaderos[actual];
      const cercaDelAve = Math.hypot(pos.x - p.x, pos.z - p.z) < 1.405;
      const salir = !cerca && espera > 1.22 && (cercaDelAve || espera > (actual ? 6.26 : 9.18));
      if (!vuelo && (avanzar || salir)) {
        // Si el jugador avanza el texto justo durante el salto, conservar la altura de partida.
        salidaY = raiz.position.y - p.y;
        salidaGiro = raiz.rotation.y;
      }
      if (vuelo || avanzar || salir) {
        vuelo = Math.min(1, vuelo + dt / (cerca ? 1.681 : 0.976));
        if (vuelo === 1) {
          vuelo = espera = 0;
          actual = 1 - actual;
        }
      }
    }
    if (cerca && !sigue && !vuelo) {
      if (canto < 0.72 && canto + dt >= 0.72) silencio = trino(audio?.(), llamada);
      canto += dt;
    }
    if (vuelo) cruzar();
    else posar(reducir);
    if (cerca) {
      const { x, y, z } = raiz.position;
      Object.assign(detalle, { x, y, z });
    }
  }
  posar(true);
  return { ave, actualizar, callar };
}
