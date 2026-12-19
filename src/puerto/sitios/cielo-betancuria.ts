import * as T from 'three';

/** Al fondo del valle se superponen los lomos del macizo. Los perfiles
 * se cierran tras una vuelta completa. La parte alta enlaza con el cenit. */
export function cieloBetancuria() {
  const cielo = document.createElement('canvas');
  const w = (cielo.width = 2048);
  const h = (cielo.height = 544);
  const c = cielo.getContext('2d')!;
  const { PI, sin, cos } = Math;
  const degradado = c.createLinearGradient(0, 0, 0, h);
  degradado.addColorStop(0, '#4f9fd8');
  degradado.addColorStop(0.06, '#4f9fd8');
  degradado.addColorStop(0.29, '#80bce0');
  degradado.addColorStop(0.47, '#dcd7cb');
  degradado.addColorStop(0.63, '#fed89f');
  degradado.addColorStop(1, '#df9f78');
  c.fillStyle = degradado;
  c.fillRect(0, 0, w, h);
  const elipse = (x: number, y: number, r: number, altura: number, angulo: number) => {
    c.beginPath();
    c.ellipse(x, y, r, altura, angulo, 0, 2 * PI);
    c.fill();
  };
  for (const [x, y, r] of [
    [121, 232, 13],
    [464, 147, 19],
    [630, 244, 27],
    [992, 197, 22],
    [1402, 112, 16],
    [1611, 211, 33],
    [1919, 247, 17],
  ]) {
    for (let i = -5; i <= 5; i++) {
      const l = r * (0.918 + 0.29 * cos(1.37 * i + x)),
        a = x + i * r * 0.613;
      const b = y + 0.132 * r * sin(i * 1.711) - 0.335 * r * cos(i * 0.657);
      c.fillStyle = i % 2 ? '#ffefd8c2' : '#f8f2e6a3';
      elipse(a, b, l, 0.533 * l, -0.076);
      c.fillStyle = '#ffcb994a';
      elipse(a, b + 0.37 * l, 1.34 * l, 0.166 * l, -0.03);
    }
    c.fillStyle = '#fff0cc85';
    elipse(x + 0.86 * r, y + r * 0.632, r * 4.283, r * 0.081, -0.031);
  }
  for (const [k, base, sol, sombra] of [
    [0, 315, '#b49585', '#96807d'],
    [1, 349, '#bd8a61', '#955c47'],
    [2, 381, '#bd7745', '#8c5139'],
  ] as const) {
    const perfil = (x: number) => {
      const a = (2 * PI * x) / w;
      return (
        base + 23 * sin(5 * a + 2.291 * k) + 12 * cos(13 * a + 0.727 * k) - 7.83 * sin(23 * a + 1.6 * k) + 2.006 * cos(57 * a + k)
      );
    };
    c.fillStyle = sol;
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) c.lineTo(x, perfil(x));
    c.lineTo(w, h);
    c.closePath();
    c.fill();
    c.fillStyle = sombra;
    for (let x = 0; x < w; x += 8) {
      if (perfil(x + 8) <= perfil(x)) continue;
      c.beginPath();
      c.moveTo(x, perfil(x));
      c.lineTo(x + 8, perfil(x + 8));
      c.lineTo(x + 33, perfil(x + 8) + 44 + 12 * sin(x));
      c.lineTo(x + 8, perfil(x) + 21);
      c.closePath();
      c.fill();
    }
  }
  const mapa = new T.CanvasTexture(cielo);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}
