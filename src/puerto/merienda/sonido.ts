import type { SonidoMerienda } from '../../sistemas/Merienda';
import { efectosDeMaqueta } from '../muestras';
import type { SalidaSilbo } from '../vozSilbo';

const notas: Record<SonidoMerienda, number[]> = {
  empezar: [392, 523],
  cambio: [],
  borde: [181, 133],
  centro: [659],
  sostener: [440, 659],
  llegar: [523, 587, 784],
  regalo: [392, 523, 659, 784, 880, 1047],
};
/** La madera al tocar un tope, el papel que cruje y una melodía
 * corta al recoger la caja. Toda la mezcla sale por el bus del paseo. */
export function muestraMerienda(c: AudioContext, evento: SonidoMerienda) {
  const n = c.sampleRate;
  const lista = notas[evento];
  const duracion = 0.42 + 0.126 * lista.length;
  const b = c.createBuffer(1, Math.ceil(n * duracion), n);
  const datos = b.getChannelData(0);
  let semilla = 87,
    son = 0;
  const { PI, sin, cos, min, exp } = Math;
  for (let i = 0; i < datos.length; i++) {
    const t = i / n;
    let v = 0;
    if (evento === 'cambio' || evento === 'regalo') {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      const crujir = (2 * semilla) / 4294967296 - 1;
      son += (crujir - son) * 0.081;
      v = 0.173 * son * (0.56 + 0.431 * cos(52 * t)) * exp(-102 * (t - 0.183) ** 2);
    }
    for (let q = 0; q < lista.length; q++) {
      const d = t - 0.118 * q;
      if (d <= 0) continue;
      const fase = d * 2 * PI * lista[q];
      const tope = evento === 'borde';
      const arm = tope ? sin(fase * 2.452) * 0.551 : sin(fase * 2.005) * 0.281 + sin(fase * 3.015) * 0.111;
      v += 0.089 * (sin(fase) + arm) * min(1, d * 518) * exp(-d * (tope ? 25.168 : 8.61));
    }
    datos[i] = v * min(1, t * 411, (datos.length - 1 - i) / (0.046 * n));
  }
  return b;
}
export const sonidosMerienda = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(muestraMerienda, salida);
