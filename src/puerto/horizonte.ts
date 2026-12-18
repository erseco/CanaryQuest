import * as T from 'three';

/** El arco marino y los extremos de la panorámica de tierra comparten cielo y nivel de agua. */
export function pintarOceano(c: CanvasRenderingContext2D) {
  const oceano = c.createLinearGradient(0, 0, 0, c.canvas.height);
  for (const [y, color] of [
    [0, '#4f9fd8'], [0.45, '#8fb6e0'], [0.68, '#e8b9a6'], [0.765, '#f3cfa4'],
    [0.77, '#5a79a8'], [1, '#2f5b90'],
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
  lados.addColorStop(0.14, 'rgba(0,0,0,1)');
  lados.addColorStop(0.86, 'rgba(0,0,0,1)');
  lados.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lados;
  ctx.fillRect(0, 0, 256, 256);
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}
