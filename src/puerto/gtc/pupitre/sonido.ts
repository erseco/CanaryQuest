import type { Destello } from '../../../sistemas/EstrellaGuia';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';

const { min, max, exp, sin, PI } = Math;
const notas: Record<Destello, number[]> = {
  giro: [294, 440],
  aviso: [330, 277],
  dentro: [784],
  fuera: [466],
  primero: [392, 587],
  segundo: [494, 740],
  tercero: [587, 880],
  cielo: [392, 494, 587, 740, 880, 1175],
};
/** Los tres golpes del mecanismo forman un acorde. La aparición de la
 * imagen lo repite en arpegio. El aviso es más corto y desciende. */
export function cristal(c: AudioContext, evento: Destello) {
  const hz = notas[evento];
  const corto = evento === 'dentro' || evento === 'fuera' || evento === 'aviso';
  const largo = evento === 'cielo';
  const duracion = largo ? 1.372 : corto ? 0.202 : 0.543;
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * duracion), n);
  const a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) {
    const t = i / n;
    let v = 0;
    for (let k = 0; k < hz.length; k++) {
      const dt = t - k * (largo ? 0.114 : 0.072);
      if (dt <= 0) continue;
      const f = dt * 2 * PI * hz[k];
      const cuenco = sin(f) + 0.318 * sin(f * 2.013) * exp(-17 * dt) + 0.172 * sin(f * 3.93) * exp(-41 * dt);
      v += cuenco * min(1, dt * 271) * exp(-(corto ? 21 : largo ? 5.064 : 8.39) * dt);
    }
    const clic = largo || corto ? 0 : 0.054 * sin(t * 32500) * exp(-238 * t);
    a[i] = (clic + v * (corto ? 0.054 : 0.104)) * max(0, min(1, (duracion - t) * 67));
  }
  return b;
}
export const sonidosGtc = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(cristal, salida);
