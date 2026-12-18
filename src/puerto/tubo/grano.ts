import * as T from 'three';

/** Grano de la roca. El ruido periódico pasa sin costuras del suelo
 * al fondo de la galería. Los poros oscuros también hacen de relieve. */
export function grano(azar: () => number) {
  const n = 256, data = new Uint8Array(n * n * 4);
  const polvo = new Float32Array(n * n);
  for (let k = 4; k <= n; k *= 2) {
    const puntos = Float32Array.from({ length: k * k }, () => azar() - 0.5);
    const brillo = 0.301 + 0.054 * Math.log2(k);
    for (let i = 0; i < polvo.length; i++) {
      const fx = i % n * k / n, fy = Math.floor(i / n) * k / n;
      const x = Math.floor(fx), y = Math.floor(fy);
      const u = fx - x, v = fy - y;
      const x2 = (x + 1) % k, y2 = (y + 1) % k;
      const a = puntos[x + k * y] * (1 - u) + puntos[x2 + k * y] * u;
      const b = puntos[x + k * y2] * (1 - u) + puntos[x2 + k * y2] * u;
      polvo[i] += (a + (b - a) * v) * brillo;
    }
  }
  for (let i = 0; i < polvo.length; i++) {
    const v = polvo[i], c = Math.max(26, Math.min(255, 195 + 99 * v - (v < -0.418 ? 45 : 0)));
    data[4 * i] = c;
    data[4 * i + 1] = Math.min(255, c * 1.014);
    data[4 * i + 2] = Math.min(255, c * 1.035);
    data[4 * i + 3] = 255;
  }
  const mapa = new T.DataTexture(data, n, n);
  mapa.wrapS = mapa.wrapT = T.RepeatWrapping;
  mapa.generateMipmaps = true;
  mapa.magFilter = T.LinearFilter;
  mapa.minFilter = T.LinearMipmapLinearFilter;
  mapa.needsUpdate = true;
  return mapa;
}
