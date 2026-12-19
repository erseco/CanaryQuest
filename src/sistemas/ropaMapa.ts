import type Phaser from 'phaser';
import { CAMISAS, type Atuendo } from './Viajero';

/** Un lienzo para las veinte poses. Se parte siempre del original para no acumular tintes. */
export function vestirMapa(texturas: Phaser.Textures.TextureManager, estilo: Atuendo) {
  const hoja = texturas.get('viajero') as Phaser.Textures.CanvasTexture;
  const g = hoja.context;
  const base = texturas.get('viajero-base').getSourceImage() as HTMLImageElement;
  g.clearRect(0, 0, base.width, base.height);
  g.drawImage(base, 0, 0);
  if (estilo.abrigo || estilo.camisa !== 'mar') {
    const c = estilo.abrigo ? 0x2c5077 : parseInt(CAMISAS[estilo.camisa].slice(1), 16);
    const imagen = g.getImageData(0, 0, base.width, base.height);
    const p = imagen.data;
    for (let i = 0; i < p.length; i += 4) {
      // Solo la camisa es turquesa. Conservar la luz de cada pliegue.
      if (p[i + 1] - p[i] < 42 || p[i + 2] <= p[i + 1]) continue;
      const luz = p[i + 2] / 128;
      p[i] = (c >> 16) * luz;
      p[i + 1] = ((c >> 8) & 255) * luz;
      p[i + 2] = (c & 255) * luz;
    }
    g.putImageData(imagen, 0, 0);
  }
  for (let fila = 0; fila < 4; fila++) {
    for (let i = 0; i < 5; i++) {
      const x = i * 32 + 16;
      const y = fila * 64 + 19 - (fila === 1 ? 0 : i % 2);
      if (estilo.abrigo) {
        g.fillStyle = '#bb2e40';
        g.fillRect(x - 7, y + 12, 14, 4);
        g.fillStyle = '#ffdb8d';
        g.fillRect(x - 7, y + 14, 14, 1);
      }
      if (estilo.gorro) {
        g.fillStyle = '#a22c43';
        g.fillRect(x - 6, y - 2, 12, 6);
        g.fillStyle = '#db483b';
        g.fillRect(x - 7, y + 1, 14, 4);
        g.fillStyle = '#ffdb8d';
        g.fillRect(x - 7, y + 3, 14, 1);
        g.fillRect(x - 2, y - 5, 4, 4);
      }
      if (estilo.sombrero) {
        g.fillStyle = '#885222';
        g.fillRect(x - 11, y + 2, 22, 3);
        g.fillStyle = '#ffdb87';
        g.fillRect(x - 7, y - 4, 14, 7);
        g.fillRect(x - 11, y + 2, 22, 2);
        g.fillStyle = '#187d79';
        g.fillRect(x - 7, y, 14, 2);
        g.fillStyle = '#ee513b';
        g.fillRect(x + (fila === 1 ? -7 : 4), y - 1, 3, 3);
      }
      if (estilo.gafas && fila !== 1) {
        g.fillStyle = '#202331';
        g.fillRect(x - (fila === 3 ? 0 : 6), y + 6, fila === 0 ? 12 : 7, 1);
        if (fila !== 3) g.fillRect(x - 5, y + 6, 4, 3);
        if (fila !== 2) g.fillRect(x + 1, y + 6, 4, 3);
      }
    }
  }
  hoja.refresh();
}
