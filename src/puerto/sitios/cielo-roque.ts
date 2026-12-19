import * as T from 'three';

/** Al girar el trazado para mirar al oeste, un cuarto de vuelta en la
 * textura es el norte. El Teide cae al ESE. Las cimas lejanas se han
 * realzado para poder identificarlas en pantallas pequeñas. */
export function cieloRoque() {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 3072),
    h = (lienzo.height = 832);
  const c = lienzo.getContext('2d')!,
    { PI, sin, cos } = Math;
  const a = w / (2 * PI);
  const fondo = c.createLinearGradient(0, 0, 0, h);
  for (const [p, color] of [
    [0, '#4279bf'],
    [0.067, '#4279bf'],
    [0.233, '#72b7e5'],
    [0.365, '#b3d4eb'],
    [0.433, '#fbd9bb'],
    [0.49, '#ffd9a1'],
    [0.578, '#dedce7'],
    [0.83, '#abc3d5'],
    [1, '#93a9c5'],
  ] as const)
    fondo.addColorStop(p, color);
  c.fillStyle = fondo;
  c.fillRect(0, 0, w, h);
  const oeste = c.createRadialGradient(1611, 404, 21, 1611, 404, 563);
  oeste.addColorStop(0, '#fff6b8eb');
  oeste.addColorStop(0.38, '#ffb06b4d');
  oeste.addColorStop(1, '#ffc98600');
  c.fillStyle = oeste;
  c.fillRect(1010, 90, 1201, 644);
  const ov = (x: number, y: number, r: number, b: number) => {
    c.beginPath();
    c.ellipse(x, y, r, b, 0, 0, PI * 2);
    c.fill();
  };
  // Velos altos de luz sobre poniente.
  for (let i = 0; i < 27; i++) {
    const x = 238 + i * 96,
      y = 228 + 99 * sin(i * 3.86) + 49 * sin(i * 2.85);
    c.fillStyle = i % 3 ? '#ffe9d12f' : '#e6f4ff4e';
    for (let k = 0; k < 8; k++)
      ov(x + 9 * k, y + 4.4 * cos(k * 0.73), 15 + 36 * (1 + sin(k * 3.04 + i)), 0.5 + 1.231 * (1 + sin(i + 5 * k)));
  }
  function perfil(desde: number, puntos: number[][], color: string, luz: string) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(desde + puntos[0][0], h);
    for (const [x, y] of puntos) c.lineTo(desde + x, y);
    c.lineTo(desde + puntos[puntos.length - 1][0], h);
    c.closePath();
    c.fill();
    c.fillStyle = luz;
    for (let i = 0; i < puntos.length - 1; i++) {
      const [x, y] = puntos[i],
        [xx, yy] = puntos[i + 1];
      if (yy > y) continue;
      c.beginPath();
      c.moveTo(desde + x, y);
      c.lineTo(desde + xx, yy);
      c.lineTo(desde + xx - 11, yy + 22);
      c.lineTo(desde + x - 28, y + 38 + 8 * cos(i * 2));
      c.fill();
    }
  }
  // Tenerife y Pico Viejo, isla redondeada de La Gomera y lomo de El Hierro.
  perfil(
    2868,
    [
      [-207, 431],
      [-137, 412],
      [-90, 403],
      [-54, 379],
      [-31, 368],
      [-12, 344],
      [0, 334],
      [16, 353],
      [29, 366],
      [42, 364],
      [61, 382],
      [95, 396],
      [101, 401],
      [144, 413],
      [177, 438],
    ],
    '#868ca9',
    '#e2c4bb',
  );
  perfil(
    2585,
    [
      [-137, 436],
      [-89, 406],
      [-68, 403],
      [-52, 395],
      [-37, 396],
      [-33, 392],
      [-7, 389],
      [16, 392],
      [35, 388],
      [63, 395],
      [81, 407],
      [121, 422],
      [135, 438],
    ],
    '#9c99af',
    '#c9b0b0',
  );
  perfil(
    2321,
    [
      [-99, 439],
      [-75, 423],
      [-64, 414],
      [-34, 408],
      [-15, 406],
      [3, 401],
      [27, 406],
      [41, 417],
      [65, 421],
      [86, 440],
    ],
    '#969ab3',
    '#d6b3ae',
  );
  // Estratos de nubes en la distancia. Repetir exactamente en la costura.
  for (let k = 0; k < 3; k++) {
    const y = 433 + 26 * k;
    for (let j = 0; j < 147; j++) {
      const x = (j * w) / 147;
      const l = y + 5 * sin((x / a) * 11) + 6 * cos((x / a) * 5) + 6 * sin(j * 3.16 - 5 * k);
      for (const u of [x - w, x, x + w]) {
        c.fillStyle = ['#fff2d6', '#f8e6d3', '#ffefdf'][k];
        ov(u, l, 44, 13 + 7 * cos(j * 2.37));
        c.fillStyle = ['#f1d9cb', '#e3d2d3', '#d8d2db'][k];
        ov(u, l + 12, 58, 14 + 4 * sin(j));
      }
    }
  }
  // Una segunda pared de la Caldera entre el poniente y la salida al valle.
  for (let i = 0; i < 3; i++) {
    const p: number[][] = [];
    for (let j = 0; j <= 96; j++) {
      const x = 1610 + j * 14.8;
      const ala = sin((PI * j) / 96);
      const y =
        578 +
        52 * i -
        132 * ala +
        ala * (22 * sin(j * 0.381 + i) + 19 * sin(j * 0.856 + i) + 7 * cos(j * 5.389) + 8 * sin(j * 1.615) - 21 * cos(j * 0.177));
      p.push([x, y]);
    }
    perfil(0, p, ['#8787a2', '#676c89', '#596478'][i], ['#bc9894', '#8d8193', '#79758b'][i]);
  }
  const g = c.createLinearGradient(0, 496, 0, h);
  g.addColorStop(0, '#b4d5e600');
  g.addColorStop(1, '#b4d5e6');
  c.fillStyle = g;
  c.fillRect(0, 496, w, h - 496);
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}
