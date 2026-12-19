import type { SalidaSilbo } from '../vozSilbo';

/** Ruido de la mano al entrar, seguido de dos burbujas al soltarla.
 * El mismo soplo se alterna a dos alturas por el canal de efectos. */
export function salpicadura(salida?: () => SalidaSilbo | undefined) {
  let muestra: AudioBuffer | undefined,
    ultima = -1;
  let callar: (() => void) | undefined;
  function parar() {
    callar?.();
    callar = undefined;
  }
  function brazada(fase: number, esfuerzo: number) {
    const mano = Math.floor((fase + 0.13) / Math.PI);
    if (mano === ultima) return;
    ultima = mano;
    if (esfuerzo < 0.33) return;
    const audio = salida?.();
    if (!audio || audio.context.state !== 'running') return;
    const { context: c, destination } = audio;
    if (!muestra || muestra.sampleRate !== c.sampleRate) {
      muestra = c.createBuffer(1, Math.round(c.sampleRate * 0.296), c.sampleRate);
      const canal = muestra.getChannelData(0);
      let lento = 0,
        rapido = 0;
      for (let i = 0; i < canal.length; i++) {
        const t = i / c.sampleRate;
        const v = 2 * Math.random() - 1;
        rapido += (v - rapido) * 0.28;
        lento += (rapido - lento) * 0.071;
        const golpe = (rapido - lento) * Math.min(1, t / 0.018) * Math.exp(-t * 14);
        const burbuja = (u: number, f: number) =>
          u < 0 ? 0 : Math.sin(2 * Math.PI * u * (f + u * 2160)) * Math.min(1, u / 0.008) * Math.exp(-u * 53);
        const gotas = burbuja(t - 0.052, 474) + 0.74 * burbuja(t - 0.161, 656);
        canal[i] = (golpe + 0.187 * gotas) * Math.min(1, (0.296 - t) / 0.043);
      }
    }
    parar();
    const fuente = c.createBufferSource(),
      nivel = c.createGain();
    fuente.buffer = muestra;
    fuente.playbackRate.value = mano % 2 ? 0.946 : 1.074;
    fuente.connect(nivel);
    nivel.connect(destination);
    nivel.gain.value = 0.123 * esfuerzo;
    fuente.onended = () => {
      fuente.disconnect();
      nivel.disconnect();
      if (callar === fin) callar = undefined;
    };
    function fin() {
      nivel.gain.setValueAtTime(nivel.gain.value, c.currentTime);
      nivel.gain.linearRampToValueAtTime(0, c.currentTime + 0.013);
      fuente.stop(c.currentTime + 0.017);
    }
    callar = fin;
    fuente.start();
  }
  return { brazada, parar };
}
