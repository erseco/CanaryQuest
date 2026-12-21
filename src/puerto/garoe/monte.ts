import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { borde, cuenco, este, sur, alturaVertice } from './perfil';
export { borde, suelo, PILAS } from './perfil';
import { TIL } from '../sitios/garoe-plano';

const { sin, cos, max, abs, hypot, PI } = Math;
const r = T.MathUtils.smoothstep;
export function cieloVentejis() {
  const papel = document.createElement('canvas');
  papel.width = 2048;
  papel.height = 512;
  const c = papel.getContext('2d')!;
  const cielo = c.createLinearGradient(0, 0, 0, 401);
  for (const [y, color] of [
    [0, '#69b2d8'],
    [0.47, '#9bcee0'],
    [0.683, '#e2efe9'],
    [0.859, '#fff2d6'],
    [1, '#e3ede8'],
  ] as const)
    cielo.addColorStop(y, color);
  c.fillStyle = cielo;
  c.fillRect(0, 0, 2048, 512);
  const sol = c.createRadialGradient(1393, 278, 12, 1393, 278, 212);
  sol.addColorStop(0, '#fffede');
  sol.addColorStop(0.245, '#ffe5a0bc');
  sol.addColorStop(1, '#fff4c100');
  c.fillStyle = sol;
  c.fillRect(1174, 54, 439, 434);
  c.beginPath();
  c.arc(1393, 278, 10, 0, PI * 2);
  c.fillStyle = '#fffee2';
  c.fill();
  for (let i = 0; i < 38; i++) {
    const u = i * 58 - 37,
      y = 178 + 79 * sin(i * 1.632);
    const nube = c.createLinearGradient(u, y - 54, u, y + 22);
    nube.addColorStop(0, '#f7ffff9c');
    nube.addColorStop(0.8, '#f8f6df5c');
    nube.addColorStop(1, '#ffffff00');
    c.fillStyle = nube;
    c.beginPath();
    for (let j = 0; j < 12; j++) {
      const b = 17 + 15 * sin(i + j * 0.681);
      c.moveTo(u + j * 17 + 44, y);
      c.ellipse(u + j * 17, y - b * 0.69, 48, b, 0, 0, PI * 2);
    }
    c.fill();
  }
  for (const i of [0, 1, 2]) {
    c.fillStyle = ['#a6c8c8', '#8cbab2', '#81a99c'][i];
    c.beginPath();
    c.moveTo(0, 512);
    for (let x = 0; x <= 2048; x += 4) {
      const a = (PI * x) / 1024 + i * 3.47;
      c.lineTo(x, 320 + 38 * i + 29 * sin(5 * a) + 17 * cos(9 * a) + 8 * sin(19 * a) + 2 * cos(62 * a));
    }
    c.lineTo(2048, 512);
    c.fill();
  }
  const mapa = new T.CanvasTexture(papel);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}

/** Grano fino sobre la malla. La mezcla de tonos y los límites del
 * sendero están en los vértices, independientes del dibujo del suelo. */
function grano() {
  const b = document.createElement('canvas');
  b.width = b.height = 512;
  const c = b.getContext('2d')!;
  c.fillStyle = '#fffcf4';
  c.fillRect(0, 0, 512, 512);
  let k = 812;
  const azar = () => (k = (Math.imul(k, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 9612; i++) {
    const u = azar() * 512,
      v = azar() * 512,
      a = 1 + azar() ** 3 * 6.9;
    c.fillStyle = i % 4 ? '#46270d21' : '#532b1a3e';
    c.beginPath();
    c.ellipse(u, v, a, 0.424 * a, i * 0.718, 0, PI * 2);
    c.fill();
  }
  const textura = new T.CanvasTexture(b);
  textura.wrapT = textura.wrapS = T.RepeatWrapping;
  return textura;
}
export function monte(o: Obras) {
  const p: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    uv: number[] = [];
  const { azar } = o.t;
  const seco = new T.Color('#d7bc71'),
    prado = new T.Color('#82a653'),
    vivo = new T.Color('#539056'),
    pared = new T.Color('#85604b'),
    humedo = new T.Color('#643e32'),
    senda = new T.Color('#c5835a'),
    grava = new T.Color('#b46348'),
    tono = new T.Color();
  for (const [j, z] of sur.entries())
    for (const [i, x] of este.entries()) {
      const h = alturaVertice(i, j),
        d = borde(x, z);
      const v =
        0.476 +
        0.191 * sin(x * 0.37 - z * 0.673) +
        0.172 * cos(z * 0.578 + x * 0.542) +
        0.139 * cos(x * 1.375 + sin(z * 1.316)) +
        0.113 * azar();
      const sombra = 1 - r(hypot(x - TIL.x, z - TIL.z), 3.37, 7.291);
      const alto = r(max(abs(x), abs(z)), 21, 56);
      const verde = r(v, 0.02, 0.72);
      tono
        .copy(seco)
        .lerp(prado, verde * 0.83)
        .lerp(vivo, r(v, 0.64, 1.09))
        .lerp(pared, r(z + 0.39 * x, -11.613, -7.41) * (1 - alto) * 0.467);
      const huella = 1 - r(d, 0.014, 0.602 + azar() * 0.314);
      tono
        .lerp(x < -22.837 ? grava : senda, huella * 0.937)
        .lerp(humedo, sombra * 0.794)
        .lerp(humedo, 1 - r(cuenco(x, z), 1, 1.858));
      tono.multiplyScalar((0.904 + 0.294 * azar()) * (1 - 0.26 * sombra));
      p.push(x, h, z);
      uv.push(x * 0.226 + h * 0.053, z * 0.226 - h * 0.097);
      col.push(tono.r, tono.g, tono.b);
      if (i && j) {
        const q = j * este.length + i,
          b = q - este.length;
        idx.push(b - 1, q - 1, b, q - 1, q, b);
      }
    }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: grano(), flatShading: true });
  const loma = new T.Mesh(g, material);
  loma.name = 'Ventejís';
  loma.receiveShadow = true;
  o.t.escena.add(loma);
  o.recortables.push(material);
}
