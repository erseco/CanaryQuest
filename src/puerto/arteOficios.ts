import { HILOS, NUDOS, PERFIL, cosido, vecinos, type Oficio } from '../sistemas/OficiosMogan';

export const centros = NUDOS.map(([x, y]) => [62 + x * 86, 66 + y * 86]);

/** Tablero de 640 × 304 sobre la mesa de trabajo. Solo se pinta al cambiar una jugada. */
export function pintarOficio(c: CanvasRenderingContext2D, oficio: Oficio, pasos: number[], ancho: number) {
  function caja(x: number, y: number, w: number, h: number, color: string, radio = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, radio);
    c.fill();
  }
  function ovalo(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 2 * Math.PI);
    c.fill();
  }
  function forma(d: string, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  c.save();
  caja(0, 0, 640, 304, '#593c36');
  for (let i = 0; i < 6; i++) caja(0, i * 51, 640, 49, i % 2 ? '#99603f' : '#aa704b');
  if (oficio === 'red') {
    caja(0, 0, 640, 304, '#154852');
    for (const y of [10, 290]) caja(0, y, 640, 4, '#dfc38d');
    for (let x = 20; x < 640; x += 86) {
      caja(x - 15, 5, 30, 13, '#ff9759', 7);
      caja(x - 10, 286, 20, 13, '#82afab', 4);
    }
    for (const [a, b] of HILOS) {
      const unido = cosido(pasos, a, b);
      c.setLineDash(unido ? [] : [8, 8]);
      c.strokeStyle = unido ? '#ffca70' : '#a9dbca';
      c.lineWidth = unido ? 9 : 4;
      c.beginPath();
      c.moveTo(centros[a][0], centros[a][1]);
      c.lineTo(centros[b][0], centros[b][1]);
      c.stroke();
    }
    c.font = 'bold 32px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const libres = vecinos(pasos);
    centros.forEach(([x, y], i) => {
      const punta = i === pasos.at(-1);
      if (punta) caja(x - 34, y - 34, 68, 68, '#f17943', 12);
      if (libres.includes(i)) ovalo(x, y, 35, 35, '#99eac1');
      ovalo(x, y, 30, 30, '#123139');
      ovalo(x, y, 26, 26, punta ? '#ffdf91' : '#fff3d4');
      c.fillStyle = '#143a41';
      c.fillText(String(i + 1), x, y + 2);
    });
  } else if (oficio === 'lonja') {
    caja(91, 48, 458, 221, '#154852', 22);
    caja(110, 63, 420, 184, '#0f333e', 10);
    for (let j = 0; j < pasos.length; j++) {
      if (j === 1) {
        for (const x of [180, 320, 460]) {
          c.save();
          c.translate(x, 156);
          forma('M-54 -19 Q-4 -37 63 12 Q69 23 48 24 L-49 26 Q-72 12 -54 -19Z', '#89a9b5');
          forma('M-54 -23 Q2 -38 63 10 Q68 16 48 18 L-49 19 Q-67 3 -54 -23Z', '#f7af81');
          for (let k = 0; k < 4; k++) {
            forma('M-50 -19 Q-28 -7 -50 18 Q-16 -5 -50 -19Z', '#ffe8c7');
            c.translate(21, 0);
            c.scale(1, 0.9);
          }
          c.restore();
        }
      } else {
        for (let i = 0; i < 45; i++) {
          const x = 126 + (i % 15) * 27 + (i % 2) * 6;
          const y = 201 - j * 57 + 13 * Math.floor(i / 15) + 4 * Math.sin(i);
          c.save();
          c.translate(x, y);
          c.rotate(Math.cos(49 * i + j) * 0.6);
          forma('M-15 -8 L4 -13 L17 -7 L12 10 L-9 13 L-17 2Z', ['#84c1d9', '#b0e1e9', '#71b4ca'][i % 3]);
          forma('M-15 -8 L4 -13 L17 -7 L1 3Z', '#e3ffff');
          forma('M-15 -8 L1 3 L-9 13 L-17 2Z', '#bcecf0');
          c.restore();
        }
      }
    }
    for (const x of [155, 485]) caja(x - 30, 254, 60, 8, '#88c9c3', 4);
  } else {
    ovalo(320, 262, 205, 26, '#674336');
    if (pasos.length === PERFIL.length) {
      // La pieza se alisa al acabar. El pie y el borde aún dejan ver su espesor.
      const grad = c.createLinearGradient(130, 0, 520, 0);
      for (const [t, tono] of [[0, '#9d4a2d'], [0.26, '#f2a671'], [0.72, '#c6643c'], [1, '#723027']] as const)
        grad.addColorStop(t, tono);
      ovalo(320, 253, 103, 16, '#673126');
      forma('M151 51 C164 100 80 61 176 181 L230 251 Q320 274 410 251 L464 181 C560 61 476 100 489 51Z', grad);
      forma('M143 103 Q320 146 497 103 L495 114 Q320 158 145 114Z', '#813829');
      forma('M158 139 Q320 181 482 139 L479 145 Q320 187 161 145Z', '#ffbc80');
      ovalo(320, 52, 170, 28, '#ffb57d');
      ovalo(320, 52, 156, 20, '#703125');
      ovalo(320, 57, 134, 13, '#92442e');
      c.restore();
      return;
    }
    caja(220, 228, 200, 36, '#783928', 16);
    PERFIL.forEach((meta, i) => {
      const y = 191 - i * 39;
      if (i <= pasos.length) {
        const r = 28 * (pasos[i] ?? ancho);
        caja(320 - r, y, r * 2, 45, '#77372b', 22);
        caja(323 - r, y, r * 2 - 6, 37, i === pasos.length ? '#f0a264' : '#c9623e', 19);
        caja(342 - r, y + 6, r * 0.6, 6, '#ffc08b', 3);
      }
      if (i >= pasos.length) {
        c.setLineDash([9, 6]);
        c.strokeStyle = '#fff6c9';
        c.lineWidth = 3;
        c.strokeRect(320 - meta * 28, y, meta * 56, 38);
      }
    });
  }
  c.restore();
}
