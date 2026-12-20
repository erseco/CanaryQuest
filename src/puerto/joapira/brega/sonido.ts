import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
import type { SonBrega } from '../../../sistemas/Brega';

const { PI, sin, min, max, exp, abs } = Math;
const tiempo: Record<SonBrega, number> = {
  arena: 0.119,
  silbato: 0.354,
  apoyo: 0.402,
  caida: 0.448,
  manos: 0.236,
  grada: 1.398,
};

/** Roce de la arena, manos, silbato de dos tonos y palmas desacompasadas.
 * Las variaciones son repetibles y se calculan una sola vez por contexto. */
function muestra(ctx: AudioContext, e: SonBrega) {
  const largo = tiempo[e];
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * largo), ctx.sampleRate);
  const d = b.getChannelData(0);
  let semilla = 2053,
    fase = 0,
    filtro = 0,
    medio = 0;
  const aplausos = Array.from({ length: 37 }, (_, i) => 0.084 + i * 0.03 + 0.073 * sin(i * 3.149));
  for (let k = 0; k < d.length; k++) {
    const t = k / ctx.sampleRate,
      u = t / largo;
    semilla = (semilla * 16807) % 2147483647;
    const ruido = semilla / 1073741824 - 1;
    filtro += (ruido - filtro) * (1 - exp(-12587 / ctx.sampleRate));
    medio += (filtro - medio) * (1 - exp(-1677 / ctx.sampleRate));
    const arena = filtro - medio;
    let y: number;
    if (e === 'silbato') {
      fase += (2 * PI * (1493 + 47 * sin(t * 137) - 128 * exp(-34 * t))) / ctx.sampleRate;
      y = (0.061 * sin(fase) + 0.029 * sin(fase * 1.078) + 0.021 * arena) * min(1, (1 - u) * 3);
    } else if (e === 'arena') {
      y = arena * 0.176 * exp(-3 * u) + 0.033 * sin(t * 601) * exp(-5 * u);
    } else if (e === 'apoyo') {
      y = 0.153 * sin(2 * PI * 440 * t) * exp(-10 * t);
      if (t > 0.061) y += 0.112 * sin(2 * PI * 660 * (t - 0.061)) * exp(-11 * (t - 0.061));
    } else if (e === 'caida') {
      y = 0.191 * sin(2 * PI * t * (112 - 68 * u)) * exp(-15 * t) + 0.221 * arena * exp(-7 * t);
    } else if (e === 'manos') {
      y = (0.254 * arena + 0.15 * sin(1592 * t)) * exp(-36 * t);
    } else {
      let peso = 0;
      for (const a of aplausos) {
        const x = t - a;
        if (x >= 0 && x < 0.094) peso += exp(-46 * x) * (0.76 + 0.22 * abs(sin(a * 35)));
      }
      y = (0.183 * arena + 0.033 * sin(t * 1834)) * min(peso, 1.58);
    }
    d[k] = y * max(0, min(1, t * 245, (largo - t) * 84));
  }
  return b;
}
export function sonidosBrega(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestra, salida);
}
