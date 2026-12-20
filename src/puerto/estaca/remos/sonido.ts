import type { SonDelMar } from '../../../sistemas/LanchaCaletera';
import type { SalidaSilbo } from '../../vozSilbo';
import { efectosDeMaqueta } from '../../muestras';
const { exp, sin, PI, min, max } = Math;
const duraciones = {
  remo: 0.579,
  espuma: 0.712,
  acercar: 0.683,
  cabo: 0.476,
  fallo: 0.683,
  rodillo: 1.021,
  carga: 0.964,
  sirena: 2.127,
  maquina: 0.23,
};
type Son = SonDelMar | 'maquina';
/** Dos capas de ruido filtrado siguen la entrada y la salida de la pala.
 * La sirena de la maqueta es un acorde original con una cola de vapor. */
export function muestraDeBordo(c: AudioContext, evento: Son) {
  const f = c.sampleRate,
    d = duraciones[evento];
  const b = c.createBuffer(1, Math.ceil(f * d), f),
    v = b.getChannelData(0);
  let semilla = 733,
    mar = 0,
    viento = 0;
  const campana = (t: number, hz: number) =>
    t < 0 ? 0 : exp(-5.177 * t) * min(1, t * 187) * (sin(t * 2 * PI * hz) + 0.36 * sin(t * 4.371 * PI * hz));
  for (let k = 0; k < v.length; k++) {
    const t = k / f;
    semilla = (semilla * 48271) % 2147483647;
    const blanco = semilla / 1073741824 - 1;
    mar += (blanco - mar) * min(1, 3761 / f);
    viento += (blanco - viento) * min(1, 17344 / f);
    const silbido = viento - mar;
    let a = 0;
    switch (evento) {
      case 'remo':
      case 'espuma': {
        const extra = evento === 'espuma';
        const ola = exp(-106 * (t - 0.183) ** 2) + 0.37 * exp(-291 * (t - 0.433) ** 2);
        const madera = sin(2 * PI * (187 * t - 31 * t * t)) * exp(-27 * t);
        a = (extra ? 0.82 : 0.421) * (mar + 0.239 * silbido) * ola + 0.065 * madera;
        if (extra) a += 0.106 * campana(t, 135);
        break;
      }
      case 'acercar':
        a = 0.089 * (campana(t, 587.33) + campana(t - 0.151, 880));
        break;
      case 'cabo':
        a = (0.213 * silbido + 0.045 * sin(2 * PI * (216 - 101 * t) * t)) * exp(-66 * (t - 0.213) ** 2);
        break;
      case 'fallo':
        a = 0.093 * (campana(t, 294) + campana(t - 0.22, 196)) + 0.163 * mar * exp(-68 * (t - 0.216) ** 2);
        break;
      case 'rodillo':
      case 'maquina': {
        const golpe = t % 0.158;
        a = (0.077 * sin(2 * PI * golpe * 164) + 0.366 * mar) * exp(-37 * golpe);
        if (evento === 'rodillo') a += 0.067 * campana(t - 0.166, 659.26);
        break;
      }
      case 'carga':
        a = 0.093 * (campana(t, 523.25) + campana(t - 0.142, 659.26) + campana(t - 0.284, 783.99));
        break;
      case 'sirena': {
        const u = 2 * PI * (195.99 * t + 0.773 * (exp(-t * 18) - 1) + 0.06 * sin(t * 23));
        const pito = sin(u) + 0.59 * sin(1.505 * u) + 0.319 * sin(2.003 * u) + 0.212 * sin(2.989 * u);
        a =
          0.071 * pito * min(1, t * 7.44) * exp(-4.522 * max(0, t - 1.043)) +
          0.157 * silbido * exp(-4.336 * (t - 0.59) ** 2);
        break;
      }
    }
    v[k] = a * min(1, t * 142, max(0, (d - t) * 29));
  }
  return b;
}
export const sonidosABordo = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(muestraDeBordo, salida);
