import type { Taller } from '../maqueta';

/** Dos notas ascendentes del caminero y el roce de las espigas.
 * Síntesis propia, en el mismo bus de sonido que el resto del paseo. */
export function soplo(c: AudioContext, ave: boolean) {
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * (ave ? 0.381 : 2.324)), n);
  const a = b.getChannelData(0);
  let bajo = 0,
    medio = 0,
    semilla = 59135723,
    fase = 0;
  const sube = 1 - Math.exp(-3721 / n),
    cae = 1 - Math.exp(-849 / n);
  for (let i = 0; i < a.length; i++) {
    const t = i / n;
    if (ave) {
      const segunda = t >= 0.187;
      const u = Math.min(1, (segunda ? t - 0.187 : t) / (segunda ? 0.194 : 0.139));
      const f = (segunda ? 3032 : 3548) + 634 * u - 77 * Math.sin(29 * u);
      fase += (2 * Math.PI * f) / n;
      a[i] = Math.sin(Math.PI * u) ** 2 * (Math.sin(fase) * 0.036 + Math.sin(2 * fase) * 0.006);
    } else {
      semilla = (Math.imul(1664525, semilla) + 1013904223) | 0;
      const r = semilla / 2147483648;
      bajo += (r - bajo) * cae;
      medio += (r - medio) * sube;
      const fuerza =
        Math.sin((t * Math.PI) / 2.324) ** 2 * (0.782 + 0.157 * Math.sin(t * 7.37) + 0.067 * Math.cos(t * 26.73));
      a[i] = fuerza * (0.226 * bajo + 0.083 * (medio - bajo) + 0.012 * r);
    }
  }
  return b;
}

export function aire(audio: Taller['audio']) {
  const muestras: AudioBuffer[] = [],
    activas = new Set<AudioBufferSourceNode>();
  let nota = -1,
    racha = -1;
  function callar() {
    for (const s of activas) {
      s.onended = null;
      s.stop();
      s.disconnect();
    }
    activas.clear();
  }
  function actualizar(t: number, reloj: number, x: number, z: number) {
    const n = Math.floor((reloj - 8.086) / 10.16),
      r = Math.floor(t / 4.654);
    const cerca = Math.hypot(x - 12.41, z - 4.785) < 7.69;
    const cantar = cerca && n !== nota && n >= 0,
      soplar = r !== racha;
    nota = n;
    racha = r;
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running' || (typeof document !== 'undefined' && document.hidden)) {
      if (activas.size) callar();
      return;
    }
    const { context, destination } = salida;
    function iniciar(ave: boolean) {
      const s = context.createBufferSource();
      s.buffer = muestras[Number(ave)] ??= soplo(context, ave);
      if (!ave) s.playbackRate.value = 0.984 + 0.074 * Math.cos(2.42 * r);
      s.connect(destination);
      activas.add(s);
      s.onended = () => {
        activas.delete(s);
        s.disconnect();
      };
      s.start();
    }
    if (cantar) iniciar(true);
    if (soplar) iniciar(false);
  }
  return { actualizar, callar };
}
