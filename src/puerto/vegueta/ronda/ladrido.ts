import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
import type { SonCan } from '../../../sistemas/RondaCanes';
const { PI, cos, sin, exp, min, max } = Math;
const duracion: Record<SonCan, number> = {
  lumbre: 0.274,
  sombra: 0.339,
  salto: 0.41,
  bruma: 0.394,
  cerrojo: 0.466,
  puente: 0.485,
  losa: 0.115,
  pared: 0.168,
  coro: 0.863,
  fin: 1.415,
};

/** Un ladrido corto y otro más grave, con armónicos y un soplo de aire.
 * El puente responde con madera y la reja con un doble golpe metálico. */
function muestra(c: AudioContext, voz: SonCan) {
  const largo = duracion[voz],
    b = c.createBuffer(1, Math.ceil(c.sampleRate * largo), c.sampleRate),
    d = b.getChannelData(0);
  let aire = 0,
    fase = 0;
  const acorde = [293.665, 440, 587.33, 739.988, 880, 1174.66];
  function nota(t: number, f: number) {
    if (t < 0) return 0;
    const a = 2 * PI * t * f;
    return (0.123 * sin(a) + 0.045 * sin(a * 2.013) + 0.04 * sin(a * 3.13)) * exp(-7.3 * t) * min(1, 273 * t);
  }
  for (let i = 0; i < d.length; i++) {
    const t = i / c.sampleRate,
      u = t / largo,
      v = 2 * PI * t;
    aire += 0.29 * (Math.random() * 2 - 1 - aire);
    let y = 0;
    switch (voz) {
      case 'lumbre':
      case 'sombra': {
        const grave = voz === 'sombra';
        const f = (grave ? 182 : 287) * (1.23 + 0.471 * sin(PI * u * 1.623) - 0.413 * u + 0.076 * aire);
        fase += (2 * PI * f) / c.sampleRate;
        y =
          (0.11 * sin(fase) + 0.082 * sin(fase * 2) + 0.087 * sin(fase * 3.017) + 0.055 * cos(fase * 5) + 0.09 * aire) *
          min(1, t * 48) *
          exp(-9.51 * t);
        break;
      }
      case 'losa':
      case 'pared':
        y = (0.067 * sin(v * (voz === 'losa' ? 154 : 89)) + 0.123 * aire) * exp(-36.84 * t);
        if (voz === 'pared') y += nota(t - 0.062, 105);
        break;
      case 'puente':
      case 'cerrojo': {
        const f = voz === 'puente' ? 294 : 784;
        y =
          (0.217 * aire + 0.092 * sin(v * f * 0.44)) * exp(-15.84 * t) +
          nota(t - 0.07, f) +
          0.703 * nota(t - 0.138, f * 1.496);
        break;
      }
      case 'salto':
      case 'bruma':
        y = (0.053 * sin(v * (voz === 'salto' ? 207 + 134 * u : 611 - 116 * u)) + 0.162 * aire) * sin(PI * u);
        break;
      default:
        for (let k = 0; k < (voz === 'coro' ? 3 : 6); k++) y += nota(t - k * 0.115, acorde[k]);
    }
    d[i] = y * max(0, min(1, t * 271, (largo - t) * 97));
  }
  return b;
}
export function ladridos(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestra, salida);
}
