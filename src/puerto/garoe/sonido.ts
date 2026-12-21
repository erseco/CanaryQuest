import type { Taller } from '../maqueta';
import { soplo } from '../sabinar/aire';
import { PERIODO as canto } from './herrerillo';
import { PERIODO as salto } from './ranita';

type Sonido = 'viento' | 'ave' | 'agua' | 'ranita';
const { sin, PI, hypot, min, max } = Math;
/** Recreación sonora. Dos notas y un trino corto, una gota que
 * sube de tono al romperse y un croar de pulsos espaciados. */
export function muestra(c: AudioContext, voz: Sonido) {
  if (voz === 'viento') return soplo(c, false);
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * { ave: 0.762, agua: 0.346, ranita: 0.641 }[voz]), n);
  const a = b.getChannelData(0);
  function nota(t: number, l: number, base: number, cambio: number, ganancia: number, pulsos = 0) {
    let fase = 0;
    for (let i = 0; i < Math.floor(n * l); i++) {
      const u = i / (n * l),
        v = 2 * PI * u;
      fase += (2 * PI * (base + cambio * (1 - (1 - u) ** 3) + sin(2 * v) * base * 0.019)) / n;
      const envolvente =
        voz === 'agua' ? Math.exp(-u * 6.712) * min(1, u * 67) * min(1, (1 - u) * 7) : sin(0.5 * v) ** 1.85;
      const trino = pulsos ? 0.286 + 0.714 * (0.5 + 0.5 * sin(pulsos * v)) ** 2 : 1;
      const armonicos = 0.212 * sin(2 * fase) + (pulsos ? 0.374 : 0.064) * sin(3 * fase);
      a[i + Math.round(t * n)] += ganancia * trino * envolvente * (sin(fase) + armonicos);
    }
  }
  if (voz === 'ave') {
    nota(0, 0.134, 3846, -761, 0.038);
    nota(0.189, 0.134, 3989, -835, 0.034);
    for (let k = 0; k < 4; k++) nota(0.406 + 0.086 * k, 0.062, 3581 - k * 168, 681, 0.031 - 0.003 * k);
  } else if (voz === 'agua') {
    nota(0, 0.305, 618, 1043, 0.097);
    nota(0.026, 0.162, 1107, 562, 0.039);
    nota(0.084, 0.253, 681, 524, 0.02);
  } else {
    nota(0, 0.326, 693, 136, 0.043, 12);
    nota(0.358, 0.267, 592, 146, 0.033, 9);
  }
  return b;
}
export function sonidos(audio: Taller['audio']) {
  const activos = new Map<AudioBufferSourceNode, GainNode>();
  const ondas: Partial<Record<Sonido, AudioBuffer>> = {};
  const previo: Partial<Record<Sonido, number>> = {};
  function callar() {
    for (const [s, n] of activos) {
      s.onended = null;
      s.stop();
      s.disconnect();
      n.disconnect();
    }
    activos.clear();
  }
  function actualizar(t: number, x: number, z: number, ave: number, rana: number) {
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running' || (typeof document !== 'undefined' && document.hidden)) {
      if (activos.size) callar();
      return;
    }
    const { context: c, destination } = salida;
    function voz(clave: Sonido, turno: number, ganancia: number) {
      const i = Math.floor(turno),
        anterior = previo[clave];
      previo[clave] = i;
      if (anterior === i || i < 0 || ganancia < 0.043 || (anterior === undefined && clave !== 'viento')) return;
      const s = c.createBufferSource(),
        n = c.createGain();
      s.buffer = ondas[clave] ??= muestra(c, clave);
      s.playbackRate.value = 0.984 + 0.068 * sin(i * 3.659);
      n.gain.value = ganancia;
      s.connect(n);
      n.connect(destination);
      activos.set(s, n);
      s.onended = () => {
        activos.delete(s);
        s.disconnect();
        n.disconnect();
      };
      s.start();
    }
    const d = hypot(x - 11.153, z - 6.913),
      p = hypot(x - 22.651, z + 5.643);
    voz('viento', t / 4.816, 0.113 + 0.793 * min(1, max(0, (-x + 9.124) / 11.366)));
    voz('ave', (ave - 0.313) / canto, 1 - min(1, hypot(x - 0.57, z + 12.167) / 13.741));
    voz('agua', (t - 3.661) / 3.786, 1 - min(1, Math.min(p, d) / 11.23));
    voz('ranita', (rana - 0.416) / salto, 0.832 * max(0, 1 - p / 9.81));
  }
  return { actualizar, callar };
}
