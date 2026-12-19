/** Dos muestras de igual volumen, cortadas para la mesa de Cira.
 * El basalto compacto de esta pareja pesa más que la tosca porosa. */
export const MUESTRAS = 'ficha-de-cira';
export type Ensayo = 'sujeta' | 'izquierda' | 'derecha';
export const BARRA = 0.766;
export const BRAZO = 0.282;
export const FIN_PESADA = 1.21;
export const CAMBIO = 1.38;
const rampa = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export function pesar(actual: Ensayo): Ensayo {
  return actual === 'izquierda' ? 'derecha' : 'izquierda';
}

/** El primer toque suelta la traba. En los siguientes se intercambian
 * las muestras por delante y por detrás del mástil, sin cruzarse.
 * El brazo tiene una oscilación amortiguada tras cada apoyo. */
export function estadoBalanza(ensayo: Ensayo, segundos: number, cambio: boolean) {
  const sentido = ensayo === 'izquierda' ? 1 : ensayo === 'derecha' ? -1 : 0;
  const traslado = cambio ? CAMBIO : 0;
  const t = Math.max(0, segundos - traslado);
  const viajando = segundos < traslado;
  const pesada = t >= FIN_PESADA ? 1 : 1 - Math.exp(-5.46 * t) * (Math.cos(10.21 * t) + (5.46 / 10.21) * Math.sin(10.21 * t));
  const suelta = 1 - rampa(segundos / 0.296);
  const angulo = sentido * BRAZO * (viajando ? -suelta : pesada);
  const avance = rampa((segundos - 0.235) / 0.892);
  const arco = viajando ? Math.PI * (1 - avance) : 0;
  const subir = viajando ? rampa(segundos / 0.347) * rampa((traslado - segundos) / 0.347) : 0;
  const muestra = (lado: number) => ({
    x: lado * BARRA * Math.cos(angulo) * Math.cos(arco),
    y: lado * BARRA * Math.sin(angulo) * Math.cos(arco) + (0.471 - lado * 0.197 * Math.sin(arco)) * subir,
    z: lado * 0.613 * Math.sin(arco),
  });
  const a = sentido || 1;
  return { angulo, basalto: muestra(-a), tosca: muestra(a), lista: !sentido || t >= FIN_PESADA };
}
