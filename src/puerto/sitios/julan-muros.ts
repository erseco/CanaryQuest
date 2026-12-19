import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Mampuestos de basalto de varios tamaños, con juntas oscurecidas y
 * alguna costra ocre. El último canto de cada fila reaparece por el otro lado. */
export function mamposteria() {
  const lienzo = document.createElement('canvas'),
    w = (lienzo.width = 768),
    h = (lienzo.height = 512);
  const c = lienzo.getContext('2d')!;
  let semilla = 18476;
  function azar() {
    semilla = (semilla * 16807) % 2147483647;
    return semilla / 2147483647;
  }
  c.fillStyle = '#484046';
  c.fillRect(0, 0, w, h);
  const paleta = ['#5f585a', '#625e60', '#686163', '#544f52', '#5f5a5a', '#555157', '#584f4e', '#676567', '#706465'];
  const n = 7;
  for (let fila = 0; fila < n; fila++) {
    let x = 0;
    const paso = h / n,
      y = fila * paso;
    for (let j = 0; x < w; j++) {
      const a = 90 + azar() * 83;
      const d = w - x - a < 59 ? w - x : a;
      const alto = paso - 3;
      const tono = paleta[Math.floor(azar() * paleta.length)];
      const ps = [
        [0.007, 0.214 + azar() * 0.314],
        [0.17 * azar(), 0.066],
        [0.313, 0.003],
        [0.834, 0.022 + azar() * 0.041],
        [0.993, 0.158 + azar() * 0.471],
        [0.948, 0.875],
        [0.752, 0.997],
        [0.128, 0.981],
      ];
      const costra = azar() > 0.68;
      const abolladura = azar() * 0.301;
      for (const offset of [0, -w]) {
        const px = x + (fila % 2 ? 66 : 2) + offset;
        if (px + d < 0 || px > w) continue;
        c.save();
        c.translate(px, y + 1);
        c.beginPath();
        for (const [u, v] of ps) c.lineTo(u * (d - 3), v * alto);
        c.closePath();
        c.clip();
        c.fillStyle = tono;
        c.fillRect(0, 0, d, paso);
        c.fillStyle = '#efe4ce42';
        c.beginPath();
        c.moveTo(0, 3);
        c.lineTo(d, 0);
        c.lineTo(d * 0.317, paso * 0.097);
        c.lineTo(1, paso * 0.42);
        c.fill();
        c.fillStyle = '#2e252c44';
        c.beginPath();
        c.moveTo(d, paso * abolladura);
        c.lineTo(d, paso);
        c.lineTo(0, paso);
        c.lineTo(0.79 * d, paso * 0.813);
        c.fill();
        if (costra) {
          c.fillStyle = '#b9b77466';
          for (let i = 0; i < 17; i++)
            c.fillRect(0.31 * d + 12 * Math.sin(i * 9), 26 + 8 * Math.sin(i * 3.955), 3 + (i % 5), 3 + (i % 4));
        }
        c.restore();
      }
      x += d;
    }
  }
  for (let i = 0; i < 7741; i++) {
    c.fillStyle = i % 3 ? '#1e193029' : '#ffe6c331';
    c.fillRect(azar() * w, azar() * h, 1.3 + azar() * 4.1, 1.2 + azar() * 1.7);
  }
  const map = new T.CanvasTexture(lienzo);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return new T.MeshStandardMaterial({ map, roughness: 0.976 });
}

/** Un solo envío de geometría para todo el pretil y los zócalos. */
export function unirMuros(grupo: T.Group, piedra: T.MeshStandardMaterial) {
  const formas: T.BufferGeometry[] = [];
  for (const m of [...grupo.children]) {
    if (!(m instanceof T.Mesh) || m.material !== piedra) continue;
    m.updateMatrix();
    formas.push(m.geometry.applyMatrix4(m.matrix));
    grupo.remove(m);
  }
  if (!formas.length) return;
  const muro = new T.Mesh(mergeGeometries(formas), piedra);
  muro.castShadow = muro.receiveShadow = true;
  grupo.add(muro);
  formas.forEach(g => g.dispose());
}
