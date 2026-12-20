import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
import type { SonAguada } from '../../../sistemas/Aguadas';
const { PI, exp, sin, min, max } = Math;
const tiempos: Record<SonAguada, number> = {
  paso: 0.082,
  plantar: 0.226,
  recoger: 0.212,
  seco: 0.144,
  canal: 0.628,
  lluvia: 1.885,
};

/** Una pisada corta en el jable, barro hueco y el goteo del brocal.
 * Al abrirse los canales, las gotas se superponen a la lluvia. */
function muestra(ctx: AudioContext, son: SonAguada) {
  const d = tiempos[son],
    hz = ctx.sampleRate;
  const b = ctx.createBuffer(1, Math.ceil(hz * d), hz);
  const data = b.getChannelData(0);
  let semilla = 733,
    medio = 0,
    grave = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / hz;
    semilla = (semilla * 16807) % 2147483647;
    const blanco = semilla / 1073741824 - 1;
    medio += (blanco - medio) * (1 - exp(-15600 / hz));
    grave += (medio - grave) * (1 - exp(-1352 / hz));
    const grano = medio - grave;
    let y: number;
    if (son === 'paso') y = 0.16 * grano * exp(-34 * t);
    else if (son === 'seco') y = 0.125 * sin(2 * PI * 186 * t) * exp(-25 * t) + 0.112 * grave * exp(-20 * t);
    else if (son === 'plantar' || son === 'recoger') {
      const a = son === 'plantar' ? 188 : 287;
      const fase = 2 * PI * t * (a + (son === 'plantar' ? -141 : 393) * t);
      y = (0.181 * sin(fase) + 0.076 * sin(1.812 * fase)) * exp(-17 * t) + 0.19 * grano * exp(-25 * t);
    } else {
      y = (son === 'lluvia' ? 0.077 : 0.052) * grano * min(1, t * 3.4, 1.53 * (1 - t / d));
      const gotas = son === 'lluvia' ? 10 : 3;
      for (let n = 0; n < gotas; n++) {
        const u = t - 0.146 * n - 0.033 * sin(n * 4.771);
        if (u < 0 || u > 0.323) continue;
        const f = 392 * 2 ** ([0, 4, 7, 9, 12, 7, 9, 14, 12, 19][n] / 12);
        const tono = 2 * PI * u * (f - 119 * exp(-22 * u));
        y += (0.147 * sin(tono) + 0.053 * sin(2.013 * tono)) * min(1, u * 412) * exp(-15 * u);
      }
    }
    data[i] = y * max(0, min(1, t * 434, (d - t) * 106));
  }
  return b;
}
export function sonidosAguada(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestra, salida);
}
