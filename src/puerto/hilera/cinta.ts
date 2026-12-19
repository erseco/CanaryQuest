import { cinta, pisada, ZANCADA } from './paso';

export const EJE = 0.75 * ZANCADA;
export const RADIO = ZANCADA / (2 * Math.PI);
export const TABLAS = 48;
export const ANCHO = 4 * ZANCADA / TABLAS;

/** Doce listones por vuelta de manivela. Tres vueltas recorren los dos
 * tramos rectos y una más las dos medias circunferencias. */
export function tablilla(d: number, i: number) {
  const tramo = EJE * 2;
  const vuelta = tramo + Math.PI * RADIO;
  const s = ((d + i * ANCHO) % (2 * vuelta) + 2 * vuelta) % (2 * vuelta);
  const vueltaAbajo = s >= vuelta;
  const a = vueltaAbajo ? s - vuelta : s;
  const curva = Math.max(0, (a - tramo) / RADIO);
  const signo = vueltaAbajo ? -1 : 1;
  return {
    x: signo * (a < tramo ? EJE - a : -EJE - RADIO * Math.sin(curva)),
    y: RADIO * (signo * Math.cos(curva) - 1),
    giro: curva + (vueltaAbajo ? Math.PI : 0),
  };
}

/** En cada costado se levanta primero el pie y luego la mano.
 * Se consulta la misma pisada que fija las articulaciones de la talla. */
export function alAire(d: number, fase: number) {
  for (const lado of [1, -1]) {
    const anterior = pisada(d, fase, lado, true, cinta);
    const posterior = pisada(d, fase, lado, false, cinta);
    if (!anterior.enSuelo || !posterior.enSuelo) {
      return {
        derecha: lado > 0,
        ambas: !anterior.enSuelo && !posterior.enSuelo,
        delantera: !anterior.enSuelo,
      };
    }
  }
  return undefined;
}
