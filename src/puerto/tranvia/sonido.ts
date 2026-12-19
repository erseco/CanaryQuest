import type { SalidaSilbo } from '../vozSilbo';

type Efecto = 'silbato' | 'freno' | 'rueda' | 'escape' | 'aviso' | 'sello' | 'fin';
const duracion = { silbato: 0.734, freno: 0.459, rueda: 0.223, escape: 0.254, aviso: 0.356, sello: 0.523, fin: 1.034 };
const { PI, cos, sin, exp, min } = Math;

/** El soplido, la frenada y el timbre metálico se sintetizan una vez
 * por contexto. No se abre otra salida de audio al aparecer el tranvía. */
function muestra(c: AudioContext, evento: Efecto) {
  const segundos = duracion[evento];
  const b = c.createBuffer(1, Math.ceil(segundos * c.sampleRate), c.sampleRate),
    d = b.getChannelData(0);
  let agudo = 0,
    bajo = 0;
  const paso = (2 * PI) / c.sampleRate;
  const notas = evento === 'fin' ? [392, 493.88, 587.33, 783.99] : evento === 'aviso' ? [246.94, 196] : [523.25, 659.26];
  for (let i = 0; i < d.length; i++) {
    const t = i / c.sampleRate,
      a = paso * i;
    agudo += 0.252 * (2 * Math.random() - 1 - agudo);
    bajo += 0.051 * (agudo - bajo);
    const vaho = agudo - bajo;
    let y = 0;
    if (evento === 'silbato') {
      const f = a * 397 - 0.256 * PI * (1 - exp(-t * 51)) + 0.395 * sin(28.1 * t);
      y =
        (0.134 * sin(f) + 0.091 * sin(1.195 * f) + 0.034 * sin(2.008 * f) + 0.065 * vaho) *
        min(1, t * 17, (segundos - t) * 6.8);
    } else if (evento === 'freno') {
      y = (0.264 * vaho + 0.023 * cos(a * (813 + 38 * t))) * sin((PI * t) / segundos) ** 2;
    } else if (evento === 'rueda' || evento === 'escape') {
      const escape = evento === 'escape';
      y =
        (0.072 * sin(a * 82) + 0.061 * sin(a * 193) + 0.076 * agudo) * exp(-t * 37) +
        (vaho * 0.151 + bajo * 0.277) * (escape ? 1 : 0.32) * sin((t / segundos) * PI) ** 1.39;
    } else {
      for (let k = 0; k < notas.length; k++) {
        const u = t - 0.114 * k;
        if (u < 0) break;
        const f = 2 * PI * u * notas[k];
        y += (0.114 * sin(f) + 0.046 * sin(2.013 * f) + 0.034 * sin(3.841 * f)) * min(1, 152 * u) * exp(-7.519 * u);
      }
    }
    d[i] = y * min(1, 354 * t, 73 * (segundos - t));
  }
  return b;
}

export function sonidosTranvia(salida?: () => SalidaSilbo | undefined) {
  const muestras = new Map<Efecto, AudioBuffer>();
  const vivos = new Map<Efecto, AudioBufferSourceNode>();
  let ultimo: AudioContext | undefined;
  function cortar(efecto: Efecto) {
    const f = vivos.get(efecto);
    if (!f) return;
    f.onended = null;
    f.stop();
    f.disconnect();
    vivos.delete(efecto);
  }
  function callar() {
    for (const e of vivos.keys()) cortar(e);
  }
  function sonar(evento: Efecto) {
    const bus = salida?.();
    if (bus?.context.state !== 'running') return false;
    if (ultimo !== bus.context) {
      callar();
      muestras.clear();
      ultimo = bus.context;
    }
    cortar(evento);
    const sonido = muestras.get(evento) ?? muestra(ultimo, evento);
    muestras.set(evento, sonido);
    const f = ultimo.createBufferSource();
    f.buffer = sonido;
    f.connect(bus.destination);
    f.onended = () => {
      f.disconnect();
      if (vivos.get(evento) === f) vivos.delete(evento);
    };
    vivos.set(evento, f);
    f.start();
    return true;
  }
  return { sonar, callar };
}
