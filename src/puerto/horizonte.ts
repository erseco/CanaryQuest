import * as T from 'three';

export const RADIO_MAR = 49.6, ALTO_MAR = 44;
export const SEMIARCO_MAR = 1.45, SOLAPE_COSTA = 0.35;
// El degradado debe acabar antes de que termine el lienzo de tierra.
// Se reserva algo de margen por el distinto radio de los dos cilindros.
export const FUNDIDO = 0.77 * SOLAPE_COSTA / (2 * (SEMIARCO_MAR + SOLAPE_COSTA));
export const LINEA = 0.771;
const CALADO = 0.88;
// Mismos colores en el degradado del lienzo y en la unión con el plano de agua.
const lejos = '#759fbc', cerca = '#386794';

/** Mantener la unión en el agua incluso cuando el relieve de tierra
 * se baja 20 unidades para despejar las vistas del pueblo. */
export function perfilMarino(alturaTierra: number, escala: number, nivel: number) {
  const centro = Math.max(alturaTierra, 12.5 * escala);
  const fila = 0.5 + (centro - nivel) / (ALTO_MAR * escala);
  const k = T.MathUtils.clamp((fila - LINEA) / (CALADO - LINEA), 0, 1);
  // Canvas interpola el degradado en sRGB. Pasar a luz lineal solo al final.
  const azul = new T.Color(lejos).convertLinearToSRGB()
    .lerp(new T.Color(cerca).convertLinearToSRGB(), k).convertSRGBToLinear();
  return { centro, azul, radio: RADIO_MAR * escala };
}

/** El arco marino y los extremos de la panorámica de tierra comparten cielo y nivel de agua. */
export function pintarOceano(c: CanvasRenderingContext2D) {
  const oceano = c.createLinearGradient(0, 0, 0, c.canvas.height);
  for (const [y, color] of [
    [0, '#4f9fd8'], [0.45, '#8fb6e0'], [0.68, '#e8b9a6'], [0.765, '#f3cfa4'],
    [LINEA, lejos], [CALADO, cerca], [1, cerca],
  ] as const) oceano.addColorStop(y, color);
  c.fillStyle = oceano;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
}

export function horizonteOceano(): T.CanvasTexture {
  const lienzo = document.createElement('canvas');
  lienzo.width = 256;
  lienzo.height = 256;
  const ctx = lienzo.getContext('2d')!;
  pintarOceano(ctx);
  // Extremos transparentes.
  ctx.globalCompositeOperation = 'destination-in';
  const lados = ctx.createLinearGradient(0, 0, 256, 0);
  lados.addColorStop(0, 'rgba(0,0,0,0)');
  lados.addColorStop(FUNDIDO, 'rgba(0,0,0,1)');
  lados.addColorStop(1 - FUNDIDO, 'rgba(0,0,0,1)');
  lados.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lados;
  ctx.fillRect(0, 0, 256, 256);
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}
