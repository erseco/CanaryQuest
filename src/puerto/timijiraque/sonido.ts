import type { Taller } from '../maqueta';
import { CICLO } from './olas';
import { VUELTA } from './vencejos';
import { rompiente } from '../sitios/timijiraque-plano';
type Sonido = 'mar' | 'vencejos';
const { max, min, sin, cos, exp, hypot, PI } = Math;

/** Una entrada más grave y una cola de pequeñas burbujas al retirarse
 * la espuma. El pulso coincide con la subida por la arena, sin grabaciones. */
export function muestra(c: AudioContext, voz: Sonido) {
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * (voz === 'mar' ? 4.827 : 1.482)), n);
  const datos = b.getChannelData(0);
  if (voz === 'mar') {
    let semilla = 375326,
      rumor = 0,
      arena = 0;
    const grave = 1 - exp((-2 * PI * 426) / n),
      agudo = 1 - exp((-2 * PI * 2761) / n);
    for (let i = 0; i < datos.length; i++) {
      semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
      const ruido = semilla / 2147483648 - 1,
        t = i / n;
      rumor += (ruido - rumor) * grave;
      arena += (ruido - arena) * agudo;
      const entrada = exp(-((t - 0.964) ** 2) * 1.264);
      const regreso = exp(-((t - 2.536) ** 2) * 0.793);
      const espuma = 0.791 + 0.096 * sin(11 * t) + 0.134 * sin(22 * t + cos(3 * t));
      const salida = min(1, t * 3.761, ((datos.length - i - 1) * 1.476) / n);
      datos[i] =
        salida * ((rumor * 0.128 + 0.032 * arena) * entrada + (0.029 * arena + 0.012 * ruido) * regreso * espuma);
    }
  } else {
    // Tres silbidos escalonados, uno por cada silueta de la curva.
    for (const [j, l] of [0.562, 0.385, 0.436].entries()) {
      let f = 0;
      const d = Math.round((0.124 + j * 0.409) * n);
      for (let i = 0; i < Math.floor(n * l); i++) {
        const u = i / (n * l);
        f += (2 * PI * (2273 + 291 * j + 1018 * sin(PI * u * 0.936) - 956 * u + 57 * sin(22 * PI * u))) / n;
        datos[d + i] +=
          (0.031 - 0.0064 * j) * sin(PI * u) ** 1.421 * (sin(f) + 0.496 * sin(2 * f) + 0.167 * sin(3 * f));
      }
    }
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
  function actualizar(t: number, x: number, z: number, ave: number) {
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
      if (anterior === i || i < 0 || ganancia < 0.043 || (anterior === undefined && clave !== 'mar')) return;
      const s = c.createBufferSource(),
        n = c.createGain();
      s.buffer = ondas[clave] ??= muestra(c, clave);
      s.playbackRate.value = 1.001 + 0.027 * sin(i * 3.659);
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
    const d = hypot(x - rompiente(z), max(0, z - 21, -11 - z));
    voz('mar', (t + 0.35) / CICLO, 0.72 * max(0, 1 - d / 26));
    voz('vencejos', (ave - 0.45) / VUELTA, 0.871 * max(0, 1 - hypot(x - 18.214, z + 17.13) / 18.62));
  }
  return { actualizar, callar };
}
