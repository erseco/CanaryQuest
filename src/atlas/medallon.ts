import type { Punto } from '../data/islas';
import { alfiler } from './relieve';

const oro = '#f9cd7b', tinta = '#11333f';

/** La ilustración y el punto comparten las coordenadas del mapa Tiled.
 * Se prolonga solo la franja de mar hasta el borde circular del marco. */
export function medallon(lienzo: HTMLCanvasElement, isla: HTMLImageElement, punto?: Punto) {
  lienzo.width = lienzo.height = 640;
  const c = lienzo.getContext('2d')!;
  c.translate(320,320);
  function disco(radio: number, tono: string) {
    c.beginPath();
    c.arc(0,0,radio,0,2*Math.PI);
    c.fillStyle = tono;
    c.fill();
  }
  disco(309, '#754631');
  disco(304, oro);
  disco(298, tinta);
  c.save();
  disco(267, '#246172');
  c.clip();
  // Dejar sitio al alfiler incluso en los puertos del extremo norte.
  const k = 0.238, margen = 11;
  c.translate(0,margen);
  c.scale(k,k);
  const a = isla.width / 2, h = isla.height / 2;
  for (const lado of [-1, 1]) {
    c.drawImage(isla,0,lado < 0 ? 0 : isla.height-1,isla.width,1,-a,lado < 0 ? -h-400 : h,isla.width,400);
    c.drawImage(isla,lado < 0 ? 0 : isla.width-1,0,1,isla.height,lado < 0 ? -a-400 : a,-h,400,isla.height);
  }
  c.drawImage(isla,-a,-h);
  c.restore();

  for (let i = 0; i < 60; i++) {
    c.save();
    c.rotate(i*Math.PI/30);
    c.fillStyle = i % 5 ? '#cfbb89' : '#fff3b6';
    if (i % 15) c.fillRect(-2,-291,4,i % 5 ? 10 : 18);
    else {
      c.beginPath();
      c.moveTo(-14,-287);
      c.lineTo(0,-251);
      c.lineTo(14,-287);
      c.lineTo(0,-282);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(14,-287);
      c.lineTo(0,-251);
      c.lineTo(0,-282);
      c.fillStyle = '#ca8549';
      c.fill();
    }
    c.restore();
  }
  if (!punto) return;
  const x = (punto.x-a)*k, y = (punto.y-h)*k+margen;
  c.strokeStyle = '#ffefae';
  c.lineWidth = 3.2;
  c.beginPath();
  c.ellipse(x,y,31,11,0,0,Math.PI*2);
  c.stroke();
  alfiler(c,{ x, y },3.04);
}
