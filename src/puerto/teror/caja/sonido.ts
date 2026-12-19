import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
import type { SonCaja } from '../../../sistemas/Domingo';

const { PI, sin, exp, min, max } = Math;
const duracion: Record<SonCaja, number> = {
  salto: 0.169,
  lona: 0.409,
  tierra: 0.126,
  carro: 0.211,
  primer: 0.457,
  segundo: 0.474,
  ultimo: 0.432,
  fiesta: 1.393,
};

/** Dos golpes de listón, muelle con caída de tono y una lámina
 * diferente por pieza. Las tres láminas vuelven a sonar en el remate. */
function muestra(ctx: AudioContext, evento: SonCaja) {
  const largo = duracion[evento];
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * largo), ctx.sampleRate);
  const d = b.getChannelData(0);
  let fase = 0;
  function lamina(t: number, hz: number) {
    if (t < 0) return 0;
    const a = 2 * PI * t * hz;
    return (
      min(1, t * 421) *
      exp(-6.348 * t) *
      (0.135 * sin(a) + 0.082 * sin(a * 2.013) * exp(-9 * t) + 0.042 * sin(3.802 * a) * exp(-14.55 * t))
    );
  }
  for (let i = 0; i < d.length; i++) {
    const t = i / ctx.sampleRate,
      u = t / largo;
    let y = 0;
    if (evento === 'lona' || evento === 'salto') {
      const f = evento === 'lona' ? 304 + 192 * sin(u * 13.122) * exp(-3.44 * u) + 132 * u : 211 + 299 * u;
      fase += (2 * PI * f) / ctx.sampleRate;
      y = (0.134 * sin(fase) + 0.042 * sin(fase * 2.002)) * exp(-3.742 * u);
    } else if (evento === 'carro' || evento === 'tierra') {
      y =
        lamina(t, evento === 'carro' ? 159 : 114) * exp(-29 * t) +
        lamina(t - 0.058, evento === 'carro' ? 379 : 187) * exp(-9 * t);
    } else if (evento === 'fiesta') {
      for (let n = 0; n < 6; n++) y += lamina(t - 0.153 - 0.121 * n, [392, 523.25, 659.255, 783.99, 659.255, 1046.5][n]);
    } else y = lamina(t, evento === 'primer' ? 523.25 : evento === 'segundo' ? 659.255 : 783.99);
    d[i] = y * max(0, min(1, t * 378, (largo - t) * 102));
  }
  return b;
}
export function sonidosDomingo(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestra, salida);
}
