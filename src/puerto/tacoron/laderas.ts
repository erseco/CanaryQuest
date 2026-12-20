import * as T from 'three';
import { pintarOceano } from '../horizonte';
import type { Obras } from '../sitios/pinar-taller';
const { sin, cos, min } = Math;
const { smoothstep: s, lerp } = T.MathUtils;

export function horizonteCalmas() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 1536;
  lienzo.height = 448;
  const c = lienzo.getContext('2d')!;
  pintarOceano(c);
  c.translate(1536, 0);
  c.scale(-1, 1);
  function perfil(p: number[], color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(p[0], 358);
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.lineTo(p[p.length - 2], 358);
    c.fill();
  }
  perfil(
    [
      44, 350, 193, 338, 324, 273, 431, 247, 527, 234, 752, 213, 864, 231, 926, 214, 1060, 197, 1249, 237, 1318, 252,
      1442, 322, 1480, 348,
    ],
    '#a79bb1',
  );
  perfil(
    [
      31, 349, 175, 339, 383, 308, 458, 284, 531, 296, 626, 246, 712, 230, 767, 252, 889, 266, 993, 222, 1073, 236,
      1174, 271, 1247, 266, 1367, 304, 1501, 350,
    ],
    '#887c8f',
  );
  for (const [x, y, w] of [
    [221, 235, 152],
    [302, 209, 95],
    [416, 204, 256],
    [839, 197, 185],
    [1187, 224, 193],
    [1326, 241, 129],
  ]) {
    c.fillStyle = '#ffedd5a1';
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + 0.13 * w, y - 7, x + 0.23 * w, y - 14, x + 0.336 * w, y - 6);
    c.bezierCurveTo(x + 0.43 * w, y - 29, x + 0.68 * w, y - 23, x + 0.723 * w, y - 12);
    c.quadraticCurveTo(x + 0.82 * w, y - 13, x + w, y + 2);
    c.fill();
  }
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  return mapa;
}

/** Al poniente la línea continua del Julan. Al otro lado, estratos de
 * almagre y basalto sobre un pie de derrubios que llega hasta el agua. */
export function laderas(o: Obras) {
  const { azar } = o.t,
    vertices: number[] = [],
    colores: number[] = [];
  const tonos = [
    0x503b42, 0x684039, 0x8e5344, 0xa35d40, 0xb2764f, 0x945043, 0x6a4243, 0xbb6a45, 0x8f4e3b, 0x794b44, 0x554044,
    0x74504a, 0x764c3d, 0x734843, 0x8a5c4f,
  ];
  const ceniza = new T.Color('#57475b');
  function estratos(n: number, perfil: (f: number, j: number) => number[], oeste = false) {
    let anterior: number[][] = [];
    let arranque: number[][] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const tira = tonos.map((_, j) => perfil(u, j));
      if (!i) arranque = tira;
      if (i)
        for (let j = 1; j < tira.length; j++) {
          const a = tira[j - 1],
            b = tira[j],
            c = anterior[j],
            d = anterior[j - 1];
          let indice = j;
          if (!oeste && j > 3 && j < 9 && sin(u * 74 + 1) + 0.6 * cos(u * 19 + 0.23 * j) > 0.946) indice = 4;
          const tono = new T.Color(tonos[indice]).lerp(ceniza, oeste ? 0.29 + 0.42 * u : 0.074);
          tono.multiplyScalar(0.78 + azar() * 0.421);
          for (const p of [d, c, b, d, b, a]) {
            vertices.push(...p);
            colores.push(tono.r, tono.g, tono.b);
          }
        }
      anterior = tira;
    }
    // Al mirar desde el mar se ve también el costado de El Julan.
    // Prolongar sus estratos hacia la cabecera sin dejar un corte vertical.
    if (!oeste) return;
    anterior = arranque;
    for (let i = 1; i <= 38; i++) {
      const u = i / 38;
      const tira = arranque.map(([x, y, z], j) => {
        const v = j / 14;
        const pliegue = sin(26 * u + v) + 0.457 * cos(86 * u - 2.638 * v);
        return [
          x + 29.77 * u * u + u * pliegue,
          j === 0 ? -3 : y * (1 - 0.463 * u) + v * u * (pliegue + 1.827 * sin(u * 8.116)),
          z - 52.96 * u,
        ];
      });
      for (let j = 1; j < tira.length; j++) {
        const a = tira[j - 1],
          b = tira[j],
          c = anterior[j],
          d = anterior[j - 1];
        const tono = new T.Color(tonos[j]).lerp(ceniza, 0.29 + 0.35 * u);
        tono.multiplyScalar(0.883 + 0.143 * cos(14 * i + 21 * j));
        for (const p of [d, c, b, d, b, a]) {
          vertices.push(...p);
          colores.push(tono.r, tono.g, tono.b);
        }
      }
      anterior = tira;
    }
  }
  const h = [-0.09, 0.02, 0.09, 0.198, 0.326, 0.403, 0.432, 0.512, 0.617, 0.66, 0.786, 0.821, 0.932, 1, 1.016];
  estratos(123, (u, j) => {
    const z = -71 + 104 * u,
      alto = 27.91 - 17.434 * s(z, 1, 29) + 3.62 * sin(14.1 * u) + 1.622 * cos(1.634 + u * 31.16);
    const v = h[j],
      canal = 3.28 * sin(7.84 * u + 1.6) + 1.94 * sin(38 * u) + 0.661 * cos(129 * u);
    return [
      24 +
        5.33 * s(-z, 16, 51) +
        12.84 * s(z, 9, 25) +
        canal +
        (9.91 * s(v, 0.047, 0.355) + 6.65 * v + 9.92 * s(v, 0.853, 1.073)) +
        0.75 * azar(),
      j === 0 ? -3 : v * alto + (0.453 * azar() + 0.65 * sin(17.12 * u + v)) * (j === 14 ? 0 : 1),
      z + azar() * 0.327,
    ];
  });
  estratos(
    117,
    (u, j) => {
      const x = -19 - u * 107;
      const z = -14 - 4.631 * sin(u * 3.613) + 5.252 * s(u, 0, 0.643) - 1.752 * sin(24 * u + 1.9) + cos(u * 71.1);
      const v = h[j],
        alto = lerp(32.527, 2.658, u) + 2.751 * sin(u * 9.137);
      const extremo = 1 - s(u, 0.68, 1);
      return [
        x - v * 6.37,
        j === 0 ? -3 : alto * v + (azar() * 0.617 + sin(u * 28.62) * 1.53) * extremo,
        z + 3.16 - 36.35 * v * (0.591 + 0.45 * extremo) + 0.622 * cos(v * 22.114 + u) + azar() * 0.516,
      ];
    },
    true,
  );
  estratos(88, (u, j) => {
    const x = -69 + 136 * u;
    const cima = 31.98 + 5.246 * sin(u * 11) + 4.729 * sin(19 * u + 0.6) + 0.93 * cos(u * 85.23);
    const v = h[j];
    return [
      x + 0.593 * azar(),
      j === 0 ? -3 : cima * v + 0.341 * azar(),
      -54.84 - 31.78 * v + 2.227 * sin(18.64 * u) + 1.212 * sin(44.892 * u) + 0.584 * azar(),
    ];
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1, flatShading: true });
  const risco = new T.Mesh(g, m);
  risco.receiveShadow = true;
  o.recortables.push(m);
  o.t.escena.add(risco);
  // Salientes partidos de la base del talud.
  for (let i = 0; i < 149; i++) {
    const x = 28.746 + azar() * 6.756,
      z = -22.25 + azar() * 40.68;
    const u = min(1, (19.862 - z) / 6),
      r = (0.71 + 1.614 * azar()) * u;
    o.t.pieza(
      o.t.formas.esfera,
      i % 3 ? '#5e3d39' : '#784331',
      x,
      1.431 + 3.64 * s(-z, 3.519, 21.492),
      z,
      r,
      r * 1.63,
      r * 1.079,
      0,
      i,
      0.38,
    );
  }
}
