import { grazna } from '../../sistemas/VueloCuervo';
import type { SalidaSilbo } from '../vozSilbo';

/** Doble reclamo grave y áspero. Diferentes duraciones y armónicos,
 * con la misma envolvente que la mandíbula y las plumas de la garganta. */
export function vozCuervo(salida?: SalidaSilbo) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const b = c.createBuffer(1, Math.ceil(1.34 * c.sampleRate), c.sampleRate),
    m = b.getChannelData(0);
  let fase = 0,
    glotis = 0,
    paso = 0;
  const { sin, PI } = Math;
  const a = 1 - Math.exp(-6226 / c.sampleRate);
  for (let i = 0; i < m.length; i++) {
    const t = i / c.sampleRate,
      s = t < 0.71 ? t : t - 0.797;
    const tono = (t < 0.71 ? 217 : 192) + 29 * sin(7.424 * s + 0.22) - 92 * s + 6.6 * sin(s * 174.63) + 8.436 * sin(s * 129.49);
    fase += (2 * PI * tono) / c.sampleRate;
    glotis +=
      (0.625 * sin(fase) + 0.513 * sin(2 * fase + 0.156) + 0.327 * sin(3 * fase) + 0.369 * sin(5 * fase + 0.641) - glotis) * a;
    const g = 0.138 * (0.646 + 0.194 * sin(89.14 * s) + 0.162 * sin(71.45 * s));
    const soplo = Math.random() - 0.5;
    paso += (soplo - paso) * a;
    m[i] = grazna(t) * g * (glotis * (1 + 0.87 * paso) + 0.641 * paso + 0.155 * sin(0.481 * fase));
  }
  const nota = c.createBufferSource();
  nota.buffer = b;
  nota.connect(destination);
  let viva = true;
  const cortar = () => {
    if (viva) {
      viva = false;
      nota.disconnect();
    }
  };
  nota.onended = cortar;
  nota.start();
  return () => {
    if (viva) {
      nota.stop();
      cortar();
    }
  };
}
