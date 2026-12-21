import type { VozRizo } from '../../sistemas/ElBajon';
import type { SalidaSilbo } from '../vozSilbo';
import { efectosDeMaqueta } from '../muestras';
const { sin, exp, PI, min, max } = Math;
const patrones: Record<VozRizo, [number, number[]]> = {
  sonda: [1.21, [713]],
  turbina: [0.918, [319, 478, 637]],
  amarre: [1.072, [185, 277, 370]],
  murion: [1.573, [220, 329, 439, 493]],
  subida: [0.95, [293, 369, 439]],
  banco: [1.58, [587, 554, 440, 739]],
  mancha: [0.672, [369, 440]],
  cola: [0.771, [440, 554]],
  mero: [1.814, [220, 330, 440, 554, 660]],
  campana: [2.186, [370, 554, 739, 831, 1108]],
  roca: [0.304, [101]],
  rumor: [0.969, [185, 247]],
};
/** Pings del juguete. El barrido de burbujas sube en cada vuelta de
 * la turbina. El retardo de la sonda se apaga en tres repeticiones. */
export function eco(c: AudioContext, tono: VozRizo) {
  const [d, notas] = patrones[tono],
    f = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(f * d), f),
    v = b.getChannelData(0);
  let semilla = 731,
    brisa = 0,
    mar = 0;
  function nota(t: number, h: number, decae: number, subida = 0) {
    if (t <= 0) return 0;
    const a = 2 * PI * h * (t + subida * t * t);
    return min(1, t * 181) * exp(-t * decae) * (sin(a) + 0.21 * sin(a * 2.013) * exp(-t * 9) + 0.084 * sin(a * 3.12));
  }
  for (let i = 0; i < v.length; i++) {
    const t = i / f;
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    brisa += (semilla / 2147483648 - 1 - brisa) * min(1, 3900 / f);
    mar += (brisa - mar) * min(1, 1225 / f);
    let a = 0;
    if (tono === 'sonda' || tono === 'roca') {
      for (let k = 0; k < 4; k++)
        a +=
          0.238 *
          exp(-k * 0.956) *
          nota(t - k * 0.218, notas[0], tono === 'roca' ? 25 : 11, tono === 'sonda' ? -0.085 : 0);
      if (tono === 'roca') a += 0.141 * mar * exp(-t * 18);
    } else {
      const paso = tono === 'campana' ? 0.217 : 0.141;
      for (let k = 0; k < notas.length; k++)
        a += 0.176 * nota(t - paso * k, notas[k], tono === 'campana' ? 4.732 : 7.123);
      if (tono === 'turbina' || tono === 'rumor') {
        for (let k = 0; k < 7; k++) a += 0.083 * nota(t - 0.081 * k, 237 + k * 98, 36, 3.892);
        a += 0.29 * mar * sin((PI * t) / d) ** 2;
      }
    }
    v[i] = a * min(1, t * 220, max(0, (d - t) * 32));
  }
  return b;
}
export const sonidosDelMar = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(eco, salida);
