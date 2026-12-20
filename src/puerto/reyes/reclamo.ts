import type { Taller } from '../maqueta';
import { garganta, VUELO_LENTO } from '../../sistemas/Tabobo';

/** Cuatro notas de síntesis. La misma envolvente dirige los dos
 * maxilares y el pecho del ave. A cámara lenta se ensancha el pulso
 * sin bajar la frecuencia de la nota. */
export function reclamo(c: AudioContext, lento = false) {
  const n = c.sampleRate,
    velocidad = lento ? VUELO_LENTO : 1;
  const b = c.createBuffer(1, Math.ceil((n * 0.819) / velocidad), n);
  const a = b.getChannelData(0);
  let fase = 0;
  for (let i = 0; i < a.length; i++) {
    const t = (velocidad * i) / n,
      u = (t % 0.211) / 0.158;
    const f = 539 + 23 * Math.sin(Math.PI * (u + 0.067)) - 67 * u - 9 * Math.floor(t / 0.211);
    fase += (2 * Math.PI * f) / n;
    a[i] = garganta(t) * (0.082 * Math.sin(fase) + 0.007 * Math.sin(2 * fase) + 0.002 * Math.sin(3 * fase));
  }
  return b;
}

export function voz(audio: Taller['audio']) {
  const notas: AudioBuffer[] = [];
  let fuente: AudioBufferSourceNode | undefined,
    ritmo = false;
  function callar() {
    if (!fuente) return;
    fuente.onended = null;
    fuente.stop();
    fuente.disconnect();
    fuente = undefined;
  }
  function cantar(t: number, lento: boolean) {
    if (t < 0 || t >= 0.791) return callar();
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running' || (typeof document !== 'undefined' && document.hidden))
      return callar();
    if (fuente && ritmo === lento) return;
    callar();
    ritmo = lento;
    const s = (fuente = salida.context.createBufferSource());
    s.buffer = notas[Number(lento)] ??= reclamo(salida.context, lento);
    s.connect(salida.destination);
    s.onended = () => {
      s.disconnect();
      if (fuente === s) fuente = undefined;
    };
    s.start(0, t / (lento ? VUELO_LENTO : 1));
  }
  return { callar, cantar };
}
