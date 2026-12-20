import type { Taller } from '../maqueta';
import type { VelocidadGuincho } from '../../sistemas/Guincho';

/** Golpe de agua, siseo y burbujas que se desprenden al salir. */
export function chapoteo(c: AudioContext, ritmo: number) {
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil((n * 1.194) / ritmo), n);
  const d = b.getChannelData(0);
  let semilla = 347,
    graves = 0,
    medios = 0;
  for (let i = 0; i < d.length; i++) {
    const t = (i / n) * ritmo;
    semilla = (semilla * 16807) % 2147483647;
    const r = semilla / 1073741824 - 1;
    graves += (r - graves) * Math.min(1, 1974 / n);
    medios += (r - medios) * Math.min(1, 11824 / n);
    const agua = (t: number) => (t > 0 ? t * Math.exp(-t * 8) * 21.745 : 0);
    const sal = agua(t) + 0.367 * agua(t - 0.378) + 0.271 * agua(t - 0.594);
    d[i] =
      sal * (0.414 * graves + 0.111 * medios + 0.028 * r) +
      0.056 * Math.sin(((2 * Math.PI * i) / n) * (88 + 79 * Math.exp(-9 * t))) * agua(t * 2.7);
  }
  for (let i = 0; i < 31; i++) {
    const inicio = Math.floor(((0.118 + 0.919 * ((i * 0.618) % 1)) * n) / ritmo);
    const f = 469 + 1657 * ((i * 0.382) % 1);
    for (let j = 0; j < n * 0.061 && inicio + j < d.length; j++) {
      const t = j / n;
      d[inicio + j] += 0.021 * Math.sin(2 * Math.PI * t * f * (1 + t * 3.67)) * Math.sin(51.5 * t) * Math.exp(-t * 29);
    }
  }
  return b;
}

export function golpeAgua(audio: Taller['audio']) {
  const muestras = new Map<number, AudioBuffer>();
  let fuente: AudioBufferSourceNode | undefined,
    cadencia = 0,
    ultimo = -2;
  function callar() {
    if (!fuente) return;
    fuente.onended = null;
    fuente.stop();
    fuente.disconnect();
    fuente = undefined;
  }
  function sonar(t: number, ritmo: VelocidadGuincho) {
    if (t < 0 || t >= 1.183) return callar();
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running' || (typeof document !== 'undefined' && document.hidden))
      return callar();
    const salto = t < ultimo || t - ultimo > 0.12;
    ultimo = t;
    if (fuente && !salto && cadencia === ritmo) return;
    callar();
    const c = salida.context;
    if (!muestras.has(ritmo)) muestras.set(ritmo, chapoteo(c, ritmo));
    const s = c.createBufferSource();
    s.buffer = muestras.get(ritmo)!;
    fuente = s;
    s.connect(salida.destination);
    cadencia = ritmo;
    s.onended = () => {
      s.disconnect();
      if (fuente === s) fuente = undefined;
    };
    s.start(0, t / ritmo);
  }
  return { sonar, callar };
}
