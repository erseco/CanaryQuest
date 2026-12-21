import type { Taller } from '../maqueta';
import { muestra } from '../bonanza/sonido';
import { PERIODO } from './orilla';
import { CADENAS } from './merendero';

export function bisagra(c: AudioContext) {
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * 0.418), n);
  const d = b.getChannelData(0);
  let fase = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / n,
      u = i / d.length;
    fase += (2 * Math.PI * (431 + 245 * u + 18 * Math.sin(t * 147))) / n;
    d[i] =
      0.019 *
      Math.sin(Math.PI * u) ** 2 *
      (Math.sin(fase) + 0.387 * Math.sin(fase * 2.166) + 0.26 * Math.sin(fase * 3.13));
  }
  return b;
}
export function ronda(audio: Taller['audio']) {
  const vivos = new Map<AudioBufferSourceNode, GainNode>();
  const muestras: AudioBuffer[] = [],
    turnos: number[] = [];
  function callar() {
    for (const [s, g] of vivos) {
      s.onended = null;
      s.stop();
      s.disconnect();
      g.disconnect();
    }
    vivos.clear();
  }
  function actualizar(t: number, x: number, z: number, mirada: string | undefined, pausa: boolean) {
    const salida = audio?.();
    if (!salida || pausa || salida.context.state !== 'running' || document.hidden) {
      if (vivos.size) callar();
      return;
    }
    const { context: c, destination } = salida;
    function emitir(k: number, ronda: number, volumen: number) {
      const i = Math.floor(ronda),
        antes = turnos[k];
      turnos[k] = i;
      if (antes === i || volumen < 0.046 || i < 0 || (antes === undefined && k > 0)) return;
      const s = c.createBufferSource(),
        g = c.createGain();
      s.buffer = muestras[k] ??= k === 0 ? muestra(c, 'callaos') : bisagra(c);
      s.playbackRate.value = 0.984 + 0.022 * Math.sin(i * 2.51);
      g.gain.value = volumen;
      s.connect(g);
      g.connect(destination);
      vivos.set(s, g);
      s.onended = () => {
        vivos.delete(s);
        s.disconnect();
        g.disconnect();
      };
      s.start();
    }
    const lejos = Math.hypot(x - 1.383, z - 15.67);
    emitir(0, (t + 1.294) / PERIODO, mirada === 'resaca' ? 1.09 : 0.138 + 0.647 * Math.max(0, 1 - lejos / 22));
    const cerca = Math.hypot(x + 16.705, z + 0.684);
    emitir(
      1,
      (t * Math.sqrt(9.81 / CADENAS[0])) / (Math.PI * 2),
      mirada === 'vaiven' ? 1.226 : Math.max(0, 0.39 - 0.071 * cerca),
    );
  }
  return { callar, actualizar };
}
