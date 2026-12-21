import type { VozVuelo } from '../../../sistemas/VueloBonanza';
import type { SalidaSilbo } from '../../vozSilbo';
import { efectosDeMaqueta } from '../../muestras';
import { muestra } from '../sonido';

const { sin, PI, min, max, exp } = Math;
const motivos = {
  cernido: [660, 880],
  pliegue: [329.63, 246.94],
  roce: [],
  arco: [440, 659.26, 880],
  pluma: [440, 554.37, 659.26, 880, 1108.73, 1318.51],
};

export function timbre(c: AudioContext, voz: VozVuelo) {
  if (voz === 'chapuzon' || voz === 'presa') return muestra(c, voz === 'presa' ? 'grito' : 'entrada');
  const notas = motivos[voz],
    metal = voz === 'pluma',
    viento = voz === 'roce' || voz === 'pliegue';
  const h = c.sampleRate;
  const duracion = metal ? 1.95 : viento ? 0.634 : 0.927;
  const b = c.createBuffer(1, Math.ceil(h * duracion), h),
    v = b.getChannelData(0);
  let semilla = 311,
    aire = 0,
    grave = 0;
  for (let i = 0; i < v.length; i++) {
    const t = i / h;
    let a = 0;
    for (let n = 0; n < notas.length; n++) {
      const u = t - (metal ? 0.147 : 0.104) * n;
      if (u < 0) continue;
      const f = 2 * PI * u * notas[n];
      a +=
        min(1, u * 227) * exp(-u * (metal ? 4.537 : 8.241)) * (0.145 * sin(f) + 0.043 * sin(f * 2.013) * exp(-u * 8));
    }
    if (viento) {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      aire += (semilla / 2147483648 - 1 - aire) * min(1, (3463 - 2647 * t) / h);
      grave += (aire - grave) * min(1, 621 / h);
      a += (aire - grave) * 0.294 * sin((PI * t) / duracion) ** 2;
    }
    v[i] = a * min(1, t * 424, max(0, (duracion - t) * 43));
  }
  return b;
}
export const sonidosDelVuelo = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(timbre, salida);
