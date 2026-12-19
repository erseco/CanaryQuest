import { SOMBRAS as t } from '../../data/dialogos';
import './dibujo.css';

/** Dibujo de campo de Nira. La misma plancha se ilumina por partes sin
 * animación automática para poder comparar la longitud de los apéndices. */
export function dibujoDeNira(marco: HTMLElement) {
  marco.className = 'apunte-nira';
  const papel = document.createElement('canvas'),
    pie = document.createElement('figcaption');
  papel.width = 960;
  papel.height = 556;
  papel.role = 'img';
  papel.setAttribute('aria-label', t.dibujo);
  const titulo = document.createElement('strong');
  titulo.textContent = t.pie;
  const nota = document.createElement('span');
  nota.setAttribute('aria-live', 'polite');
  const mandos = t.partes.map(([texto], i) => {
    const b = document.createElement('button');
    b.textContent = texto;
    b.type = 'button';
    b.onclick = () => elegir(i);
    return b;
  });
  pie.append(titulo, ...mandos, nota);
  marco.append(papel, pie);
  function elegir(i: number) {
    mandos.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    nota.textContent = t.partes[i][1];
    dibujar(papel.getContext('2d')!, i);
  }
  elegir(0);
}

function dibujar(c: CanvasRenderingContext2D, seccion: number) {
  const { PI, sin, cos } = Math;
  const tinta = '#133246',
    hueso = '#faeed3',
    sombra = '#daab85',
    oro = '#ffc152';
  const gradiente = c.createLinearGradient(0, 0, 782, 556);
  gradiente.addColorStop(0, '#024551');
  gradiente.addColorStop(0.514, '#297a7d');
  gradiente.addColorStop(1, '#112944');
  c.fillStyle = gradiente;
  c.fillRect(0, 0, 960, 556);
  c.lineJoin = c.lineCap = 'round';
  function ovalo(x: number, y: number, a: number, b: number, color: string, giro = 0, perfil = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, giro, 0, PI * 2);
    c.fill();
    if (perfil) {
      c.lineWidth = perfil;
      c.strokeStyle = tinta;
      c.stroke();
    }
  }
  function trazo(color: string, ancho: number, ps: number[]) {
    c.beginPath();
    c.moveTo(ps[0], ps[1]);
    for (let i = 2; i < ps.length; i += 2) c.lineTo(ps[i], ps[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = ancho;
    c.stroke();
  }
  let sem = 826;
  const azar = () => (sem = (Math.imul(1664525, sem) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 1239; i++) {
    const x = azar() * 960,
      y = azar() * 556;
    ovalo(x, y, azar() * 5 + 1, 1 + azar(), i % 3 ? '#3cc1ad33' : '#eafddc44', -PI * 0.18);
  }
  c.strokeStyle = '#e7d19c';
  c.lineWidth = 3;
  c.strokeRect(17, 17, 926, 522);
  for (const [x, y, a] of [
    [92, 85, -0.725],
    [152, 79, 1.175],
    [90, 155, 0.768],
    [847, 411, 0.375],
    [845, 467, -0.616],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    ovalo(0, 0, 18, 42, '#db873e', 0, 2);
    for (let j = -5; j <= 5; j++) trazo('#ffe595', 2.4, [-15 * cos(j * 0.228), j * 6, 15 * cos(j * 0.228), j * 6]);
    trazo('#fff4c2', 3, [0, -32, 0, 32]);
    c.restore();
  }
  c.fillStyle = hueso;
  c.font = 'italic 29px Georgia, serif';
  c.textAlign = 'left';
  c.fillText(t.especie, 47, 512, 344);
  c.save();
  c.translate(502, 302);
  c.scale(0.907, 0.907);
  c.rotate(-0.179);
  const tono = (n: number) => (seccion === n ? oro : hueso);
  for (const l of [-1, 1]) {
    c.save();
    c.scale(l, 1);
    function miembro(a: number[], b: number[], d: number, t: number) {
      const ps = [...a, ...b];
      trazo(tinta, d + 4, ps);
      trazo(tono(t), d, ps);
      trazo(
        '#fffcea',
        d * 0.26,
        ps.map(v => v - 2),
      );
      ovalo(b[0], b[1], d * 0.563, d * 0.58, sombra, 0, 2);
    }
    for (let i = 0; i < 3; i++) {
      const y = -18 + i * 42,
        x = 113 + 19 * i;
      const a = [52, y],
        b = [x, y - 41 + 43 * i],
        d = [x + 87 - i * 12, y - 43 + i * 59];
      miembro(a, b, 13, 2);
      miembro(b, d, 10, 2);
      miembro(d, [d[0] + 38, d[1] - 44 + 22 * i], 6, 2);
    }
    miembro([41, 56], [79, 136], 7, 2);
    miembro([79, 136], [36, 149], 5, 2);
    miembro([45, -38], [103, -96], 23, 1);
    miembro([103, -96], [113, -149], 17, 1);
    ovalo(125, -178, 21, 49, tono(1), 0.316, 4);
    miembro([135, -205], [137, -241], 13, 1);
    miembro([137, -241], [125, -266], 7, 1);
    miembro([115, -203], [106, -247], 11, 1);
    const antena = () => {
      c.beginPath();
      c.moveTo(42, -67);
      c.bezierCurveTo(120, -155, 167, -299, 369, -179);
    };
    antena();
    c.strokeStyle = tinta;
    c.lineWidth = 8;
    c.stroke();
    antena();
    c.strokeStyle = tono(0);
    c.lineWidth = seccion === 0 ? 5.8 : 3.3;
    c.stroke();
    miembro([30, -64], [76, -127], 6, 0);
    c.restore();
  }
  for (let i = 5; i >= 0; i--) ovalo(0, 60 + i * 15, 49 - i * 4, 24 - i * 1.65, i % 2 ? hueso : '#f6dcb1', 0, 3);
  ovalo(0, 0, 64, 100, hueso, 0, 5);
  ovalo(-13, -3, 39, 86, '#fff8dd', -0.06);
  trazo('#ca825f', 2, [0, -96, 0, 67]);
  for (const l of [-1, 1]) {
    ovalo(25 * l, -83, 9, 13, '#fffce7', 0, 2);
    for (let i = 0; i < 7; i++) ovalo(l * (51 - 9 * sin(i * 0.88)), i * 18 - 47, 3, 3, sombra);
    trazo('#da966c', 2, [44 * l, -19, 23 * l, 14, 12 * l, 55]);
  }
  trazo(tinta, 12, [0, -94, 0, -132]);
  trazo(hueso, 8, [0, -91, 0, -132]);
  c.restore();
}
