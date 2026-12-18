import { ANGULO_MARCA } from '../../sistemas/Reloj';

const { sin, cos, PI } = Math;
const tinta = '#203b48', relieve = '#b4773d', fino = '#d7a752';

/** Esmalte pintado con la villa en el paisaje del centro. Las tres luces
 * del día cambian al acertar cada hora. */
export function pintarEsfera(c: CanvasRenderingContext2D, etapa: number) {
  function circulo(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fill();
  }
  function filete(r: number, color: string, ancho: number) {
    c.strokeStyle = color;
    c.lineWidth = ancho;
    c.beginPath();
    c.arc(0, 0, r, 0, PI * 2);
    c.stroke();
  }
  function plano(color: string, ...p: number[][]) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of p) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }

  c.save();
  c.translate(384,384);
  c.fillStyle = '#fff5db';
  c.fillRect(-384,-384,768,768);
  filete(368, fino, 3);
  filete(255, relieve, 3);
  filete(248, fino, 1.8);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (let k = 0; k < 60; k++) {
    const a = k * ANGULO_MARCA / 5;
    c.save();
    c.rotate(a);
    c.fillStyle = tinta;
    if (k % 5) c.fillRect(-1.6, -357, 3.2, 13);
    else {
      const d = k % 15 ? 6 : 8;
      plano('#903427', [-d,-348], [0,-363], [d,-348], [0,-334]);
    }
    c.restore();
    if (k % 5) continue;
    c.font = 'bold 68px Georgia, serif';
    c.fillStyle = tinta;
    c.fillText(String(k / 5 || 12), 295 * sin(a), -295 * cos(a) + 4);
  }
  const tonos = [
    ['#b3d8de','#fbe4b8','#ffac49','#99909b','#42736e'],
    ['#79c4d2','#e1e9d1','#fff791','#658e98','#3c756c'],
    ['#747ab5','#ffc299','#ffbd5c','#80628c','#3e496a'],
  ][etapa];
  c.save();
  c.beginPath();
  c.arc(0, 0, 236, 0, PI * 2);
  c.clip();
  const cielo = c.createLinearGradient(0,-242,0,105);
  cielo.addColorStop(0, tonos[0]);
  cielo.addColorStop(1, tonos[1]);
  c.fillStyle = cielo;
  c.fillRect(-240,-240,480,480);
  const sx = [-122, 59, 144][etapa], sy = [-112, -168, -55][etapa];
  circulo(sx, sy, 57, '#fff6cc66');
  circulo(sx, sy, 45, tonos[2]);
  for (let k = 0; k < 3; k++) {
    const x = 89 - k * 48, y = -93 - 24 * sin(k * 2.04);
    plano('#364459', [x - 23,y - 6], [x - 8,y - 7], [x,y - 1], [x + 6,y - 10],
      [x + 21,y - 16], [x + 10,y - 7], [x + 2,y + 6], [x - 9,y - 2]);
  }
  plano(tonos[3], [-250,65], [-174,9], [-131,18], [-56,-21], [35,49],
    [103,38], [172,-6], [240,15], [240,240], [-240,240]);
  plano(tonos[4], [-250,77], [-131,55], [-91,66], [56,42], [166,74], [240,69], [240,240], [-240,240]);
  for (let i = 0; i < 10; i++) {
    const x = -222 + i * 44, y = 81 + 24 * sin(i * 1.08);
    c.fillStyle = i % 2 ? '#f5cb92' : '#fdf2d4';
    c.fillRect(x,y,39,42);
    plano('#b95e3b', [x-3,y], [x+8,y-9], [x+31,y-9], [x+42,y]);
    c.fillStyle = '#40646c';
    for (let j = 0; j < 3; j++) c.fillRect(x+6+10*j,y+8,6,9);
  }
  const cal = '#fff8df', sillar = '#514457';
  // El balcón cambia la sección cuadrada por la octogonal.
  for (const x of [-55, -16, 23]) {
    c.fillStyle = cal;
    c.fillRect(x, 115, 39, 58);
    plano('#cb6038', [x-2,115], [x+17,98], [x+40,115]);
  }
  c.fillStyle = sillar;
  c.fillRect(-28, 93, 56, 76);
  c.fillStyle = cal;
  c.fillRect(-22, 93, 44, 75);
  c.fillStyle = sillar;
  circulo(0, 141, 13, sillar);
  c.fillRect(-13,141,26,32);
  c.fillRect(-35,87,70,9);
  c.fillStyle = cal;
  c.fillRect(-23,56,46,31);
  circulo(0,72,13,sillar);
  circulo(0,72,10,cal);
  plano('#4194a8', [-28,56], [-19,35], [0,27], [19,35], [28,56]);
  plano(cal, [-9,56], [0,27], [9,56]);
  circulo(0,23,5,fino);
  plano(tonos[4], [-236,91], [-75,136], [-56,175], [60,175], [81,131], [225,95], [220,258], [-228,261]);
  plano('#dfbd83', [-14,171], [12,171], [39,197], [21,238], [-28,238], [18,202]);
  c.restore();
  filete(236, fino, 5);
  c.restore();
}
