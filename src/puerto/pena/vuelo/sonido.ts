import type { SonidoAire } from '../../../sistemas/VueloCernicalo';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
const { exp, sin, min, max, PI } = Math;
const melodias: Record<SonidoAire, number[]> = {
  salto: [],
  freno: [],
  centro: [494],
  primera: [659],
  segunda: [831],
  hallazgo: [659, 988, 1318],
  premio: [494, 659, 740, 988, 1109, 1318],
};
/** Dos ráfagas al salir y al extender las alas. Las notas de la
 * observación ascienden por tercios para poder seguirla de oído. */
export function muestraVuelo(c: AudioContext, evento: SonidoAire) {
  const viento = evento === 'salto' || evento === 'freno';
  const largo = evento === 'premio' ? 1.393 : evento === 'hallazgo' ? 0.918 : viento ? 0.729 : 0.466;
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * largo), n);
  const a = b.getChannelData(0);
  let r = 0,
    semilla = 431;
  for (let i = 0; i < a.length; i++) {
    const t = i / n;
    let v = 0;
    if (viento) {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      const p = evento === 'salto' ? t : largo - t;
      r += (semilla / 2147483648 - 1 - r) * (0.042 + 0.131 * p);
      v = 0.349 * r * (exp(-87 * (p - 0.198) ** 2) + 0.639 * exp(-137 * (p - 0.433) ** 2));
    } else {
      for (const [k, hz] of melodias[evento].entries()) {
        const d = t - k * 0.124;
        if (d <= 0) continue;
        const f = d * 2 * PI * hz;
        v += 0.077 * (sin(f) + 0.19 * sin(f * 2.007) + 0.137 * sin(f * 1.482)) * min(1, d * 161) * exp(-6.48 * d);
      }
    }
    a[i] = v * min(1, t * 118, max(0, (largo - t) * 66));
  }
  return b;
}
export const sonidosAire = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(muestraVuelo, salida);
