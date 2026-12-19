import * as T from 'three';
import type { Taller } from '../maqueta';

/** Franja circular pintada para el interior de la isla. Las líneas de
 * cumbre casan en los extremos incluso al dar una vuelta completa. */
export function horizonteTeror() {
  const b = document.createElement('canvas');
  b.width = 2048;
  b.height = 512;
  const c = b.getContext('2d')!;
  const cielo = c.createLinearGradient(0, 0, 0, 426);
  cielo.addColorStop(0, '#4f9fd8');
  cielo.addColorStop(0.34, '#88c9dd');
  cielo.addColorStop(0.72, '#e1e4d7');
  cielo.addColorStop(1, '#ffe0ae');
  c.fillStyle = cielo;
  c.fillRect(0, 0, 2048, 512);
  for (let n = 0; n < 11; n++) {
    const x = 98 + n * 184,
      y = 142 + 43 * Math.sin(n * 2.15);
    c.fillStyle = n % 2 ? '#fff5dc88' : '#fff9ee66';
    c.beginPath();
    for (let i = -5; i <= 5; i++) {
      const r = 14 + 7 * Math.cos(0.555 * i) + 6 * Math.sin(i * 1.164 + n);
      c.moveTo(x + 13 * i + 37, y - r);
      c.ellipse(x + i * 13, y - r, 37, r, 0, 0, Math.PI * 2);
    }
    c.fill();
  }
  for (let fila = 0; fila < 4; fila++) {
    const color = ['#87a5ae', '#6e9794', '#588672', '#417457'][fila];
    const ladera = ['#b0bdab', '#92b291', '#89a96b', '#749350'][fila];
    const cota = (x: number) => {
      const a = (x * Math.PI) / 1024;
      return (
        233 +
        59 * fila +
        43 * Math.sin(5 * a + 2 * fila) +
        19 * Math.sin(9 * a + fila) +
        10 * Math.sin(18 * a + fila) +
        4 * Math.cos(37 * a)
      );
    };
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 512);
    for (let x = 0; x <= 2048; x += 4) c.lineTo(x, cota(x));
    c.lineTo(2048, 512);
    c.fill();
    // Lomas al sol, barranqueras y bancales claros entre las manchas de monte.
    for (let x = 0; x < 2048; x += 64) {
      const y = cota(x);
      c.fillStyle = ladera;
      c.beginPath();
      c.moveTo(x, y);
      for (let u = 4; u <= 56; u += 4) c.lineTo(x + u, cota(x + u));
      c.lineTo(x + 37, cota(x + 37) + 51);
      c.lineTo(x, cota(x) + 88);
      c.fill();
      if (fila > 0 && x % 192 !== 0) {
        c.lineWidth = 2;
        c.strokeStyle = fila === 3 ? '#acb15f' : '#b8bf89';
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.moveTo(x + 3, y + 25 + i * 8);
          c.lineTo(x + 29, cota(x + 29) + 20 + i * 8);
          c.stroke();
        }
      }
    }
    if (!fila) continue;
    for (let i = 0; i < 188; i++) {
      const x = 3 + ((i * 343) % 2030),
        y = cota(x) + 5 + 15 * (1 + Math.sin(i * 2.6));
      const s = 0.45 + 0.21 * fila;
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y - 7 * s, 4 * s, 13 * s, 0, 0, Math.PI * 2);
      c.fill();
      if (i % 4) continue;
      c.fillStyle = i % 3 ? '#f7d8ac' : '#f1ae72';
      c.fillRect(x + 4, y - 8 * s, 13 * s, 8 * s);
      c.fillStyle = '#b97651';
      c.fillRect(x + 3, y - 10 * s, 15 * s, 3 * s);
      c.fillStyle = color;
      c.fillRect(x + 5, y - 4 * s, 2 * s, 4 * s);
      c.fillRect(x + 4 + 7 * s, y - 5 * s, 2 * s, 3 * s);
    }
  }
  const mapa = new T.CanvasTexture(b);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = T.RepeatWrapping;
  return mapa;
}

/** Desde los huertos de la plaza hasta el barranco. La coronación de
 * cada terraza sigue la anterior para que el talud no deje ver el vacío. */
export function huertas(t: Taller) {
  const { pieza, azar } = t;
  const { caja, esfera, poste } = t.formas;
  // Unos frutales bajos justo detrás del pretil dejan el eje
  // despejado al entrar y dan una referencia al girar hacia el valle.
  for (let i = 0; i < 8; i++) {
    const x = -10.64 + i * 3.097,
      z = 17.492 + Math.cos(i * 3.169) * 0.524;
    pieza(caja, '#96804e', x, 0.031, z, 2.673, 0.044, 2.896);
    pieza(poste, '#7f593b', x, 0.652, z, 0.196, 1.28, 0.197);
    for (let k = 0; k < 6; k++) {
      const a = k * 2.4 + i;
      const u = x + 0.642 * Math.cos(a),
        v = z + 0.638 * Math.sin(a),
        y = 1.126 + (k % 2) * 0.377;
      pieza(esfera, ['#40713d', '#659a41', '#7ba242'][k % 3], u, y, v, 0.74, 0.698, 0.759);
      pieza(esfera, '#f4a235', u + 0.462 * Math.cos(a), y + 0.32, v + 0.441 * Math.sin(a), 0.128, 0.128, 0.126);
    }
  }
  const tonos = ['#77954a', '#a1b352', '#6a8646', '#9b9b41', '#8e984e'];
  for (let j = 0; j < 7; j++) {
    const z = 24.9 + 7 * j;
    for (let i = 0; i < 20; i++) {
      const x = i * 8.15 - 78,
        h = 0.47 * Math.sin(i * 0.628 + j * 0.263) + (i < 7 ? -2.76 : i < 9 ? -1.612 : 0) + j * 0.704;
      const alto = h + 5;
      pieza(caja, tonos[(13 * i + 2 * j) % 5], x, h - alto / 2, z, 8.158, alto, 7.011);
      pieza(caja, '#777260', x, h - 0.448, z - 3.42, 8.11, 1.013, 0.248);
      if (azar() < 0.333) {
        for (let k = 0; k < 4; k++)
          pieza(caja, k % 2 ? '#ddb969' : '#bda862', x, h + 0.044, z + k * 1.147 - 2.013, 7.621, 0.074, 0.874);
      } else if (azar() < 0.656) {
        for (let k = 0; k < 3; k++) {
          const a = x - 2.393 + azar() * 4.786,
            b = z - 1.947 + azar() * 4.073,
            r = 0.996 + azar() * 0.833;
          pieza(poste, '#805740', a, h + 1.123, b, 0.257, 2.25, 0.25);
          pieza(esfera, k % 2 ? '#406740' : '#508244', a, h + 1.944, b, r, 1.286, r);
          pieza(esfera, k % 2 ? '#6a953e' : '#8fa543', a - 0.296, h + 2.436, b + 0.234, 0.774 * r, 0.886, 0.785 * r);
        }
      } else {
        const color = i % 3 ? '#fff1c9' : '#efb476';
        pieza(caja, color, x, h + 1.27, z, 4.963, 2.568, 3.588);
        for (const s of [-1, 1])
          pieza(caja, s > 0 ? '#b85336' : '#d97947', x, h + 2.774, z + s * 0.934, 5.23, 0.155, 2.14, s * 0.334);
        for (let k = -1; k <= 1; k++)
          pieza(caja, '#45544b', x + 1.443 * k, h + (k ? 1.357 : 0.891), z - 1.808, 0.664, k ? 0.877 : 1.858, 0.088);
      }
    }
  }
  // Separar el último solar del campo de cultivo.
  for (const [x0, x1, z0, h] of [
    [-80, -32, 16.18, -3],
    [-32, -22, 16.583, -3],
    [44, 76, 15.148, 0],
  ]) {
    const len = x1 - x0;
    pieza(caja, '#79934a', x0 + len / 2, h - 0.056, (z0 + 21.53) / 2, len, 0.158, 21.53 - z0);
    for (let i = 0; i < len - 3; i += 3.368) {
      const x = x0 + i + 1.312;
      pieza(esfera, i % 6 < 3 ? '#54753d' : '#7c944c', x, h + 0.769, z0 + 1.583 + azar(), 1.873, 1.188, 1.89);
    }
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++)
      pieza(esfera, i % 2 ? '#4b7843' : '#739455', s * (83 + azar() * 4), -5, i * 11 - 42, 14, 9 + azar() * 2, 14);
}
