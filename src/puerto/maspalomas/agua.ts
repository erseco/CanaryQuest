import { efectosDeMaqueta } from '../muestras';
import type { SalidaSilbo } from '../vozSilbo';

type Agua = 'paso' | 'pico' | 'salto';
const { min, PI, exp, sin } = Math;

/** Salpicaduras sintéticas. El roce de los dedos es más corto y leve
 * que la entrada de la punta del pico y el salto del alevín. */
function gota(c: AudioContext, gesto: Agua) {
  const paso = gesto === 'paso',
    pico = gesto === 'pico';
  const largo = paso ? 0.09 : pico ? 0.183 : 0.168;
  const b = c.createBuffer(1, Math.ceil(largo * c.sampleRate), c.sampleRate),
    d = b.getChannelData(0);
  let baja = 0,
    alta = 0,
    semilla = 9047;
  const f = paso ? 931 : pico ? 358 : 617;
  for (let i = 0; i < d.length; i++) {
    const t = i / c.sampleRate;
    semilla = (semilla * 16807) % 2147483647;
    alta += min(0.96, 24521 / c.sampleRate) * ((2 * semilla) / 2147483647 - 1 - alta);
    baja += min(0.8, 2138 / c.sampleRate) * (alta - baja);
    const ruido = (alta - baja) * exp(-t * 26);
    const burbuja = sin(2 * PI * f * t * (1 + t * 5.13)) * exp(-t * 43);
    const cola = t - 0.043;
    const eco = paso || cola < 0 ? 0 : sin(2 * PI * f * 1.35 * cola * (1 + 6.46 * cola)) * exp(-cola * 36) * min(1, 345 * cola);
    d[i] =
      (paso ? 0.06 : pico ? 0.137 : 0.093) *
      (ruido + 0.287 * burbuja + 0.242 * eco) *
      min(1, t * 632, (d.length - 1 - i) / (0.017 * c.sampleRate));
  }
  return b;
}

export function salpicaduras(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(gota, salida);
}
