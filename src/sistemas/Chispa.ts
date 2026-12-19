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
