import type { SonCesto } from '../../../sistemas/Cesteria';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';

const { PI, sin, min, max, exp } = Math;
const larga: Record<SonCesto, number> = {
  alto: 0.191,
  bajo: 0.222,
  suelta: 0.241,
  cruje: 0.689,
  tira: 0.339,
  dobla: 0.225,
  lazo: 0.137,
  fin: 1.291,
};

/** Golpe de vara en la mesa, roce de haces y chasquido al remeter la punta. */
function muestra(ctx: AudioContext, son: SonCesto) {
  const hz = ctx.sampleRate,
    d = larga[son];
  const b = ctx.createBuffer(1, Math.ceil(hz * d), hz);
  const x = b.getChannelData(0);
  let semilla = 713,
    agudo = 0,
    bajo = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / hz;
    semilla = (semilla * 16807) % 2147483647;
    agudo += (semilla / 1073741824 - 1 - agudo) * (1 - exp(-13922 / hz));
    bajo += (agudo - bajo) * (1 - exp(-3083 / hz));
    const fibra = agudo - bajo;
    let v = 0;
    if (son === 'fin') {
      for (const [k, n] of [0, 5, 9, 12, 17].entries()) {
        const s = t - k * 0.123;
        if (s < 0) break;
        const fase = 2 * PI * s * 293.66 * 2 ** (n / 12);
        v += (0.146 * sin(fase) + 0.055 * sin(2.017 * fase)) * exp(-7.12 * s) * min(1, s * 312);
      }
    } else if (son === 'cruje' || son === 'tira') {
      const u = t / d;
      v = 0.19 * fibra * (0.718 + 0.262 * sin(2 * PI * (11.46 + 3 * u) * u)) * sin(PI * u);
      const chasquido = (u * 5.25) % 1;
      v += exp(-12 * chasquido) * (0.171 * bajo + 0.045 * sin(t * 2 * PI * (181 + 121 * u)));
    } else {
      const f = son === 'alto' ? 442 : son === 'bajo' ? 294 : son === 'suelta' ? 226 : son === 'dobla' ? 587 : 698;
      const a = 2 * PI * t * (f - (son === 'suelta' ? 343 : 46) * t);
      v = 0.17 * exp(-21 * t) * (sin(a) + 0.343 * sin(1.913 * a)) + 0.175 * fibra * exp(-33 * t);
    }
    x[i] = v * max(0, min(1, t * 710, (d - t) * 107));
  }
  return b;
}
export function sonidosCesto(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestra, salida);
}
