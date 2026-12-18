import { CARTA } from '../data/dialogos';
import { ISLAS, type IslaId, type Punto } from '../data/islas';
import { letraCarta, nombreCarta, posicionCarta, proporcionCarta } from './destinos';

const oro = '#ffdb87', tinta = '#10383d';

/** Rosa de ocho puntas, con medio rombo en sombra. */
function rosa(c: CanvasRenderingContext2D, x: number, y: number, radio: number) {
  c.save();
  c.translate(x, y);
  c.fillStyle = oro;
  c.textAlign = 'center';
  c.font = 'bold ' + Math.max(10, radio * 0.49) + 'px Georgia, serif';
  c.fillText(CARTA.norte, 0, -radio * 1.21);
  c.lineWidth = 1;
  c.strokeStyle = '#edd8a588';
  for (const k of [0.61, 0.78]) {
    c.beginPath();
    c.arc(0, 0, radio * k, 0, 2 * Math.PI);
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    for (const lado of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(lado * radio * 0.17, -radio * 0.20);
      c.lineTo(0, -radio * (i % 2 ? 0.54 : 1));
      c.fillStyle = lado > 0 ? '#b3804f' : i === 0 ? '#fff5cb' : oro;
      c.fill();
    }
    c.rotate(Math.PI / 4);
  }
  c.restore();
}

export function alfiler(c: CanvasRenderingContext2D, p: Punto, escala: number) {
  c.save();
  c.translate(p.x, p.y);
  c.scale(escala, escala);
  c.beginPath();
  c.ellipse(0, 0, 7, 3.2, 0, 0, Math.PI * 2);
  c.fillStyle = '#142c37a8';
  c.fill();
  c.strokeStyle = tinta;
  c.lineWidth = 1.7;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-3, -4, -8, -8, -8, -13);
  c.arc(0, -13, 8, Math.PI, 2 * Math.PI);
  c.bezierCurveTo(8, -8, 3, -4, 0, 0);
  c.fillStyle = '#f1734d';
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(0, -13, 3.49, 0, 2 * Math.PI);
  c.fillStyle = '#fff6db';
  c.fill();
  c.restore();
}

/** Solo se redibuja al cambiar de isla, de lugar o de tamaño. El relieve
 * del IGN es el mismo que Phaser ya cargó para las líneas de ferry. */
export function dibujarCarta(lienzo: HTMLCanvasElement, imagen: CanvasImageSource,
  ancho: number, isla: IslaId, punto: Punto, densidad: number) {
  const alto = ancho * proporcionCarta;
  const escala = Math.min(Math.max(1, densidad), 2);
  lienzo.width = Math.round(ancho * escala);
  lienzo.height = Math.round(alto * escala);
  const c = lienzo.getContext('2d')!;
  c.scale(escala, escala);
  c.drawImage(imagen, 0, 0, ancho, alto);
  const letra = letraCarta(ancho);
  const origen = posicionCarta(ISLAS[isla].mapaMundo, ancho);
  const radio = Math.max(16, 0.056 * ancho);
  c.strokeStyle = '#ffedb9c9';
  c.lineWidth = 1.25;
  c.setLineDash([2.5, 4]);
  c.beginPath();
  c.arc(origen.x, origen.y, radio, 0, 2 * Math.PI);
  c.stroke();
  c.setLineDash([]);

  rosa(c, ancho * 0.497, alto * 0.219, Math.max(11, 0.038 * ancho));
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (ancho > 455) {
    c.font = 'italic ' + letra * 0.76 + 'px Georgia, serif';
    c.fillStyle = '#c9e8ddbd';
    c.fillText(CARTA.oceano, ancho * 0.246, alto * 0.077);
  }
  const p = posicionCarta(punto, ancho);
  // Un único alfiler, incluso si varios pueblos comparten el mismo píxel.
  alfiler(c, p, letra / 14);

  for (const i of Object.values(ISLAS)) {
    const { x, y } = nombreCarta(i.id, ancho);
    const elegida = i.id === isla;
    c.font = (elegida ? 'bold ' : '') + letra + 'px Georgia, serif';
    const anchoTexto = Math.min(ancho * 0.214, c.measureText(i.nombre).width);
    if (elegida) {
      c.fillStyle = oro;
      c.beginPath();
      c.roundRect(x - anchoTexto / 2 - 5, y - letra * 0.77, anchoTexto + 10, letra * 1.54, letra * 0.37);
      c.fill();
    } else {
      c.strokeStyle = '#10383dd9';
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.strokeText(i.nombre, x, y + 0.6, anchoTexto);
    }
    c.fillStyle = elegida ? tinta : '#fff1d2';
    c.fillText(i.nombre, x, y + 0.6, anchoTexto);
  }
}
