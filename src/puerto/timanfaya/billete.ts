import { ALISIOS as t, HILARIO } from '../../data/dialogos';
import './billete.css';

/** Cuatro ilustraciones distintas en un mismo billete perforado. */
export function billete(marco: HTMLElement) {
  marco.className = 'billete-hilario';
  const papel = document.createElement('canvas'),
    pie = document.createElement('figcaption');
  papel.width = 960;
  papel.height = 426;
  papel.role = 'img';
  const titulo = document.createElement('strong');
  titulo.textContent = t.billete;
  const nota = document.createElement('span');
  nota.setAttribute('aria-live', 'polite');
  const mandos = t.zonas.map((nombre, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = String(i + 1);
    b.title = nombre;
    b.setAttribute('aria-label', `${i + 1} · ${nombre}`);
    b.onclick = () => elegir(i);
    return b;
  });
  pie.append(titulo, ...mandos, nota);
  marco.append(papel, pie);
  function elegir(i: number) {
    mandos.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    papel.setAttribute('aria-label', `${t.paisaje} · ${t.zonas[i]}`);
    nota.textContent = `${t.zonas[i]}. ${i === 3 ? t.mirarCaldera : t.mirar[i]}`;
    dibujar(papel.getContext('2d')!, i);
  }
  elegir(0);
}
function dibujar(c: CanvasRenderingContext2D, i: number) {
  const { PI, cos, sin } = Math;
  const crema = '#fff1cf',
    tinta = '#30253d',
    oxido = '#a2362c',
    oro = '#ffb742',
    mar = '#17636c';
  let semilla = 4011 + 27 * i;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  function rect(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function ovalo(color: string, x: number, y: number, w: number, h: number, a = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, 2 * PI);
    c.fill();
  }
  function forma(color: string, ...p: number[]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let k = 2; k < p.length; k += 2) c.lineTo(p[k], p[k + 1]);
    c.closePath();
    c.fill();
  }
  rect('#f1d59d', 0, 0, 960, 426);
  rect(oxido, 10, 10, 940, 406);
  rect(crema, 16, 16, 928, 394);
  rect('#eab370', 808, 16, 136, 394);
  for (let y = 21; y < 400; y += 17) rect(oxido, 803, y, 3, 11);
  for (let y = 6; y < 426; y += 18) for (const x of [0, 960]) ovalo('#64312b', x, y, 6, 6);
  c.save();
  c.beginPath();
  c.roundRect(35, 35, 750, 299, 29);
  c.clip();
  const cielo = c.createLinearGradient(0, 35, 0, 214);
  cielo.addColorStop(0, '#37899b');
  cielo.addColorStop(0.57, '#9cccb3');
  cielo.addColorStop(1, '#ffeeae');
  c.fillStyle = cielo;
  c.fillRect(31, 35, 758, 306);
  ovalo('#fff2b1', 615, 103, 48, 48);
  for (let n = 0; n < 28; n++) {
    const x = 35 + azar() * 750,
      y = 73 + azar() * 96;
    ovalo('#fff3bc8c', x, y, 11 + azar() * 42, 0.71 + azar() * 2.2, -0.057);
  }
  for (let n = 0; n < 4; n++) {
    c.beginPath();
    c.moveTo(20, 356);
    for (let x = 20; x <= 800; x += 4) {
      const f = n * 2.613 + i * 1.697;
      const a = sin(x * 0.013 + f) + 0.41 * sin(x * 0.034 + f) + 0.155 * cos(x * 0.047 + n);
      c.lineTo(x, 158 + 23 * n + a * (24 - n * 0.83) + azar() * 3.4);
    }
    c.lineTo(800, 356);
    c.closePath();
    c.fillStyle = ['#e48b53', '#c55237', '#8d3130', '#4c2941'][n];
    c.fill();
  }
  if (i === 3) {
    for (let n = 0; n < 5; n++) {
      const x = 439 + n * 2;
      ovalo(
        ['#ec8151', '#a03025', '#7e2a2a', '#441f31', '#331b2d'][n],
        x,
        205 + n * 9,
        204 - 36 * n,
        48 - n * 7,
        -0.034,
      );
    }
    for (let n = 0; n < 61; n++) {
      const a = (n * PI) / 61;
      const x = 439 + cos(a) * 204,
        y = 208 - sin(a) * 48;
      forma('#ffcc697e', x, y, x + 4, y, x - 52 * cos(a), y + azar() * 27 + 20);
    }
  }
  if (i === 2) {
    forma(
      '#552938',
      265,
      297,
      344,
      211,
      372,
      179,
      379,
      135,
      407,
      112,
      413,
      76,
      437,
      70,
      441,
      91,
      458,
      101,
      452,
      138,
      488,
      194,
      480,
      206,
      560,
      286,
    );
    forma('#271c31', 599, 301, 530, 248, 492, 190, 477, 126, 452, 112, 439, 77, 423, 97, 411, 190, 422, 243, 386, 324);
    for (let j = 0; j < 207; j++) {
      const f = azar(),
        x = 426 + (azar() - 0.5) * (f * f * 161 + 35);
      ovalo(x > 418 ? '#33243c' : '#884434', x, 92 + f * 179, 3 + 6 * azar(), 4 + 6 * azar(), j);
    }
  }
  forma(
    ['#b45333', '#302035', '#432138', '#bd452c'][i],
    0,
    290,
    245,
    251,
    427,
    295,
    536,
    267,
    798,
    243,
    798,
    350,
    0,
    350,
  );
  for (let n = 0; n < 98; n++) {
    const x = 32 + azar() * 770,
      y = 299 + azar() * 36,
      u = 6 + azar() * 22;
    const negro = i === 1 || i === 2;
    forma(negro ? '#241b2f' : '#9a2c2b', x - u, y, x + 0.255 * u, y - 0.717 * u, x + u, y + 0.064 * u, x, y + 0.31 * u);
    forma(negro ? '#604459' : '#e68143', x - u, y, x - 0.443 * u, y - 0.537 * u, x + 0.255 * u, y - 0.717 * u);
    if (i === 1 && n % 3 === 0)
      for (let k = 0; k < 8; k++)
        ovalo(k % 2 ? '#e4d7b6' : '#b9c5b3', x + azar() * u * 0.59, y - u * 0.67, 2 + azar() * 3, 1 + azar() * 6, k);
  }
  if (i === 0) {
    c.lineWidth = 7;
    c.lineCap = 'round';
    for (let n = 0; n < 13; n++) {
      c.strokeStyle = n % 2 ? '#ed9a50' : '#7c302d';
      c.beginPath();
      c.moveTo(326 + n * 15, 340);
      c.bezierCurveTo(374 + n * 15, 237, 490 + n * 15, 267, 411 + n * 14, 328);
      c.stroke();
    }
  }
  // Guagua amarilla en el extremo de la carretera y silueta del ave.
  forma(tinta, 5, 256, 302, 228, 351, 231, 3, 309);
  forma('#f3d9a8', 7, 271, 291, 233, 312, 232, 7, 277);
  c.save();
  c.translate(152, 238);
  c.rotate(-0.083);
  rect(oro, -69, -49, 138, 50);
  rect('#ffefce', -72, -53, 142, 7);
  rect(oxido, -69, -11, 138, 5);
  for (let n = 0; n < 7; n++) rect(mar, -61 + 18 * n, -40, 15, 21);
  for (const x of [-43, 41]) {
    ovalo(tinta, x, 1, 11, 11);
    ovalo('#ffd99a', x, 1, 5, 5);
  }
  c.restore();
  c.save();
  c.translate(174, 100);
  c.rotate(0.156);
  forma(
    '#1e1a31',
    -90,
    -10,
    -51,
    -7,
    -84,
    -21,
    -43,
    -15,
    -67,
    -28,
    -14,
    -13,
    -2,
    0,
    4,
    -7,
    14,
    -4,
    19,
    0,
    11,
    0,
    37,
    -14,
    98,
    -16,
    75,
    -11,
    110,
    -6,
    77,
    -4,
    108,
    5,
    44,
    0,
    13,
    9,
    21,
    24,
    7,
    29,
    -6,
    26,
    0,
    10,
    -48,
    -2,
  );
  c.restore();
  for (let n = 0; n < 2207; n++)
    rect(n % 3 ? '#fbda991f' : '#281b3426', azar() * 790, azar() * 330, 1 + azar() * 2.8, 1 + azar() * 1.5);
  c.restore();
  c.fillStyle = tinta;
  c.font = 'bold 39px Georgia, serif';
  c.textAlign = 'left';
  c.fillText(t.zonas[i], 42, 386, 728);
  c.save();
  c.translate(861, 385);
  c.rotate(-PI / 2);
  c.fillStyle = oxido;
  c.font = 'bold 25px Georgia, serif';
  c.fillText(HILARIO.guagua, 0, 0, 342);
  c.font = 'bold 19px sans-serif';
  c.fillText(t.isla, 0, 42, 158);
  c.restore();
  for (let j = 0; j < 4; j++) {
    ovalo(tinta, 904, 54 + 43 * j, 14, 14);
    ovalo(i === j ? '#542638' : crema, 904, 54 + 43 * j, 10, 10);
  }
}
