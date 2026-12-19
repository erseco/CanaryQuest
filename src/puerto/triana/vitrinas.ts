import * as T from 'three';
import { TRIANA } from '../../data/dialogos';
import { type Frente, bronce, negro, marfil } from './canteria';

/** Las letras de los comercios, portales y teatro caben en una sola textura. */
export function letreros() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 1024;
  lienzo.height = 512;
  const c = lienzo.getContext('2d')!;
  const v: number[] = [],
    uv: number[] = [];
  const nombres = [...TRIANA.rotulos, TRIANA.teatro.letrero, TRIANA.via, '76', '78', '80', '82'];
  nombres.forEach((s, i) => {
    const x = (i % 2) * 512,
      y = Math.floor(i / 2) * 56;
    c.font = 'bold 43px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#ffebb6';
    c.fillText(s, x + 256, y + 30, 466);
  });
  const pintar = (f: Frente, indice: number, u: number, y: number, n: number, a: number, h: number) => {
    const x = (indice % 2) * 512,
      y0 = Math.floor(indice / 2) * 56;
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      const [px, pz] = f.punto(u + (i - 0.5) * a, n);
      v.push(px, y + (j - 0.5) * h, pz);
      uv.push(
        (x + 256 + (i - 0.5) * (indice >= 14 ? 95 : indice === 12 ? 508 : Math.min(498, 31 * nombres[indice].length + 27))) /
          1024,
        1 - (y0 + 53 - j * 50) / 512,
      );
    }
  };
  function instalar(grupo: T.Group) {
    const map = new T.CanvasTexture(lienzo);
    map.colorSpace = T.SRGBColorSpace;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const material = new T.MeshStandardMaterial({ map, alphaTest: 0.32, emissive: '#5c401f' });
    const rotulos = new T.Mesh(geo, material);
    grupo.add(rotulos);
    return material;
  }
  return { pintar, instalar };
}
export type Pintar = ReturnType<typeof letreros>['pintar'];

const telas = ['#b44334', '#23605e', '#243f58', '#b16c40', '#545d8d', '#496644', '#852839', '#166e73'];
const madera = ['#522c26', '#225354', '#2b4953', '#572836', '#594333', '#66312a', '#263d49'];

export function tienda(f: Frente, ancho: number, i: number, pintar: Pintar, toldo = false) {
  const fondo = madera[i % madera.length];
  const etiqueta = i % TRIANA.rotulos.length;
  const { caja, flor, luz } = f;
  const puerta = (i % 2 ? -1 : 1) * (ancho * 0.5 - 0.875);
  const a = ancho - 1.959,
    u = i % 2 ? 0.631 : -0.631;
  caja(fondo, 0, 1.339, 0.061, ancho - 0.158, 2.669, 0.136);
  caja(bronce, puerta, 1.095, 0.146, 1.144, 2.19, 0.049);
  caja(fondo, puerta, 1.084, 0.178, 1.028, 2.14, 0.033);
  caja('#314958', puerta, 1.35, 0.206, 0.813, 1.346, 0.031);
  luz(puerta - 0.194, 1.775, 0.234, 0.304, 0.342);
  caja(fondo, puerta, 1.35, 0.245, 0.068, 1.362, 0.054);
  caja(fondo, puerta, 1.568, 0.252, 0.814, 0.073, 0.053);
  caja(bronce, puerta + 0.333, 1.006, 0.255, 0.047, 0.385, 0.079);
  caja(negro, u, 1.279, 0.152, a + 0.215, 1.874, 0.199);
  caja(i % 3 ? '#3f5055' : '#474441', u, 1.268, 0.252, a, 1.721, 0.024);
  caja('#e2aa65', u, 0.459, 0.339, a + 0.083, 0.151, 0.323);
  caja('#b37746', u, 1.166, 0.35, a - 0.067, 0.123, 0.27);
  for (const s of [-1, 1]) {
    const x = u + s * a * 0.48;
    caja(bronce, x, 1.284, 0.31, 0.06, 1.734, 0.084);
    luz(x - s * 0.184, 1.956, 0.316, 0.231, 0.118);
  }
  for (const nivel of [0.546, 1.235]) {
    const color = (k: number) => telas[(i + k + (nivel > 1 ? 4 : 1)) % telas.length];
    const n = Math.max(2, Math.floor(a / 1.005));
    for (let k = 0; k < n; k++) {
      const x = u + ((k + 0.5 - n / 2) * (a - 0.397)) / n;
      switch (etiqueta) {
        case 1: {
          // Hormas, copas y cintas de fieltro de ala corta.
          const h = nivel < 1 ? 0.332 : 0.296;
          flor('#b07a4e', x, nivel + 0.196, 0.419, 0.173, 0.221, 0.162);
          caja('#985732', x, nivel + 0.101, 0.372, 0.128, 0.203, 0.139);
          const fieltro = k % 3 === 0 ? '#ecc78a' : k % 3 === 1 ? '#bd5843' : '#4c7467';
          flor(fieltro, x, nivel + h, 0.437, 0.39, 0.048, 0.224, 0.035 - k * 0.028);
          flor(fieltro, x, nivel + h + 0.092, 0.431, 0.237, 0.188, 0.186);
          flor(color(k), x, nivel + h + 0.04, 0.442, 0.242, 0.067, 0.196);
          break;
        }
        case 2:
        case 5:
        case 9:
          for (let l = 0; l < 4; l++) {
            const h = 0.375 + 0.128 * Math.cos(3 * k + l),
              cx = x + (l - 1.5) * 0.167;
            caja(color(k + 3 * l), cx, nivel + h * 0.5, 0.402, 0.145, h, 0.24);
            caja(marfil, cx, nivel + h * 0.713, 0.528, 0.086, 0.049, 0.021);
          }
          break;
        case 8:
        case 6:
        case 11:
          caja(marfil, x, nivel + 0.054, 0.417, 0.694, 0.084, 0.257);
          for (let j = 0; j < 3; j++)
            flor(j === 2 ? '#f5cb91' : '#bb6a39', x + (j - 1) * 0.201, nivel + 0.179, 0.411, 0.13, 0.112, 0.123);
          flor('#ba4435', x, nivel + 0.271, 0.414, 0.062);
          break;
        default:
          for (let j = 0; j < 3; j++) {
            caja(color(k + 2 * j), x, nivel + 0.074 + j * 0.147, 0.417, 0.635 - 0.071 * j, 0.126, 0.21);
            caja(bronce, x + 0.095, nivel + 0.074 + j * 0.147, 0.54, 0.079, 0.13, 0.033);
          }
      }
    }
  }
  caja(fondo, 0, 2.446, 0.239, ancho - 0.299, 0.462, 0.254);
  for (const y of [2.236, 2.663]) caja(bronce, 0, y, 0.371, ancho - 0.393, 0.035, 0.057);
  pintar(f, etiqueta, 0, 2.454, 0.384, Math.min(ancho - 0.85, TRIANA.rotulos[etiqueta].length * 0.264 + 0.271), 0.317);
  // Toldo de tres o cinco paños inclinado sobre la acera, siempre por encima de la cabeza.
  if (toldo) {
    const partes = ancho > 5 ? 9 : 5;
    for (let j = 0; j < partes; j++) {
      const l = (ancho - 0.391) / partes,
        x = (j - (partes - 1) / 2) * l;
      const color = j % 2 ? marfil : telas[(i + 2) % telas.length];
      // Tramos rectos en la dirección local de la lona.
      for (let k = 0; k < 4; k++) caja(color, x, 2.858 - k * 0.084, 0.45 + k * 0.245, l + 0.003, 0.105, 0.271);
      flor(color, x, 2.504, 1.276, l * 0.561, 0.136, 0.045);
      caja(color, x, 2.571, 1.269, l, 0.151, 0.054);
    }
  }
}
