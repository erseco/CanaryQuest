import type { TonoSal } from '../../../sistemas/AguaQueSube';
import type { SalidaSilbo } from '../../vozSilbo';
import { efectosDeMaqueta } from '../../muestras';
const { exp, sin, cos, max, min, PI } = Math;
const segundos = {
  tabla: 0.263,
  impulso: 0.512,
  cobre: 0.563,
  fuera: 0.243,
  agua: 0.673,
  roce: 0.814,
  cristal: 1.027,
  cesto: 0.951,
  salina: 2.516,
  aspas: 2.752,
  brisa: 0.919,
};
export function eco(c: AudioContext, tono: TonoSal) {
  const f = c.sampleRate,
    d = segundos[tono];
  const b = c.createBuffer(1, Math.ceil(f * d), f),
    v = b.getChannelData(0);
  let k = 14927,
    aire = 0,
    ola = 0;
  // Dos resonancias de la tabla y del metal. El tono de una burbuja
  // sube al desprenderse y se apaga en pocas centésimas.
  function nota(t: number, hz: number, caida = 7, brillo = 2.012, subida = 0) {
    if (t < 0) return 0;
    const fase = 2 * PI * (hz * t + subida * (t - (1 - exp(-t * 27)) / 27));
    return min(1, t * 273) * exp(-t * caida) * (sin(fase) + 0.371 * sin(brillo * fase) * exp(-t * 6.811));
  }
  for (let i = 0; i < v.length; i++) {
    k = (k * 48271) % 2147483647;
    const ruido = k / 1073741824 - 1;
    aire += (ruido - aire) * min(1, 4179 / f);
    ola += (aire - ola) * min(1, 875 / f);
    const t = i / f;
    let a = 0;
    switch (tono) {
      case 'tabla':
        a = 0.113 * nota(t, 241, 26, 2.38, -47) + 0.238 * aire * exp(-t * 29);
        break;
      case 'impulso':
        a =
          0.092 * nota(t, 342, 11, 1.49, -179) + 0.137 * nota(t - 0.278, 135, 23, 2.754) + 0.288 * aire * exp(-t * 21);
        break;
      case 'cobre':
        a = 0.067 * (nota(t, 698, 13, 2.64) + nota(t - 0.061, 523, 9, 2.51) + nota(t - 0.094, 262, 12));
        break;
      case 'fuera':
        a = 0.093 * nota(t, 173, 17, 1.696, -66);
        break;
      case 'agua':
        a =
          0.425 * (aire - ola) * sin((PI * t) / d) ** 2 +
          0.07 * (nota(t, 287, 17, 2, 168) + nota(t - 0.182, 414, 16, 2, 283) + nota(t - 0.431, 312, 18, 2, 121));
        break;
      case 'roce':
        a =
          (ruido - aire) * 0.053 * (0.61 + 0.28 * sin(67 * t) + 0.104 * sin(963 * t)) * sin((PI * t) / d) ** 2 +
          0.055 * nota(t - 0.517, 192, 14, 2.34);
        break;
      case 'cristal':
        a = 0.064 * (nota(t, 1046, 7, 2.6) + nota(t - 0.103, 1318, 7, 2.54) + nota(t - 0.241, 1568, 8, 2.603));
        break;
      case 'cesto':
        a = 0.091 * (nota(t, 196, 26, 2.17) + nota(t - 0.124, 523) + nota(t - 0.184, 659));
        break;
      case 'salina':
        a =
          0.092 *
          (nota(t, 392) +
            nota(t - 0.138, 523) +
            nota(t - 0.292, 659) +
            nota(t - 0.497, 784) +
            nota(t - 0.831, 587) +
            nota(t - 1.071, 784) +
            nota(t - 1.219, 1046, 4) +
            nota(t - 1.283, 523, 4));
        break;
      case 'brisa':
        a = (0.218 * aire + 0.112 * ola) * sin((PI * t) / d) ** 2 * (0.863 + 0.131 * cos(57 * t));
        break;
      case 'aspas':
        a = (0.386 * aire + 0.214 * ola) * sin((PI * t) / d) ** 2 * (0.734 + 0.226 * sin(18.931 * t - 2.418 * t * t));
        a +=
          0.071 * (nota(t - 0.258, 147, 21, 2.89) + nota(t - 1.058, 176, 24, 2.657) + nota(t - 2.181, 147, 22, 2.78));
        break;
    }
    v[i] = a * min(1, t * 279, max(0, (d - t) * 29));
  }
  return b;
}
export const sonidosDeSal = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(eco, salida);
