import { AGUADA as t } from '../../data/dialogos';
import './alcogida.css';

const { PI, cos, sin, min, max } = Math;

/** El dibujo del lomo se convierte en una sección del depósito al verter el agua. */
export function alcogida(figura: HTMLElement) {
  figura.className = 'jarrillo';
  const imagen = document.createElement('canvas'),
    pie = document.createElement('figcaption');
  const b = document.createElement('button'),
    nota = document.createElement('span');
  b.type = 'button';
  nota.setAttribute('aria-live', 'polite');
  imagen.setAttribute('aria-hidden', 'true');
  pie.append(nota, b);
  figura.append(imagen, pie);
  imagen.width = 640;
  imagen.height = 427;
  const ctx = imagen.getContext('2d');
  if (!ctx) {
    figura.remove();
    return;
  }
  const c = ctx,
    azul = '#173e54',
    oro = '#ffc85a',
    barro = '#d46032',
    marfil = '#fff0c8';
  function ovalo(color: string, x: number, y: number, a: number, d = a, r = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, d, r, 0, PI * 2);
    c.fill();
  }
  function caja(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function trazo(color: string, k: number, ...p: number[]) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.strokeStyle = color;
    c.lineWidth = k;
    c.stroke();
  }
  function cauce(color: string, k: number) {
    c.beginPath();
    c.moveTo(185, 244);
    c.bezierCurveTo(189, 338, 376, 282, 376, 342);
    c.strokeStyle = color;
    c.lineWidth = k;
    c.stroke();
  }
  function pintar(u: number) {
    c.lineCap = c.lineJoin = 'round';
    const cielo = c.createLinearGradient(0, 0, 0, 291);
    cielo.addColorStop(0, '#1b748c');
    cielo.addColorStop(1, '#ffd3a0');
    c.fillStyle = cielo;
    c.fillRect(0, 0, 640, 427);
    ovalo('#fbd476', 128, 103, 63);
    ovalo('#fff2c9', 128, 103, 52);
    for (const [x, y, tam] of [
      [112, 66, 21],
      [172, 71, 12],
      [272, 83, 17],
      [298, 59, 9],
    ]) {
      for (const l of [-1, 1]) {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + 0.34 * tam * l, y - tam * 0.763, x + 1.14 * tam * l, y - tam * 0.453);
        c.strokeStyle = azul;
        c.lineWidth = 5;
        c.stroke();
      }
    }
    for (const [i, color] of ['#ad6961', '#8c5657', '#743e47'].entries()) {
      const a = 142 + i * 23;
      c.beginPath();
      c.moveTo(0, a);
      for (let j = 0; j <= 32; j++)
        c.lineTo(20 * j, a + 23 * sin(j * 0.44 + 1.27 * i) + 11 * sin(i + 0.94 * j) - max(0, 11 - j) * 4);
      c.lineTo(640, 307);
      c.lineTo(0, 307);
      c.fillStyle = color;
      c.fill();
    }
    caja('#1b98af', 0, 205, 640, 77);
    for (let i = 0; i < 38; i++)
      caja(i % 2 ? '#b8e4de' : '#82d2d7', (i * 47) % 651, 211 + ((i * 29) % 50), 11 + 14 * sin(i), 3);
    ovalo('#ffda90', 314, 419, 603, 175);
    ovalo('#eca24f', 311, 438, 465, 154);
    caja('#ae603a', 0, 322, 640, 112);
    caja('#603947', 0, 353, 640, 112);
    for (let i = 0; i < 59; i++)
      ovalo(i % 2 ? '#814548' : '#a85e42', (i * 91) % 643, 362 + ((i * 7) % 74), 10 + 6 * cos(i), 7 + 3 * sin(i), i);
    caja('#422639', 283, 319, 204, 82);
    caja('#16485b', 299, 327, 171, 64);
    caja('#53caca', 299, 385 - 52 * u, 171, 6 + 52 * u);
    caja('#fff5cc', 299, 380 - 52 * u, 171, 5);
    for (let i = 0; i < 12; i++) {
      const k = i * 2.39;
      ovalo(i % 2 ? '#3f885e' : '#8eb73b', 80 + 34 * cos(k), 287 + 17 * sin(k), 21, 36, k);
      if (i % 3 === 0) ovalo('#ffe489', 91 + 36 * cos(k), 277 + 13 * sin(k), 8);
    }
    for (let i = 0; i < 12; i++) ovalo('#c17a3e', 7 + ((i * 11) % 69) + u * 5, 236 + ((i * 7) % 31), 6, 3, -0.17);
    caja('#e8ac56', 351, 261, 64, 76);
    caja('#63323a', 355, 268, 54, 62);
    for (const x of [334, 405]) {
      caja('#ffecb3', x, 262, 24, 71);
      caja('#b06035', x, 288, 24, 4);
    }
    caja(azul, 326, 252, 111, 19);
    caja('#fff1bd', 330, 251, 103, 7);
    cauce('#9c533a', 33);
    cauce('#fff0bc', 21);
    cauce('#d79756', 11);
    const a = -1.943 * u;
    const x = 482 - 151 * u,
      y = 157 + 5 * sin(u * PI);
    const bx = x - 34 * cos(a) + 94 * sin(a),
      by = y - 34 * sin(a) - 94 * cos(a);
    if (u > 0.671) {
      const f = min(1, (u - 0.671) / 0.235);
      c.beginPath();
      c.moveTo(bx, by);
      c.bezierCurveTo(bx - 31, by + 7, 173, 228, 185, 244);
      c.lineWidth = 16 * f;
      c.strokeStyle = '#4cd4e5';
      c.stroke();
      c.lineWidth = 5 * f;
      c.strokeStyle = '#edffff';
      c.stroke();
      cauce('#3ebdd2', 15 * f);
      cauce('#dbffff', 5 * f);
      for (let i = 0; i < 11; i++)
        ovalo('#ebfff8', 186 + 24 * cos(7 * u + i * 7), 229 + 18 * sin(9 * u + i * 11), 4 * f, 6 * f);
    }
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.strokeStyle = azul;
    c.lineWidth = 38;
    for (const [color, k] of [
      [azul, 36],
      [barro, 23],
      ['#ffb369', 5],
    ] as const) {
      c.beginPath();
      c.ellipse(74, -29, 46, 57, 0.26, 0, PI * 2);
      c.strokeStyle = color;
      c.lineWidth = k;
      c.stroke();
    }
    for (const n of [6, 0]) {
      const color = n ? azul : barro;
      ovalo(color, 0, 22, 93 + n, 87 + n);
      caja(color, -41 - n, -99 - n, 82 + 2 * n, 76 + 2 * n);
      caja(color, -55 - n, 85, 110 + 2 * n, 25 + n);
      ovalo(color, 0, -94, 56 + n, 17 + n);
    }
    ovalo('#932f28', 56, 26, 29, 53, 0.13);
    ovalo('#f8974b', -33, 11, 45, 65, 0.461);
    ovalo('#ffdf9a', -54, -16, 11, 21, 0.58);
    ovalo('#ffbd64', 0, -96, 56, 13);
    ovalo(azul, 0, -96, 39, 9);
    ovalo('#49d4df', 0, -93, 33, 5);
    caja(oro, -43, -78, 86, 8);
    caja('#1b6478', -91, 7, 182, 45);
    caja(marfil, -93, 1, 186, 7);
    caja(marfil, -89, 52, 178, 7);
    caja('#aa3926', -54, 96, 108, 10);
    for (let i = -2; i <= 2; i++) {
      const x = i * 36;
      trazo(i % 2 ? oro : marfil, 8, x - 13, 32, x, 17, x + 13, 32, x, 44, x - 13, 32);
      ovalo(i % 2 ? marfil : oro, x, 31, 4);
    }
    c.restore();
  }
  let vuelta = false,
    animacion = 0,
    progreso = 0;
  function cambiar() {
    vuelta = !vuelta;
    b.textContent = vuelta ? t.llenar : t.regar;
    nota.textContent = vuelta ? t.reverso : t.cara;
    cancelAnimationFrame(animacion);
    const desde = progreso,
      hasta = vuelta ? 1 : 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pintar((progreso = hasta));
      return;
    }
    const inicio = performance.now();
    const mover = (ahora: number) => {
      if (!figura.isConnected || !figura.closest('dialog[open]')) return;
      const u = max(0, min(1, (ahora - inicio) / 671));
      progreso = desde + (hasta - desde) * u * u * (3 - 2 * u);
      pintar(progreso);
      if (u < 1) animacion = requestAnimationFrame(mover);
    };
    animacion = requestAnimationFrame(mover);
  }
  imagen.onclick = b.onclick = cambiar;
  b.textContent = t.regar;
  nota.textContent = t.cara;
  pintar(0);
}
