import type { TimbreNorte } from '../../../sistemas/RumboNorte';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';

/** Dientes de la rueda, repique al encajar y la misma quinta al resolver la carta. */
const alturas: Record<TimbreNorte, number[]> = {
  rueda: [311],
  aguja: [392],
  tramo: [587],
  sal: [330, 277],
  encaje: [440, 659],
  norte: [440, 659, 880, 988, 1319],
};
function tañido(c: AudioContext, evento: TimbreNorte) {
  const breve = evento === 'rueda',
    fin = evento === 'norte';
  const { sin, exp, PI, min } = Math;
  const notas = alturas[evento],
    hz = c.sampleRate;
  const duracion = fin ? 1.42 : breve ? 0.097 : notas.length > 1 ? 0.58 : 0.317;
  const b = c.createBuffer(1, Math.ceil(hz * duracion), hz),
    a = b.getChannelData(0);
  let semilla = 4121;
  for (let i = 0; i < notas.length; i++) {
    const inicio = Math.round(i * hz * (fin ? 0.129 : 0.091));
    for (let n = inicio; n < a.length; n++) {
      const t = (n - inicio) / hz,
        x = t * 2 * PI * notas[i];
      semilla = (Math.imul(1664525, semilla) + 1013904223) | 0;
      const golpe = (semilla / 2147483648) * exp(-364 * t) * (breve ? 0.093 : 0.047);
      const metal =
        (0.13 * sin(x) + 0.041 * sin(x * 2.013) + 0.019 * sin(x * 2.91)) * exp(-t * (fin ? 6.6 : breve ? 62 : 14));
      a[n] += (metal + golpe) * min(1, t * 940, ((a.length - n) / hz) * 41);
    }
  }
  return b;
}
export function timbresNorte(bus?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(tañido, bus);
}
