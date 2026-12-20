import type { Sonido } from '../../../sistemas/Caminero';
import type { SalidaSilbo } from '../../vozSilbo';
import { efectosDeMaqueta } from '../../muestras';
import { soplo } from '../aire';

const largo: Record<Sonido, number> = {
  salto: 0.266,
  patas: 0.071,
  vuelo: 0.236,
  canto: 0.381,
  grillo: 0.291,
  picoteo: 0.392,
  listo: 0.117,
  huida: 0.194,
  premio: 1.04,
  freno: 0.128,
};
const { sin, PI, min, max, exp, cos } = Math;

/** El roce de las patas queda por debajo de las llamadas. Los dos
 * golpes de pico se contestan con una tercera mayor. */
export function nota(c: AudioContext, evento: Sonido) {
  if (evento === 'canto') return soplo(c, true);
  const duracion = largo[evento],
    n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * duracion), n),
    a = b.getChannelData(0);
  let bajo = 0,
    medio = 0,
    semilla = 369487,
    fase = 0;
  const a1 = 1 - exp(-1431 / n),
    a2 = 1 - exp(-14036 / n);
  for (let i = 0; i < a.length; i++) {
    semilla = (Math.imul(1664525, semilla) + 1013904223) | 0;
    const r = semilla / 2147483648;
    bajo += (r - bajo) * a1;
    medio += (r - medio) * a2;
    const t = i / n,
      f = t / duracion,
      roce = medio - bajo;
    let v = 0;
    if (evento === 'patas' || evento === 'freno' || evento === 'huida') {
      const golpe = evento === 'patas' ? 0.058 : 0.126;
      v = golpe * roce * exp(-5 * f);
      if (evento === 'huida') v += 0.111 * roce * sin(PI * f) ** 2;
      if (evento === 'freno') v += 0.062 * sin(PI * 2 * t * 164) * exp(-6 * f);
    } else if (evento === 'salto' || evento === 'vuelo') {
      const alto = evento === 'vuelo';
      fase += (2 * PI * (alto ? 1940 + 1490 * f : 376 + 534 * f)) / n;
      v = sin(PI * f) ** 2 * (roce * 0.128 * (0.75 + 0.17 * cos(39 * f)) + sin(fase) * (alto ? 0.019 : 0.047));
    } else if (evento === 'grillo') {
      fase += (2 * PI * (3648 + 173 * sin(t * 16.611))) / n;
      v = 0.039 * sin(fase) * max(0, sin(6 * PI * f)) ** 2;
    } else if (evento === 'premio') {
      for (const [k, hz] of [392, 494, 587, 784, 1175].entries()) {
        const u = t - 0.09 * k;
        if (u > 0) v += 0.133 * min(1, u * 176) * sin(2 * PI * hz * u) * exp(-6.14 * u);
      }
    } else if (evento === 'picoteo') {
      v = 0.17 * roce * exp(-83 * t) + 0.104 * sin(PI * 2 * t * 659.25) * exp(-14 * t);
      const u = t - 0.083;
      if (u > 0) v += 0.094 * sin(PI * 2 * u * 830.61) * exp(-11 * u);
    } else v = 0.062 * sin(PI * 2 * 986 * t) * exp(-5 * f);
    a[i] = v * max(0, min(1, t * 339, (duracion - t) * 116));
  }
  return b;
}

export const sonidosCaminero = (bus?: () => SalidaSilbo | undefined) => efectosDeMaqueta(nota, bus);
