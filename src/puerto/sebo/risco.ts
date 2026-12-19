import * as T from 'three';

/** Panorama continuo sobre El Río. La costura cae en el Atlántico,
 * al oeste de la Montaña Amarilla. X sigue al ángulo de la maqueta. */
export function panoramaChinijo() {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 3072),
    h = (lienzo.height = 544);
  const c = lienzo.getContext('2d')!,
    { sin, cos, PI } = Math;
  const u = (angulo: number) => (w * (angulo + 1.768)) / (2 * PI);
  const fondo = c.createLinearGradient(0, 0, 0, h);
  for (const [y, color] of [
    [0, '#4993bc'],
    [198, '#6fb9d8'],
    [338, '#f8cea4'],
    [377, '#ffe7bc'],
    [379, '#779fb6'],
    [391, '#54869e'],
    [472, '#386794'],
  ] as const)
    fondo.addColorStop(y / h, color);
  c.fillStyle = fondo;
  c.fillRect(0, 0, w, h);
  function forma(color: string, ps: number[][]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(ps[0][0], ps[0][1]);
    for (let i = 1; i < ps.length; i++) c.lineTo(ps[i][0], ps[i][1]);
    c.closePath();
    c.fill();
  }
  function moteado(x: number, y: number, rx: number, ry: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    c.fill();
  }
  for (const [x, y, r] of [
    [227, 148, 1.3],
    [618, 237, 0.82],
    [931, 123, 1.32],
    [1161, 177, 0.79],
    [1438, 127, 1.01],
    [1754, 267, 1.28],
    [2065, 162, 1.65],
    [2856, 225, 1.35],
  ]) {
    for (let i = -11; i < 12; i++)
      moteado(
        x + i * r * 8.112,
        y + r * (6 * sin(i * 0.713) + 8 * cos(i * 2.15) - 5 * cos(i * 0.18)),
        r * (21 + 6 * sin(3.711 * i)),
        r * (7 + 3 * cos(i * 0.857)),
        i % 2 ? '#fff5d5a5' : '#fffbe8b6',
      );
  }
  const linea = 380;
  function perfil(contorno: number[][], color: string, n: number) {
    const vertices: number[][] = [];
    for (let i = 1; i < contorno.length; i++) {
      const [a, y] = contorno[i - 1],
        [b, v] = contorno[i];
      for (let x = u(a); x < u(b); x += 4) {
        const t = (x - u(a)) / (u(b) - u(a));
        vertices.push([x, linea - y + (y - v) * t + n * (sin(x * 0.261) + 0.619 * cos(x * 0.11))]);
      }
    }
    const curva = [...vertices];
    forma(color, [...curva, [curva.at(-1)![0], 393], [curva[0][0], 393]]);
    return curva;
  }
  // Los conos de Las Agujas se recortan detrás de las azoteas.
  perfil(
    [
      [2.26, 0],
      [2.67, 26],
      [2.965, 41],
      [3.126, 84],
      [3.312, 122],
      [3.441, 115],
      [3.57, 87],
      [3.886, 57],
      [4.17, 0],
    ],
    '#b08064',
    1.17,
  );
  perfil(
    [
      [2.218, 0],
      [2.67, 42],
      [2.98, 57],
      [3.128, 45],
      [3.333, 76],
      [3.526, 111],
      [3.58, 109],
      [3.79, 79],
      [4.091, 64],
      [4.369, 0],
    ],
    '#c68150',
    0.78,
  );
  for (let i = 0; i < 32; i++) {
    const x = u(3.553) + i * 4.64 - 72;
    const a = 273 + Math.abs(x - u(3.553)) * 0.23 + 8 * sin(i);
    const p = x + (x - u(3.56)) * 2.24;
    forma(['#efad6188', '#b75d3785', '#8c513650'][i % 3], [
      [x, a],
      [p + 9, 377],
      [p - 21, 379],
    ]);
  }
  perfil(
    [
      [-1.59, 0],
      [-1.417, 29],
      [-1.364, 51],
      [-1.31, 66],
      [-1.21, 64],
      [-1.086, 32],
      [-0.823, 0],
    ],
    '#da984b',
    0.693,
  );
  perfil(
    [
      [-1.594, 0],
      [-1.303, 53],
      [-1.185, 29],
      [-0.8, 0],
    ],
    '#eec06a',
    0.587,
  );
  // La sucesión de coladas se corta al llegar a los valles colgados.
  const risco = perfil(
    [
      [-0.83, 0],
      [-0.662, 32],
      [-0.512, 46],
      [-0.435, 41],
      [-0.327, 69],
      [-0.186, 62],
      [-0.076, 81],
      [0.108, 99],
      [0.294, 111],
      [0.41, 126],
      [0.514, 119],
      [0.598, 128],
      [0.681, 124],
      [0.846, 113],
      [0.975, 123],
      [1.098, 117],
      [1.257, 87],
      [1.438, 55],
      [1.54, 17],
      [1.652, 0],
    ],
    '#997069',
    1.17,
  );
  c.save();
  c.clip();
  for (let i = 0; i < 15; i++) {
    const y = 243 + i * 8.445;
    const p: number[][] = [];
    for (let x = 360; x < 1720; x += 16) p.push([x, y + 0.016 * (x - 1144) + 7 * sin(0.009 * x + i * 0.29) + 2 * cos(x * 0.054)]);
    forma(['#825764', '#bb8167', '#d79462', '#875b54', '#744e49'][i % 5] + 'bb', [
      ...p,
      ...p
        .slice()
        .reverse()
        .map(([x, y]) => [x, y + ((i % 3) + 1) * 1.994]),
    ]);
  }
  // Las vaguadas se bifurcan en la pared y se ensanchan en la base.
  // El mismo perfil conserva los cortes de las coladas entre dos lomos.
  let semilla = 712;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  for (let i = 3; i < risco.length - 2; i += 3 + Math.floor(azar() * 11)) {
    const [x, y] = risco[i],
      a = 4 + azar() * 31,
      b = 9 + azar() * 46,
      deriva = (azar() - 0.35) * 75;
    const filo: number[][] = [];
    for (let j = 0; j <= 13; j++) {
      const t = j / 13;
      filo.push([x + deriva * t * t + (azar() - 0.48) * (5 + 9 * t) + a * sin(4 * t) * 0.4, y - 3 + (389 - y) * t]);
    }
    const umbria = filo.map(([px, py], j) => [px - b * (0.18 + (j / 13) ** 2) + 4 * sin(0.96 * j), py + 2.17 * cos(j)]);
    const dorso = filo.map(([px, py], j) => [px + (0.19 + 0.067 * j) * a, py + 1.6 * azar()]);
    forma(['#3f304465', '#50314550', '#49426374'][i % 3], [...filo, ...umbria.reverse()]);
    forma(['#eaa46e66', '#e8a46440', '#fbb67873'][i % 3], [...filo, ...dorso.reverse()]);
  }
  for (const [x, y, ancho, lado] of [
    [637, 336, 68, -19],
    [713, 321, 78, 19],
    [772, 344, 52, 1],
    [831, 317, 71, -26],
    [864, 299, 65, 21],
    [963, 334, 138, -9],
    [1048, 317, 76, 41],
    [1166, 306, 81, 12],
    [1223, 328, 66, -28],
    [1328, 315, 119, 4],
    [1412, 336, 68, 31],
    [1516, 338, 95, -38],
  ]) {
    const abanico: number[][] = [];
    for (let i = -16; i <= 16; i++) {
      const q = i / 16,
        t = Math.abs(q) ** 0.683;
      abanico.push([x + ancho * q + lado * t, y + (388 - y) * t + azar() * 6.8 + 3.446 * sin(i * 0.497)]);
    }
    forma(azar() > 0.5 ? '#b57b5c' : '#b48164', [...abanico, [x + ancho + lado, 396], [x - ancho + lado, 396]]);
    c.save();
    c.clip();
    for (let r = 0; r < 17; r++) {
      const p = x + lado + ancho * (azar() - 0.5) * 2;
      forma(r % 2 ? '#743f4f3d' : '#ffc48343', [
        [x + azar() * 32 - 16, y + azar() * 25],
        [p + azar() * 9, 383],
        [p - 11, 382],
      ]);
    }
    c.restore();
  }
  for (let i = 0; i < 2075; i++) {
    const x = 426 + azar() * 1252,
      y = 249 + azar() * 132;
    moteado(x, y, 0.59 + azar() * 3.92, 0.293 + azar() * 0.863, i % 3 ? '#3e364437' : '#ffe6b047');
  }
  // Las últimas estribaciones se vuelven azuladas en la distancia.
  const bruma = c.createLinearGradient(402, 0, 1610, 0);
  bruma.addColorStop(0, '#9394ac9d');
  bruma.addColorStop(0.426, '#a4a6b22b');
  bruma.addColorStop(0.614, '#f3a26924');
  bruma.addColorStop(1, '#b3a5b88a');
  c.fillStyle = bruma;
  c.fillRect(345, 230, 1411, 151);
  c.restore();
  const playa = u(0.718);
  forma('#ffe2a1', [
    [playa - 221, 381],
    [playa - 157, 377],
    [playa - 70, 373],
    [playa - 43, 375],
    [playa + 79, 378],
    [playa + 114, 381],
  ]);
  // Espuma discontinua al pie de las laderas.
  for (let i = 0; i < 127; i++) moteado(482 + ((i * 397) % 1147), 381 + sin(i * 0.218), 1.6 + (i % 9), 0.722, '#fff5cead');
  const mar = c.createLinearGradient(0, 382, 0, 396);
  mar.addColorStop(0, '#729cb6');
  mar.addColorStop(1, '#55839e');
  c.fillStyle = mar;
  c.fillRect(0, 382, w, 14);
  const pintura = new T.CanvasTexture(lienzo);
  pintura.wrapS = T.RepeatWrapping;
  pintura.colorSpace = T.SRGBColorSpace;
  return pintura;
}
