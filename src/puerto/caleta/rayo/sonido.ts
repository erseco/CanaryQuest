import type { TonoRayo } from '../../../sistemas/RayoDeLaCaleta';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';

export const BRILLOS = ['luz', 'eco', 'alto', 'cerca', 'sol'] as const;
type Marca = TonoRayo | (typeof BRILLOS)[number];
const notas: Record<Marca, number[]> = {
  paso: [114],
  salto: [349.23],
  salpicar: [196, 329.63],
  metal: [263, 1053],
  sombra: [293.66, 220],
  luz: [523.25],
  eco: [659.26],
  alto: [784],
  cerca: [987.77],
  sol: [1174.66],
  concha: [392, 523.25, 659.26, 784, 1046.5],
  ventana: [329.63, 493.88, 587.33, 880, 1174.66, 987.77],
};
const { sin, PI, min, max, exp } = Math;
export function muestraRayo(c: AudioContext, clave: Marca) {
  const arenilla = clave === 'salpicar' || clave === 'paso' || clave === 'metal';
  const corta = clave === 'paso' || clave === 'luz' || clave === 'salto';
  const acorde = notas[clave],
    separacion = arenilla ? 0.043 : 0.089;
  const segundos = (acorde.length - 1) * separacion + (corta ? 0.215 : arenilla ? 0.291 : 0.708);
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * segundos), c.sampleRate);
  const d = b.getChannelData(0);
  let grano = 0,
    n = 263;
  for (let i = 0; i < d.length; i++) {
    const t = i / c.sampleRate;
    let v = 0;
    if (arenilla) {
      n = (n * 48271) % 2147483647;
      grano += (n / 1073741824 - 1 - grano) * min(1, (clave === 'paso' ? 3761 : 9863) / c.sampleRate);
      v += grano * 0.19 * exp(-t * (clave === 'salpicar' ? 11 : 36));
    }
    for (const [k, hz] of acorde.entries()) {
      const u = t - k * separacion;
      if (u <= 0) continue;
      const a = 2 * PI * hz * (u + (clave === 'salto' ? u * u * 1.829 : clave === 'paso' ? -0.77 * u * u : 0));
      const tono = sin(a) + 0.21 * sin(a * 2.514) + 0.16 * sin(a * 3.018);
      v += 0.075 * tono * min(1, u * 361) * exp(-u * (clave === 'paso' ? 31 : arenilla || corta ? 12 : 5.74));
    }
    d[i] = v * min(1, t * 308, max(0, 68 * (segundos - t)));
  }
  return b;
}
export const oleaje = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(muestraRayo, salida);
