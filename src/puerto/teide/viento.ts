import { EXTREMOS } from '../../sistemas/Cabinas';
import type { Taller } from '../maqueta';

/** Un solo soplo filtrado. Al bajar con la cabina pierde fuerza. */
export function vientoCumbre(audio: Taller['audio']) {
  let fuente: AudioBufferSourceNode | undefined;
  let volumen: GainNode;
  let proxima = 0;
  function callar() {
    if (!fuente) return;
    fuente.stop();
    fuente.disconnect();
    volumen.disconnect();
    fuente = undefined;
  }
  function soplar(t: number, z = EXTREMOS[0]) {
    if (!audio || t < proxima) return;
    proxima = t + 0.12;
    const salida = audio();
    if (!salida) return callar();
    const { context: c, destination } = salida;
    if (!fuente) {
      const ruido = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
      const onda = ruido.getChannelData(0);
      const paso = 1 - Math.exp(-2650 / c.sampleRate);
      let aire = 0;
      for (let i = 0; i < onda.length; i++) {
        aire += (Math.random() * 2 - 1 - aire) * paso;
        onda[i] = aire * Math.min(1, i / 256, (onda.length - i) / 256);
      }
      fuente = c.createBufferSource();
      fuente.buffer = ruido;
      fuente.loop = true;
      volumen = c.createGain();
      volumen.gain.value = 0;
      fuente.connect(volumen).connect(destination);
      fuente.start();
    }
    const bajada = (z - EXTREMOS[0]) / (EXTREMOS.at(-1)! - EXTREMOS[0]);
    const rafaga = 0.082 + 0.03 * Math.sin(t * 0.87) + 0.022 * Math.sin(t * 2.12);
    volumen.gain.setTargetAtTime(rafaga * (1 - 0.83 * bajada), c.currentTime, 0.31);
  }
  return { soplar, callar };
}
