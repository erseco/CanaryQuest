import * as T from 'three';
import type { Taller } from '../maqueta';
import { pintarOceano } from '../horizonte';

/** Una sola vista de tierra, del cantil de poniente al de naciente.
 * Los dos extremos se pierden en la bruma del arco de mar abierto. */
export function horizonteMogan(): T.CanvasTexture {
  const cielo = document.createElement('canvas');
  cielo.width = 2048;
  cielo.height = 544;
  const c = cielo.getContext('2d')!;
  // Se mira la cara interior del cilindro. Pintamos de oeste a este.
  c.translate(cielo.width, 0);
  c.scale(-1, 1);
  const fondo = c.createLinearGradient(0, 0, 0, cielo.height);
  for (const [y, color] of [
    [0, '#4993bc'], [0.46, '#80c6d9'], [0.60, '#b8d7dc'], [0.735, '#ffe4b9'],
    [0.765, '#ffdeb2'], [0.77, '#709eb6'], [1, '#3f7894'],
  ] as const) fondo.addColorStop(y, color);
  c.fillStyle = fondo;
  c.fillRect(0, 0, cielo.width, cielo.height);
  const azar = semilla(311);
  const poligono = (color: string, ...p: number[]) => {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fill();
  };
  // Nubes bajas estiradas por el viento, con el borde iluminado.
  for (const [x, y, w] of [[145, 300, 240], [688, 257, 192], [1052, 321, 177], [1170, 302, 65], [1760, 267, 234]]) {
    c.fillStyle = '#fff6db99';
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + w * 0.1, y - 4, x + w * 0.13, y - 1, x + w * 0.26, y - 6);
    c.bezierCurveTo(x + w * 0.47, y - 18, x + w * 0.45, y - 2, x + w * 0.72, y - 4);
    c.lineTo(x + w, y + 1);
    c.fill();
  }
  function cresta(perfil: number[], base: string, sol: string, sombra: string) {
    poligono(base, perfil[0], 464, ...perfil, perfil[perfil.length - 2], 464);
    for (let i = 2; i < perfil.length; i += 2) {
      const [x0, y0, x1, y1] = perfil.slice(i - 2, i + 2);
      const corte = 9 + azar() * 38;
      const pie = Math.max(y0, y1) + 35 + azar() * 64;
      poligono(y1 > y0 ? sombra : sol, x0, y0, x1, y1, x1 - corte, pie,
        (x1 + x0) / 2 - corte * 0.42, pie - azar() * 24);
    }
  }
  // Cuenca alta. En el centro se ve a lo lejos por la abertura del valle.
  cresta([240, 403, 456, 334, 537, 270, 607, 281, 701, 250, 813, 282,
    869, 294, 905, 323, 957, 315, 983, 338, 1017, 344, 1054, 366, 1104, 349,
    1143, 355, 1170, 336, 1215, 328, 1277, 286, 1341, 295, 1410, 269,
    1570, 307, 1696, 335, 1820, 408], '#ababb9', '#dcc0ae', '#919fb3');
  cresta([85, 416, 189, 341, 226, 318, 237, 291, 295, 282, 362, 313, 412, 297,
    481, 306, 516, 291, 606, 293, 632, 331, 705, 328, 788, 309, 839, 343,
    911, 352, 945, 370, 1026, 379, 1068, 394, 1146, 403, 1223, 384, 1242, 362,
    1298, 331, 1320, 323, 1385, 345, 1507, 312, 1561, 325, 1631, 296, 1689, 274,
    1754, 281, 1786, 316, 1861, 340, 1910, 390, 1975, 418],
    '#a18581', '#e4b088', '#887583');
  cresta([99, 421, 177, 378, 200, 343, 268, 354, 337, 324, 387, 335, 417, 367,
    488, 345, 553, 355, 579, 315, 666, 319, 750, 354, 829, 363, 897, 402,
    1042, 423, 1135, 420, 1207, 406, 1253, 386, 1337, 359, 1412, 325, 1463, 352,
    1544, 341, 1605, 362, 1699, 348, 1712, 332, 1796, 328, 1824, 363, 1892, 403,
    1938, 422], '#ac7865', '#e6a674', '#936b70');
  const valle = c.createLinearGradient(0, 332, 0, 458);
  valle.addColorStop(0, '#ffdfb300');
  valle.addColorStop(0.7, '#ffd5ab6a');
  valle.addColorStop(1, '#bd967c');
  c.fillStyle = valle;
  c.fillRect(0, 332, 2048, 212);
  // Hileras de fincas en el fondo del barranco, distintas a cada lado.
  for (let i = 0; i < 54; i++) {
    const x = 756 + azar() * 684;
    const y = 428 + azar() * 24 - Math.abs(x - 1067) * 0.115;
    const w = 19 + azar() * 64;
    const d = (1048 - x) * 0.024;
    poligono(['#b9a169', '#c5ae7f', '#959668', '#a29962'][i % 4],
      x, y, x + w, y + d, x + w * 1.08, y + d + 6.5, x - 5, y + 6.5);
    poligono('#94755f', x - 5, y + 6, x + w * 1.08, y + d + 6, x + w, y + d + 8, x - 4, y + 8);
  }
  // En las puntas queda solo el gradiente de mar, sin costura al girar.
  const recorte = c.createLinearGradient(0, 0, cielo.width, 0);
  recorte.addColorStop(0, '#fff');
  recorte.addColorStop(0.054, '#fff0');
  recorte.addColorStop(0.946, '#fff0');
  recorte.addColorStop(1, '#fff');
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = recorte;
  c.fillRect(0, 0, cielo.width, cielo.height);
  c.globalCompositeOperation = 'destination-over';
  pintarOceano(c);
  const textura = new T.CanvasTexture(cielo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}

function semilla(n: number) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

/** El cauce queda abierto al fondo. La malla continúa bajo los cerros hasta el
 * horizonte para que el plano del océano no asome entre dos crestas. */
export function barrancoMogan({ pieza, formas: { caja, esfera }, ventanas }: Pick<Taller, 'pieza' | 'formas' | 'ventanas'>): T.BufferGeometry {
  const azar = semilla(142);
  const cota = (x: number, z: number) => {
    const fondo = -z - 9 + T.MathUtils.smoothstep(Math.abs(x), 31, 47) * 11;
    const lateral = T.MathUtils.smoothstep(Math.abs(x - 4.5), 3, 26);
    const cima = 4.8 + 1.8 * Math.sin(x * 0.18) + 1.2 * Math.cos(x * 0.36) + 0.65 * Math.sin(x * 0.82);
    const suave = T.MathUtils.smoothstep(fondo, 0, 17);
    return -0.5 + 0.94 * T.MathUtils.smoothstep(fondo, 0, 3.2)
      + (1.7 + lateral * cima) * suave + lateral * 2.4 * T.MathUtils.smoothstep(fondo, 17, 26)
      + 0.85 * Math.sin(x * 0.22 + fondo * 0.38) * suave;
  };
  const franjas = ['#956459', '#b88060', '#c49770', '#dca77c', '#ba805c',
    '#bc866a', '#d2a27d', '#ad8167', '#d2a27d', '#c9906b', '#bd8866',
    '#ad7a68', '#c69377', '#bfa17e', '#b3a17f', '#b49b77', '#b59a74'];
  const filas = [0, 1.2, 2.6, 4.2, 5, 6, 8.6, 9.5, 10.1, 12.3, 14.6, 16, 16.8, 21, 28, 38, 58, 103];
  const vertices: number[] = [], colores: number[] = [];
  let anterior: T.Vector3[] = [];
  for (let i = 0; i <= 76; i++) {
    const x = (i - 38) * 2.2;
    const punta = T.MathUtils.smoothstep(Math.abs(x), 31, 47) * 11;
    const desviacion = azar() - 0.5;
    const linea = filas.map((f) => {
      const px = x + (azar() - 0.5) * 0.86;
      const z = -9 - f + punta + desviacion + (azar() - 0.5) * 0.32;
      const y = cota(px, z) + (azar() - 0.5) * 0.38;
      return new T.Vector3(px, f === 0 ? -1.5 : y, z);
    });
    if (i) for (let j = 0; j < franjas.length; j++) {
      const tono = new T.Color(franjas[j]).multiplyScalar(0.91 + azar() * 0.18);
      for (const p of [anterior[j], linea[j], anterior[j + 1], linea[j], linea[j + 1], anterior[j + 1]]) {
        vertices.push(p.x, p.y, p.z);
        colores.push(tono.r, tono.g, tono.b);
      }
    }
    anterior = linea;
  }
  // Apoyar la vegetación y los muros sobre los triángulos ya facetados.
  // Los vértices se han desplazado respecto a la curva inicial de la ladera.
  function suelo(x: number, z: number) {
    for (let k = 0; k < vertices.length; k += 9) {
      const px = x - vertices[k], pz = z - vertices[k + 2];
      if (Math.abs(px) > 3.1) continue;
      const ux = vertices[k + 3] - vertices[k], uz = vertices[k + 5] - vertices[k + 2];
      const vx = vertices[k + 6] - vertices[k], vz = vertices[k + 8] - vertices[k + 2];
      const det = ux * vz - vx * uz;
      const a = (px * vz - pz * vx) / det;
      const b = (pz * ux - px * uz) / det;
      if (a >= 0 && b >= 0 && a + b <= 1) {
        return vertices[k + 1] * (1 - a - b) + vertices[k + 4] * a + vertices[k + 7] * b;
      }
    }
    return cota(x, z);
  }
  // Caserío escalonado de poniente. Los volúmenes hunden sus cimientos en el talud.
  for (let fila = 0; fila < 4; fila++) {
    const n = [11, 9, 6, 3][fila];
    for (let i = 0; i < n; i++) {
      const x = -26.4 + 0.53 * fila + 2.03 * i;
      const z = -14 - fila * 3.1 + azar() * 0.72;
      const y = suelo(x, z) + 1.18 + azar() * 0.54, w = 1.61 + azar() * 0.42;
      const cal = ['#fff0cf', '#fffae5', '#fde2bf', '#fbf7eb', '#f7dab3'][(fila + i) % 5];
      pieza(caja, cal, x, y - 2.45, z, w, 4.9, 1.61);
      pieza(caja, '#fff3d4', x, y, z, w + 0.14, 0.11, 1.74);
      if ((fila + i) % 3 === 1) pieza(caja, cal, x + 0.25, y + 0.21, z - 0.08, w * 0.6, 0.5, 1);
      const color = i % 2 ? '#43767a' : '#855341';
      if ((fila + i) % 3 !== 2) {
        pieza(caja, color, x - 0.15, y - 1.69, z + 0.81, 0.46, 1.44, 0.05);
        pieza(caja, '#b79774', x - 0.15, y - 0.95, z + 0.87, 0.78, 0.08, 0.28);
      } else {
        pieza(caja, '#ab7252', x + 0.08, y - 0.8, z + 0.96, w * 0.89, 0.12, 0.45);
        pieza(caja, '#875240', x + 0.08, y - 0.68, z + 1.14, w * 0.91, 0.22, 0.05);
      }
      for (const lado of [-1, 1]) {
        const centro = x + w * lado * 0.23;
        if ((i + lado + fila) % 4 === 0) ventanas.push([centro, y - 0.49, z + 0.81, 0.25, 0.36, 0.04]);
        else pieza(caja, color, centro, y - 0.49, z + 0.81, 0.25, 0.36, 0.04);
      }
    }
  }
  // Bancales largos. Frutales en la parte baja, roca a la vista en lo alto.
  for (const [x, z, ancho] of [[5, -24, 11], [5, -20, 9], [3, -17, 7], [19, -14, 8],
    [23, -16, 8], [28, -18, 8], [29, -20.5, 6], [30, -22.8, 5]]) {
    const base = Math.min(suelo(x - ancho / 2, z + 1), suelo(x + ancho / 2, z + 1));
    const y = Math.min(suelo(x, z) + 0.22, base + 1.34);
    const bajo = Math.min(base, y - 0.5) - 1.45;
    pieza(caja, '#a27859', x, (y + bajo) / 2, z, ancho, y - bajo + 0.17, 2);
    pieza(caja, '#b7aa5d', x, y + 0.11, z, ancho, 0.1, 2);
    for (let j = 0; j < ancho; j++) {
      const r = 0.47 + azar() * 0.31;
      pieza(esfera, j % 3 ? '#788144' : '#97a449', x - ancho / 2 + 0.52 + j, y + 0.4,
        z + azar() * 0.59, r, r * 0.9, r * 0.84);
    }
  }
  for (let i = 0; i < 145; i++) {
    const x = azar() * 88 - 42, z = -12.4 - azar() * 25;
    const r = 0.22 + azar() * 0.55;
    pieza(esfera, ['#ab9859', '#8d9052', '#8c7c53'][i % 3], x, suelo(x, z), z, r, r * 0.81, r);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  return geo;
}

/** La marea deja una franja de arena húmeda entre los dos extremos rocosos.
 * Hasta el último punto pisable (z = 4,85) se respeta la pendiente de alturaPaseo. */
export function playaMogan({ pieza, formas: { esfera } }: Pick<Taller, 'pieza' | 'formas'>) {
  const pos: number[] = [], color: number[] = [];
  const azar = semilla(904);
  const fila = (x: number) => {
    const curva = (x + 23) / 8;
    const playa = 5.32 + curva * curva * 1.16 + 0.14 * Math.sin(x * 1.7);
    const humeda = 4.22 + 0.32 * Math.sin(x * 1.2) + 0.21 * curva * curva;
    return [
      [0, 0, 1], [humeda - 0.24, -(humeda - 0.24) * 0.16, 1],
      [humeda, -humeda * 0.16, 0.78], [4.85, -0.776, 0.72],
      [playa, -0.84, 0.68], [playa + 1.25, -1.32, 0.53],
    ];
  };
  // Extender la arena bajo las rocas para que no quede un canal entre ambas.
  let antes = fila(-32);
  for (let i = 1; i <= 54; i++) {
    const x = -32 + i / 3;
    const ahora = fila(x);
    for (let j = 1; j < antes.length; j++) {
      for (const [k, l] of [[0, j - 1], [0, j], [1, j - 1], [1, j - 1], [0, j], [1, j]]) {
        const [z, y, luz] = (k ? ahora : antes)[l];
        const u = k ? x : x - 1 / 3;
        const ala = Math.max(0, -31 - u, u + 15);
        const t = u < -31 ? 0.3 + 0.7 * T.MathUtils.smoothstep(z, 0, 1.4)
          : 0.03 + 0.97 * T.MathUtils.smoothstep(z, 3.5, 4.65);
        const borde = u < -31 ? -31 : -15;
        pos.push(ala > 0 ? T.MathUtils.lerp(borde, u, t) : u, y - ala * t * 0.12, z);
        color.push(luz, luz * 0.98 + 0.02, luz * 0.84 + 0.16);
      }
    }
    antes = ahora;
  }
  for (const lado of [-1, 1]) {
    const borde = lado < 0 ? -31 : -15;
    for (let i = 0; i < 19; i++) {
      const t = i / 18;
      const z = lado < 0 ? 0.12 + 6.85 * t : 4.16 + 2.92 * t;
      const margen = lado < 0 ? 0.58 : 1.14;
      const x = borde + lado * (margen + 0.57 * azar() - T.MathUtils.smoothstep(t, 0.73, 1) * (margen + 1.2));
      const r = 0.4 + azar() * 0.48;
      pieza(esfera, ['#896654', '#69585a', '#987d68'][i % 3], x,
        (lado < 0 ? -0.16 * z : -0.77) - 0.14, z, r, r * 0.83, r * 1.03, azar(), azar());
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  return geo;
}
