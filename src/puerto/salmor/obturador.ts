import type { SalidaSilbo } from '../vozSilbo';

/** Golpe de la cortina y retorno del muelle. Las tres alturas marcan
 * el avance de la tira sin ocultar el oleaje del paseo. */
export function obturador(salida?: () => SalidaSilbo | undefined) {
  const fuentes = new Set<AudioBufferSourceNode>();
  function sonar(foto: number) {
    const bus = salida?.();
    if (!bus || bus.context.state !== 'running') return;
    const c = bus.context;
    const audio = c.createBuffer(1, Math.ceil(c.sampleRate * 0.194), c.sampleRate);
    const onda = audio.getChannelData(0);
    const frecuencia = [435, 551, 662][foto % 3];
    let semilla = 53;
    const ruido = () => (semilla = (semilla * 16807) % 2147483647) / 1073741824 - 1;
    for (let i = 0; i < onda.length; i++) {
      const t = i / c.sampleRate;
      const clic = (s: number, f: number) =>
        s <= 0 ? 0 : Math.min(1, 530 * s) * Math.exp(-146 * s) * (0.099 * ruido() + 0.084 * Math.sin(2 * Math.PI * f * s));
      onda[i] =
        clic(t, 965) +
        clic(t - 0.054, 638) +
        0.055 * Math.min(1, 93 * t) * Math.sin(2 * Math.PI * frecuencia * t) * Math.exp(-26 * t);
    }
    const fuente = c.createBufferSource();
    fuente.buffer = audio;
    fuente.connect(bus.destination);
    fuente.onended = () => {
      fuente.disconnect();
      fuentes.delete(fuente);
    };
    fuentes.add(fuente);
    fuente.start();
  }
  return {
    sonar,
    callar() {
      for (const f of fuentes) {
        f.onended = null;
        f.stop();
        f.disconnect();
      }
      fuentes.clear();
    },
  };
}
