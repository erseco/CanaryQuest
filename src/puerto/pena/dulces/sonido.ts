import type { RuidoCocina } from '../../../sistemas/Quesadillas';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';

const { exp, sin, min, max, PI } = Math;
const notas: Record<RuidoCocina, number[]> = {
  trinquete: [262],
  queso: [392, 587],
  centrado: [698],
  golpe: [247, 196],
  verter: [231, 303, 391, 458],
  timbre: [784, 1175],
  prisa: [932, 932],
  rescatar: [440, 330, 247],
  caja: [392, 494, 587, 784, 988, 1175],
};
/** Carraca del molino, chasquido de la chapa, burbujas al verter
 * y timbre a dos alturas para oír el punto incluso sin mirar. */
export function muestraCocina(c: AudioContext, evento: RuidoCocina) {
  const hz = notas[evento];
  const metal = evento === 'timbre' || evento === 'prisa';
  const largo = evento === 'caja',
    agua = evento === 'verter',
    seco = evento === 'trinquete';
  const duracion = largo ? 1.41 : agua ? 0.729 : metal ? 0.637 : seco ? 0.118 : 0.469;
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * duracion), n),
    a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) {
    const t = i / n;
    let v = 0;
    for (let k = 0; k < hz.length; k++) {
      const dt = t - k * (largo ? 0.112 : metal ? 0.136 : 0.084);
      if (dt <= 0) continue;
      const f = dt * 2 * PI * hz[k] * (agua ? 1 + dt * 1.746 : 1);
      const ataque = min(1, dt * 391);
      const golpe = sin(f) + 0.242 * sin(2.037 * f) + 0.201 * sin((metal ? 3.821 : 4.22) * f) * exp(-25 * dt);
      const ruido = sin(34.15 * i) * sin(2.327 * i) * exp(-147 * dt);
      v +=
        (golpe * exp(-(largo ? 5.862 : metal ? 9.629 : seco ? 27.491 : 16.012) * dt) + (seco ? 1.216 : 0.073) * ruido) *
        ataque;
    }
    a[i] = v * (seco ? 0.051 : metal ? 0.068 : 0.089) * max(0, min(1, (duracion - t) * 73));
  }
  return b;
}
export const sonidosCocina = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(muestraCocina, salida);
