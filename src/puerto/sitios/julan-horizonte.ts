import * as T from 'three';
import { pintarOceano } from '../horizonte';

/** El sur se abre entre dos lomos. La costura de la pintura queda al
 * norte, en el pinar, con perfiles periódicos para que no se note el giro. */
export function horizonteJulan() {
  const { sin, cos, PI } = Math;
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 2048);
  lienzo.height = 544;
  const c = lienzo.getContext('2d')!;
  pintarOceano(c);
  function mota(x: number, y: number, u: number, v: number, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, u, v, rot, 0, PI * 2);
    c.fill();
  }
  for (const [a, b, l] of [
    [286, 136, 18],
    [649, 276, 24],
    [945, 374, 9],
    [1065, 244, 17],
    [1338, 173, 29],
    [1761, 256, 33],
  ]) {
    for (let i = 0; i < 27; i++) {
      const k = i - 13;
      c.fillStyle = ['#fff5df77', '#ffeece91', '#fff8e26b'][i % 3];
      mota(
        a + l * k * 0.363,
        b - l * (0.43 * cos(0.34 * k) + 0.43 * sin(2.69 * i)),
        l * (0.97 + 0.331 * sin(i)),
        l * (0.28 + 0.18 * cos(i * 0.154)),
        0.055,
      );
    }
    c.fillStyle = '#ffdfbc86';
    mota(a, b + 0.23 * l, 4.657 * l, 0.154 * l);
  }
  for (let i = 0; i < 579; i++) {
    const y = 421 + ((i * 107) % 119);
    const x = 735 + ((i * 139) % 643);
    if (Math.abs(x - 1003) < 21 + (y - 420) * 0.613) {
      c.fillStyle = i % 2 ? '#ffdda0c2' : '#ffe6b385';
      mota(x, y, 1.9 + (i % 9), 0.86);
    } else {
      c.fillStyle = i % 2 ? '#fae2cf3f' : '#88d0ce5c';
      mota(x, y, 1.17 + (i % 8), 0.52);
    }
  }
  const angulo = (x: number) => (2 * PI * x) / w;
  const ruido = (a: number) => 3.7 * sin(a * 22) + 2.73 * cos(a * 42) + 1.426 * sin(a * 89);
  const desnivel = (a: number) => 0.5 - 0.5 * cos(a);
  for (let capa = 0; capa < 4; capa++) {
    const perfil = (x: number) => {
      const a = angulo(x),
        s = desnivel(a);
      const base = 165 + 79 * capa + (538 - 12 * capa) * s ** (1.71 + capa * 0.554);
      return base + 48 * cos(a * 2 - 1.6) + 26 * sin(a * 5 + capa * 0.9) + ruido(a + 0.44 * capa);
    };
    c.fillStyle = ['#898ea0', '#6b7b76', '#576f58', '#925f4d'][capa];
    c.beginPath();
    c.moveTo(0, 546);
    for (let x = 0; x <= w; x += 2) c.lineTo(x, perfil(x));
    c.lineTo(w, 546);
    c.closePath();
    c.fill();
    for (let x = 0; x < w; x += 16) {
      const y = perfil(x);
      if (y >= 544) continue;
      const d = sin(angulo(x));
      c.fillStyle = capa < 3 ? '#3b434e38' : '#563d493e';
      c.beginPath();
      c.moveTo(x, y + 3);
      c.lineTo(x + 15, perfil(x + 15) + 3);
      c.lineTo(x + 86 * d, y + 74);
      c.lineTo(x + 9 * d, y + 38);
      c.closePath();
      c.fill();
    }
    if (capa === 1 || capa === 2) {
      for (let i = 0; i < 1504; i++) {
        const x = (i * 863) % w,
          y = perfil(x) + ((i * 27) % 128),
          r = 3 + 2.55 * sin(i);
        if (y > 548) continue;
        c.fillStyle = capa === 1 ? '#51685b' : ['#476648', '#48624c', '#748151', '#677b4e'][i % 4];
        mota(x, y, r * 0.896, 1.43 * r, 0.076);
      }
    }
  }
  // Las puntas terminan en la costa. Que al mirar por debajo de la
  // pintura siga habiendo azul, sin arrastrar las últimas cimas al mar.
  const mar = c.createLinearGradient(0, 445, 0, 543);
  mar.addColorStop(0, '#527da2');
  mar.addColorStop(1, '#386794');
  c.beginPath();
  c.moveTo(0, 545);
  for (let x = 0; x <= w; x += 3) {
    const y =
      542 - 94 * T.MathUtils.smoothstep(desnivel(angulo(x)), 0.42, 0.825) + 3.6 * sin(0.105 * x) + 2.4 * sin(0.034 * x);
    c.lineTo(x, Math.min(541, y));
  }
  c.lineTo(w, 545);
  c.closePath();
  c.fillStyle = mar;
  c.fill();
  for (let i = 0; i < 273; i++) {
    const x = 718 + ((i * 281) % 684),
      y = 452 + ((i * 23) % 91);
    if (Math.abs(x - 1003) < 76) {
      c.fillStyle = i % 2 ? '#f5e39372' : '#ffc9974f';
      mota(x, y, 1.9 + (i % 9), 0.92);
    } else {
      c.fillStyle = '#92c6cc60';
      mota(x, y, 1.38 + (i % 8), 0.52);
    }
  }
  const map = new T.CanvasTexture(lienzo);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  return map;
}
