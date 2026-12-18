import * as T from 'three';

/** Empedrado irregular con junta de mortero. Se recorta cada piedra por las
 * mediatrices de sus vecinas y se pinta una sola baldosa repetible por lugar. */
export function lajasDeCosta(muro = false) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 384;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = muro ? '#352f35' : '#bfaf98';
  c.fillRect(0, 0, 384, 384);
  c.lineJoin = 'round';
  type Punto = [number, number];
  let semilla = 1063;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const centros: Punto[] = [];
  for (let j = -2; j < 10; j++) for (let i = -2; i < 13; i++)
    centros.push([35 * (i + azar() * 0.9), 48 * (j + azar() * 0.94)]);
  const tonos = muro
    ? ['#57535b', '#4c4a4b', '#585456', '#686363', '#655958', '#776a62', '#544e51']
    : ['#716b66', '#8e8880', '#887e78', '#938e84', '#847870', '#625f61', '#706c6c'];
  for (const [x, y] of centros) {
    if (x < -38 || x > 422 || y < -52 || y > 436) continue;
    let puntos: Punto[] = [[-53, -66], [53, -66], [53, 66], [-53, 66]];
    for (const [u, v] of centros) {
      const dx = u - x, dy = v - y, d = (dx * dx + dy * dy) / 2;
      if (!d || d > 4800) continue;
      const recorte: Punto[] = [];
      for (let i = 0; i < puntos.length; i++) {
        const a = puntos[i], b = puntos[(i + 1) % puntos.length];
        const va = a[0] * dx + a[1] * dy - d;
        const vb = b[0] * dx + b[1] * dy - d;
        if (va <= 0) recorte.push(a);
        if ((va <= 0) !== (vb <= 0)) {
          const t = va / (va - vb);
          recorte.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
        }
      }
      puntos = recorte;
    }
    c.beginPath();
    for (const [a, b] of puntos) c.lineTo(x + a * 0.919, y + b * 0.939);
    c.closePath();
    c.fillStyle = tonos[Math.floor(azar() * tonos.length)];
    c.fill();
    c.strokeStyle = '#4b413e';
    c.lineWidth = 1.16;
    c.stroke();
  }
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = mapa.wrapT = T.MirroredRepeatWrapping;
  mapa.anisotropy = 4;
  return new T.MeshStandardMaterial({ map: mapa, roughness: 0.88, side: T.DoubleSide });
}
