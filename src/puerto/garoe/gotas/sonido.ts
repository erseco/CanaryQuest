import type { NotaNube } from '../../../sistemas/GotaDeNiebla';
import type { SalidaSilbo } from '../../vozSilbo';
import { efectosDeMaqueta } from '../../muestras';
const { exp, sin, max, min, PI } = Math;
const segundos = {
  salto: 0.353,
  suelo: 0.385,
  perla: 0.721,
  barrera: 0.249,
  abrir: 1.168,
  viaje: 0.623,
  brote: 0.534,
  lluvia: 2.473,
  salida: 1.361,
  final: 1.975,
};
export function eco(c: AudioContext, nota: NotaNube) {
  const f = c.sampleRate,
    d = segundos[nota];
  const b = c.createBuffer(1, Math.ceil(f * d), f),
    v = b.getChannelData(0);
  let k = 477,
    agua = 0;
  const gota = (t: number, a: number, h = 0) => {
    if (t < 0) return 0;
    const fase = 2 * PI * (a * t + h * (t - (1 - exp(-t * 18)) / 18));
    return min(1, t * 219) * exp(-t * 9.38) * (sin(fase) + 0.324 * sin(2.013 * fase));
  };
  for (let i = 0; i < v.length; i++) {
    k = (k * 48271) % 2147483647;
    const ruido = k / 1073741824 - 1;
    agua += (ruido - agua) * min(1, 9871 / f);
    const t = i / f;
    let a = 0;
    switch (nota) {
      case 'salto':
        a = 0.098 * gota(t, 349, 274);
        break;
      case 'suelo':
        a = 0.089 * gota(t, 283, -146) + 0.172 * agua * exp(-t * 22);
        break;
      case 'barrera':
        a = 0.081 * gota(t, 147, -35);
        break;
      case 'perla':
        a = 0.119 * (gota(t, 659, 16) + 0.69 * gota(t - 0.061, 988, 16));
        break;
      case 'abrir':
        a = 0.111 * (gota(t - 0.173, 783) + gota(t - 0.379, 987) + gota(t - 0.546, 1175));
        break;
      case 'viaje':
        a =
          0.101 * (gota(t, 523, -261) + gota(t - 0.124, 391, -167) + gota(t - 0.292, 262, -98)) +
          0.138 * agua * exp(-t * 4.57);
        break;
      case 'brote':
        a = 0.121 * (gota(t, 262, 276) + 0.411 * gota(t - 0.084, 784, 155));
        break;
      case 'lluvia':
        a =
          (0.283 * agua + 0.086 * ruido) * sin((t * PI) / d) ** 2 +
          0.111 * (gota(t, 0.76 * 659, 98) + gota(t - 0.591, 440, 187) + gota(t - 1.397, 494, 118));
        break;
      case 'salida':
      case 'final':
        a = 0.106 * (gota(t, 392) + gota(t - 0.203, 493) + gota(t - 0.419, 587));
        if (nota === 'final') a += 0.097 * (gota(t - 0.74, 659) + gota(t - 0.819, 987) + gota(t - 1.02, 1318));
        break;
    }
    v[i] = a * min(1, t * 235, max(0, (d - t) * 29));
  }
  return b;
}
export const sonidosDeAgua = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(eco, salida);
