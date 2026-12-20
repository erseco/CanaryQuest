import { BREGA as t } from '../../data/dialogos';
import './banderin.css';

/** Las dos caras de un banderín de tela. El perfil del picón, las
 * gradas y la torre usan los mismos colores que la plaza de Joapira. */
export function deJoapira(figura: HTMLElement) {
  figura.className = 'banderin-joapira';
  const tela = document.createElement('canvas'),
    pie = document.createElement('figcaption');
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = t.darVuelta;
  const nota = document.createElement('span');
  nota.setAttribute('aria-live', 'polite');
  tela.setAttribute('aria-hidden', 'true');
  pie.append(nota, b);
  figura.append(tela, pie);
  tela.width = 640;
  tela.height = 560;
  const ctx = tela.getContext('2d');
  if (!ctx) {
    figura.remove();
    return;
  }
  const c = ctx;
  const costa = '#163b52',
    oro = '#ffc65f',
    leche = '#fff3c8',
    rojo = '#b22e45',
    azul = '#12759b';
  const caja = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const circulo = (color: string, x: number, y: number, r: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  function borde(color: string, ancho: number, ...p: number[]) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let k = 2; k < p.length; k += 2) c.lineTo(p[k], p[k + 1]);
    if (ancho) {
      c.lineWidth = ancho;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
  }
  function paisaje() {
    caja('#66d4db', 90, 65, 461, 432);
    circulo('#ffc342', 247, 206, 93);
    circulo(leche, 247, 206, 74);
    for (const [x, y] of [
      [152, 168],
      [245, 119],
      [430, 186],
      [469, 147],
    ])
      borde(costa, 7, x - 18, y, x, y + 11, x + 17, y - 5);
    caja(azul, 80, 252, 472, 169);
    for (let i = 0; i < 5; i++) caja('#5db4c6', 110, 260 + i * 13, 381, 4);
    borde('#8d3330', 0, 69, 358, 181, 306, 287, 247, 389, 247, 474, 301, 578, 329, 507, 513, 131, 482);
    borde('#cd5634', 0, 61, 332, 209, 279, 285, 240, 385, 240, 339, 298, 128, 400);
    for (let i = 0; i < 12; i++) {
      caja(oro, 212 + i * 9, 309 - i * 5, 33, 4);
    }
    for (const [i, w] of [101, 77, 52].entries()) {
      const y = 188 - 44 * i;
      caja('#563e38', 337 - w / 2 - 5, y - 6, w + 10, 57);
      caja(leche, 337 - w / 2, y, w, 45);
      for (const s of [-1, 1]) caja('#723a2f', 334 + s * (w / 2 - 4), y, 6, 45);
      caja(costa, 326, y + 18, 22, 27);
      circulo(costa, 337, y + 18, 11);
      if (i === 2) {
        circulo(oro, 337, y + 24, 8);
        caja('#bc6131', 325, y + 29, 24, 5);
      } else caja(oro, 333, y + 22, 8, 7);
    }
    borde(rojo, 0, 296, 98, 337, 69, 378, 98);
    for (let i = 0; i < 4; i++) {
      const y = 379 + i * 31;
      borde(i % 2 ? leche : oro, 9, 147, y - 41, 221, y - 11, 318, y, 420, y - 11, 491, y - 41);
    }
  }
  function saludo() {
    caja('#fef1cb', 104, 60, 441, 459);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(320, 0);
      c.scale(s, 1);
      const hilo = s === -1 ? '#73d3e1' : '#ed7e40';
      const camisa = s === -1 ? azul : rojo;
      const piel = s === -1 ? '#b46943' : '#e9955d';
      borde(camisa, 0, 0, 48, 230, 48, 230, 403, 0, 519);
      for (let i = 0; i < 6; i++) borde(hilo, 5, 20, 360 + i * 26, 235, 303 + i * 26);
      borde(
        leche,
        0,
        25,
        158,
        73,
        125,
        91,
        125,
        120,
        143,
        147,
        125,
        169,
        125,
        212,
        159,
        187,
        211,
        167,
        196,
        167,
        272,
        66,
        272,
        66,
        197,
        47,
        215,
      );
      borde(hilo, 8, 88, 130, 120, 161, 150, 130);
      borde(camisa, 8, 86, 217, 116, 188, 145, 217);
      caja(hilo, 66, 248, 101, 12);
      borde(costa, 51, 100, 292, 40, 326, 7, 320);
      borde(piel, 38, 100, 292, 40, 326, 7, 320);
      borde(hilo, 44, 124, 277, 100, 292);
      c.restore();
    }
    borde(costa, 4, 311, 327, 326, 340, 344, 330, 327, 315);
    borde('#b46943', 20, 299, 321, 312, 312, 334, 320);
    for (const x of [270, 320, 370]) {
      circulo(costa, x, 404, 17);
      circulo(oro, x, 404, 12);
      circulo(leche, x - 2, 401, 4);
    }
  }
  let vuelta = false;
  function pintar() {
    c.clearRect(0, 0, tela.width, tela.height);
    c.save();
    c.lineJoin = c.lineCap = 'round';
    const contorno = [103, 56, 537, 56, 527, 334, 320, 505, 113, 334, 103, 56];
    borde(costa, 35, ...contorno);
    borde(oro, 25, ...contorno);
    c.save();
    c.clip();
    if (vuelta) saludo();
    else paisaje();
    for (let k = 0; k < 110; k++) {
      borde('#38254016', 2, 96, 55 + k * 5, 540, 55 + k * 5);
      borde('#fffac721', 2, 94 + k * 5, 60, 94 + k * 5, 516);
    }
    c.restore();
    borde(costa, 8, ...contorno);
    c.setLineDash([6, 8]);
    borde(leche, 4, 118, 71, 522, 71, 512, 326, 320, 486, 128, 326, 118, 71);
    c.setLineDash([]);
    for (const x of [96, 320, 544]) {
      const y = x === 320 ? 521 : 355;
      circulo('#773935', x, y, 13);
      circulo(oro, x, y, 10);
      for (const a of [-1, 0, 1]) borde(oro, 7, x, y + 9, x + a * 11, y + 27);
    }
    borde(costa, 26, 65, 42, 575, 42);
    borde('#a45f3d', 17, 65, 42, 575, 42);
    borde(oro, 4, 69, 38, 571, 38);
    for (const x of [63, 577]) {
      circulo(costa, x, 42, 21);
      circulo(oro, x, 42, 16);
      circulo(leche, x - 4, 38, 6);
    }
    for (const x of [155, 220, 421, 486]) {
      caja(costa, x - 10, 23, 20, 51);
      caja(oro, x - 6, 26, 12, 44);
    }
    c.restore();
    nota.textContent = vuelta ? t.reverso : t.anverso;
    b.setAttribute('aria-pressed', String(vuelta));
  }
  b.onclick = () => {
    vuelta = !vuelta;
    pintar();
  };
  pintar();
}
