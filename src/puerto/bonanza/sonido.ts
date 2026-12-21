import type { Taller } from '../maqueta';
import { PERIODO } from './rompiente';
import { VUELTA, CHAPUZON } from './charran';
const { sin, cos, hypot, exp, min, max, PI } = Math;
type Sonido = 'callaos' | 'grito' | 'entrada';
export function muestra(c: AudioContext, voz: Sonido) {
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * { callaos: 3.978, grito: 0.753, entrada: 0.882 }[voz]), n);
  const d = b.getChannelData(0);
  let semilla = 1795957;
  function aleatorio() {
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    return semilla / 4294967296;
  }
  if (voz === 'grito') {
    // Llamada aguda descendente. No es una grabación de campo.
    let f = 0;
    for (let i = 0; i < d.length; i++) {
      const s = i / d.length;
      f += (2 * PI * (1991 - 683 * s + 427 * sin(4.707 * s) + 92 * sin(s * 78))) / n;
      const pulso = 0.66 + 0.25 * sin(s * 111) + 0.085 * sin(s * 79.17);
      d[i] = 0.056 * pulso * sin(PI * s) ** 1.729 * (sin(f) + 0.388 * sin(f * 2) + 0.18 * sin(f * 3));
    }
  } else {
    let ola = 0,
      chispa = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / n,
        s = aleatorio() * 2 - 1;
      ola += (s - ola) * (1 - exp((-402 * 2 * PI) / n));
      chispa += (s - chispa) * (1 - exp((-2594 * 2 * PI) / n));
      d[i] =
        voz === 'entrada'
          ? 0.329 * (ola + 0.45 * chispa) * exp(-t * 7.017) * min(1, t * 151)
          : (0.118 * ola + 0.056 * chispa) * exp(-((t - 1.144) ** 2) * 1.346) +
            0.061 * ola * exp(-((t - 2.851) ** 2) * 1.021);
    }
    const piedras = voz === 'callaos';
    // El golpe grave de la ola precede a la sucesión irregular de
    // pequeñas percusiones de piedra al retirarse la espuma.
    for (let j = 0; j < (piedras ? 92 : 31); j++) {
      const a = aleatorio();
      const inicio = Math.floor((piedras ? 1.637 + 1.896 * a : 0.065 + 0.538 * a) * n);
      const hz = piedras ? 396 + 1374 * aleatorio() : 878 + 1334 * aleatorio();
      const fuerza = (piedras ? 0.036 : 0.021) * (0.545 + 0.41 * aleatorio()) * (1 - 0.646 * a);
      for (let i = 0; i < n * 0.156; i++) {
        const t = i / n;
        const f = 2 * PI * hz * t * (piedras ? 1 : 1 + t * 1.485);
        d[inicio + i] += fuerza * min(1, t * 830) * exp(-59 * t) * (sin(f) + 0.517 * cos(2.475 * f));
      }
    }
  }
  for (let i = 0; i < d.length; i++) d[i] *= min(1, (i * 43) / n, ((d.length - 1 - i) * 41) / n);
  return b;
}

export function sonidos(audio: Taller['audio']) {
  const vivos = new Map<AudioBufferSourceNode, GainNode>();
  const muestras: Partial<Record<Sonido, AudioBuffer>> = {};
  const turnos: Partial<Record<Sonido, number>> = {};
  function callar() {
    for (const [s, g] of vivos) {
      s.onended = null;
      s.stop();
      s.disconnect();
      g.disconnect();
    }
    vivos.clear();
  }
  function actualizar(t: number, x: number, z: number, vuelo: number, mirar: boolean, pausa: boolean) {
    const salida = audio?.();
    if (
      !salida ||
      salida.context.state !== 'running' ||
      pausa ||
      (typeof document !== 'undefined' && document.hidden)
    ) {
      if (vivos.size) callar();
      return;
    }
    const { context: c, destination } = salida;
    function voz(clave: Sonido, turno: number, volumen: number) {
      const i = Math.floor(turno),
        prev = turnos[clave];
      turnos[clave] = i;
      if (prev === i || i < 0 || volumen < 0.043 || (prev === undefined && clave !== 'callaos')) return;
      const s = c.createBufferSource(),
        g = c.createGain();
      s.buffer = muestras[clave] ??= muestra(c, clave);
      g.gain.value = volumen;
      s.playbackRate.value = 0.997 + 0.031 * cos(i * 3.423);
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
    const distancia = hypot(x + 16.431, z + 6.926);
    const ave = mirar ? 0.972 : max(0.041, 1 - hypot(x + 22.44, z - 0.476) / 17.46);
    voz('callaos', t / PERIODO, mirar ? 0.346 : 0.222 + 0.716 * max(0, 1 - distancia / 24));
    voz('grito', (vuelo - 1.453) / VUELTA, 0.868 * ave);
    voz('entrada', (vuelo - CHAPUZON) / VUELTA, ave);
  }
  return { actualizar, callar };
}
