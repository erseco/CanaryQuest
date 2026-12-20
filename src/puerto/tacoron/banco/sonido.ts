import type { EcoAgua } from '../../../sistemas/BancoDeGueldes';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
const { PI, sin, exp, min, max } = Math;

export const VIDRIOS = ['re', 'mi', 'fa', 'la', 'si'] as const;
type Efecto = EcoAgua | (typeof VIDRIOS)[number];
const notas: Record<Efecto, number[]> = {
  re: [587.33],
  mi: [659.26],
  fa: [739.99],
  la: [880],
  si: [987.77],
  arrancar: [293.66, 440, 587.33],
  abrir: [440, 659.26],
  juntar: [659.26, 440],
  aviso: [330, 246.94],
  corriente: [164.81, 220, 293.66],
  sumar: [659.26, 880, 1174.66],
  susto: [207.65, 185],
  alivio: [440, 493.88, 587.33, 880],
  movil: [587.33, 880, 1318.51, 1760, 1318.51, 1174.66],
};
/** Los dos intervalos de dirección opuesta distinguen las formaciones
 * al oído. El ataque breve de cada burbuja da paso al tintineo del móvil. */
export function agua(c: AudioContext, evento: Efecto) {
  const f = c.sampleRate;
  const vidrio = notas[evento].length === 1 || evento === 'movil' || evento === 'alivio',
    ola = evento === 'corriente';
  const paso = vidrio ? 0.148 : ola ? 0.167 : 0.081;
  const duracion = notas[evento].length * paso + (vidrio ? 1.125 : 0.333);
  const b = c.createBuffer(1, Math.ceil(f * duracion), f);
  const d = b.getChannelData(0);
  let semilla = 608,
    grave = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / f;
    let v = 0;
    if (ola || evento === 'susto') {
      semilla = (semilla * 48271) % 2147483647;
      grave += (semilla / 1073741824 - 1 - grave) * min(1, 8357 / f);
      v += grave * 0.214 * exp(-49 * (t - 0.183) ** 2);
    }
    for (const [k, hz] of notas[evento].entries()) {
      const u = t - k * paso;
      if (u <= 0) continue;
      const a = 2 * PI * hz * (u + (vidrio ? 0 : 0.013 * (exp(-u * 27) - 1)));
      const pulso = sin(a) + 0.234 * sin(a * (vidrio ? 2.611 : 2.037)) + 0.094 * sin(a * 3.417);
      v += pulso * min(1, u * 327) * exp(-(vidrio ? 4.774 : 12.147) * u) * 0.089;
    }
    d[i] = v * min(1, t * 161, max(0, 43 * (duracion - t)));
  }
  return b;
}
export const sonidosCalmas = (salida?: () => SalidaSilbo | undefined) => efectosDeMaqueta(agua, salida);
