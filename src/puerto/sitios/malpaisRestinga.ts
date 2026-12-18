import * as T from 'three';
import type { Taller } from '../maqueta';
import { pintarOceano } from '../horizonte';
import { BAJIO, bordeVereda } from './restinga-plano';
import { terreno } from './terreno';

/** La dorsal sube al norte. El cráter queda algo descentrado y un labio
 * más bajo se abre al naciente. Dimensiones comprimidas para el paseo. */
export function cotaRestinga(x: number, z: number) {
  const seno = Math.sin;
  const costa = x < -27 ? 8 + 1.5 * seno(x * 0.41) + 1.8 * seno(x * 0.93)
    : x > 34 ? 20 + 4 * seno(x * 0.64) + 6 * seno(x * 0.26) : 1;
  const norte = -z;
  const abanico = Math.min(1, Math.max(0, (norte - 16) / 26));
  const piedemonte = 0.027 * (norte + 7) + 2.2 * abanico;
  const loma = (u: number, v: number, h: number, w: number, d: number) => {
    const a = (x - u + 0.17 * (norte - v)) / w, b = (norte - v) / d;
    const radio = Math.hypot(a, b);
    const phi = Math.atan2(b, a);
    const estrias = seno(phi * 13 + radio * 4) + 0.64 * seno(phi * 25 + radio * 2);
    const arista = Math.max(0, 1 - radio);
    const labio = Math.min(arista, 0.8 - Math.max(0, 0.22 - radio) ** 2 * 3);
    return h * labio ** 1.35 + (0.27 * estrias + 0.57 * seno(4 * phi)) * arista * Math.min(1, radio * 5);
  };
  const cono = loma(-5, 54, 14.8, 41, 34);
  const cota = piedemonte + Math.max(cono, loma(27, 38, 9.7, 22, 24), loma(-54, 60, 10.1, 45, 50));
  const colada = 0.36 * seno(0.5 * x + 0.16 * z) + 0.19 * seno(z * 0.74 - x * 1.3);
  const borde = costa - z;
  return Math.min(cota + colada, 0.32 + 0.75 * borde);
}

export function lajiales(t: Taller) {
  const { pieza, formas: { caja, esfera }, azar } = t;
  const lava = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  // Las coladas cierran el fondo de la calle y rodean la explanada.
  // El seno de la dársena se vacía también bajo los pantalanes y muelles.
  const altura = terreno(t, 'la-restinga', [-81, -83, 81, 37], cotaRestinga, lava, 2.15, (x, y, z) => {
    const faja = Math.sin(x * 0.35 + z * 0.22 + 1.1 * Math.sin(z * 0.32)) + 0.56 * Math.sin(z * 0.78);
    const gris = faja > 0.3 ? '#514647' : '#443d42';
    const picon = faja > 0.65 ? '#a2634c' : faja < -0.5 ? '#5d4244' : '#744943';
    return new T.Color(gris).lerp(new T.Color(picon), T.MathUtils.smoothstep(y, 0.7, 5))
      .multiplyScalar(0.84 + azar() * 0.31);
  }, (x, z, y) => {
    if (x > -29 && x < 36 && z > 1.9) return -2.4;
    if (x > -30 && x < 13 && z > -20) return Math.min(y, z < -14 ? 1.26 : z < -9 ? 0.53 : -0.21);
    if (x >= 13 && x < 37 && z > -4) return Math.min(y, -0.22);
    return y;
  });
  // Los últimos bloques de casas blancas se escalonan en cuña al pie del cono.
  const casas = [
    [-21, -22.8, 4.1, 3.2], [-15.5, -23.2, 4.8, 4.2], [-10.2, -22.6, 4.7, 2.4],
    [-3.6, -23.3, 5.2, 4.9], [2.4, -23, 4.3, 4.6], [7, -22.8, 4.6, 3.7], [12.7, -23, 5.1, 3.5],
    [-15.6, -28, 4.7, 2.5], [-10.1, -28, 4.9, 3.6], [-3.2, -28.4, 3.7, 2.5],
    [1.1, -28.7, 3.8, 3.9], [6.3, -28, 4.7, 2.6], [5.1, -33.2, 4.9, 3.5],
    [16, -12, 4.7, 3.3], [20.4, -12.1, 3.9, 2.5], [17.4, -18.2, 4.3, 3.5],
    [14.9, -6.6, 3.3, 3.6], [19, -6.4, 4.1, 4], [23.9, -6.4, 5.4, 2.4],
  ];
  casas.forEach(([x, z, w, h], i) => {
    const y = altura(x, z) + h;
    const cal = ['#fff8e4', '#eee3d7', '#f8ebdf', '#daa98e', '#e4e6e1'][i % 5];
    pieza(caja, cal, x, y / 2 - 0.72, z, w, y + 1.44, 3.8);
    pieza(caja, i % 4 === 1 ? '#c07057' : '#e5d7c6', x, y + 0.09, z, w + 0.1, 0.18, 3.9);
    pieza(caja, cal, x + w * 0.25, y + 0.54, z - 0.7, 1.24, 0.92, 1.3);
    for (let j = 0; j < Math.round(h / 1.48); j++) {
      const planta = y - 0.83 - j * 1.45;
      for (const f of [-1, 0, 1]) pieza(caja, '#3a505e', x + f * w * 0.29, planta, z + 1.92, 0.72, 0.69, 0.06);
      if (i % 3) pieza(caja, '#f3e8d2', x, planta - 0.42, z + 2, w * 0.9, 0.21, 0.53);
    }
  });
  for (let i = 0; i < 145; i++) {
    const x = i % 2 ? -31.4 - azar() * 27 : 38.2 + azar() * 22, z = -32 + azar() * 54;
    const y = altura(x, z);
    if (y < -0.5) continue;
    const r = 0.36 + azar();
    pieza(esfera, azar() < 0.54 ? '#4a4043' : '#372f36', x, y, z, r, r * 0.61, r * 1.16, 0, azar() * 3);
  }
}

/** Detrás del cono se ven lomos
 * violetas en la bruma, más altos al oeste y abiertos hacia la costa. */
export function horizonteRestinga() {
  const cielo = document.createElement('canvas');
  cielo.width = 1536;
  cielo.height = 448;
  const c = cielo.getContext('2d')!;
  c.translate(cielo.width, 0);
  c.scale(-1, 1);
  pintarOceano(c);
  const perfil = (p: number[], color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(p[0], 374);
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.lineTo(p[p.length - 2], 374);
    c.fill();
  };
  perfil([102, 347, 166, 331, 215, 308, 278, 291, 347, 264, 416, 250, 495, 252,
    556, 242, 648, 247, 799, 274, 968, 288, 1167, 310, 1410, 348], '#aab0c9');
  perfil([85, 349, 120, 346, 218, 321, 314, 308, 438, 285, 519, 292, 611, 266,
    684, 281, 749, 276, 893, 304, 985, 306, 1095, 299, 1128, 287, 1196, 284,
    1276, 306, 1358, 321, 1447, 349], '#927d88');
  for (const [x, y, w] of [[152, 225, 233], [384, 202, 195], [684, 196, 148], [1117, 258, 228]]) {
    c.fillStyle = '#fff5dd90';
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + w * 0.18, y - 8, x + w * 0.27, y - 23, x + w * 0.44, y - 10);
    c.quadraticCurveTo(x + w * 0.74, y - 14, x + w, y + 2);
    c.fill();
  }
  const textura = new T.CanvasTexture(cielo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}

/** Dos lenguas de lava flanquean el arranque del muelle viejo. La malla
 * se sumerge por los costados y el frente para que la espuma dibuje la orilla. */
export function coladasDelMuelle(t: Taller) {
  const vertices: number[] = [], colores: number[] = [];
  const { azar, pieza, formas: { esfera } } = t;
  const pardo = new T.Color('#694f49'), humedo = new T.Color('#34313b');
  function cara(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
    const color = pardo.clone().lerp(humedo, T.MathUtils.smoothstep(-(a.y + b.y + c.y) / 3, 0.06, 0.863))
      .multiplyScalar(0.71 + azar() * 0.56);
    for (const p of [a, b, c]) {
      vertices.push(p.x, p.y, p.z);
      colores.push(color.r, color.g, color.b);
    }
  }
  for (const [oeste, este, fondo] of [[-32.21, -19.13, 7.041], [-16.86, 0.13, 3.42]]) {
    const n = Math.round((este - oeste) / 0.345);
    let anterior: T.Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const x = oeste + i / n * (este - oeste);
      const borde = Math.min(1, i / 3, (n - i) / 3);
      const dorso = (0.79 + 0.14 * Math.sin(x * 1.08) + 0.11 * Math.sin(x * 2.48) + azar() * 0.148);
      const largo = fondo * (dorso * 0.78 + 0.22) * (0.53 + borde * 0.47);
      const tira: T.Vector3[] = [];
      for (let j = 0; j <= 10; j++) {
        const s = j / 10;
        const z = (oeste < -30 ? 6.244 : 3.622) + largo * s;
        const grieta = Math.sin(x * 4.77 - z * 2.163);
        const y = -0.084 - 0.519 * s - 0.62 * s ** 4 - 1.12 * (1 - borde)
          + 0.141 * grieta + 0.21 * (azar() - 0.5);
        const sendero = oeste < -30 && (Math.abs(z - bordeVereda(x)) < 1.34
          || (Math.abs(x - BAJIO.oeste) < 1.32 && z <= BAJIO.z));
        const p = new T.Vector3(x, sendero ? Math.min(y, BAJIO.y - 0.076) : y, z);
        tira.push(p);
        if (j && i) {
          cara(anterior[j - 1], anterior[j], p);
          cara(anterior[j - 1], p, tira[j - 1]);
        }
        if (!sendero && i > 1 && i < n - 1 && j >= 2 && j < 10 && azar() > 0.68) {
          const r = 0.155 + azar() * 0.322;
          pieza(esfera, j > 6 ? '#3d3740' : azar() > 0.41 ? '#55484a' : '#705951',
            x, y - 0.04, z, r * 0.721, 0.117 + r * 0.65, r * 1.24, 0.16, -0.45, azar() * 0.813);
        }
      }
      anterior = tira;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const playa = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }));
  playa.castShadow = playa.receiveShadow = true;
  t.escena.add(playa);
}
