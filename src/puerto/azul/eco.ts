import type { Taller } from '../maqueta';

/** Una ola contra el frente de columnas. Bajo la visera de la colada
 * se pierde el siseo alto y vuelve la parte grave unas décimas después. */
export function ola(c: AudioContext, cueva: boolean) {
  const n = c.sampleRate;
  const buffer = c.createBuffer(1, Math.ceil(n * 3.018), n);
  const a = buffer.getChannelData(0);
  const corto = 1 - Math.exp(-11638 / n),
    largo = 1 - Math.exp(-1441 / n);
  const tarda = Math.round(n * 0.182);
  let semilla = 7282195,
    arriba = 0,
    abajo = 0;
  for (let i = 0; i < a.length; i++) {
    semilla = (Math.imul(1664525, semilla) + 1013904223) | 0;
    const t = i / n,
      s = semilla / 2147483648;
    arriba += (s - arriba) * corto;
    abajo += (s - abajo) * largo;
    const golpe = Math.exp(-((t - 0.257) ** 2) * 29);
    const resaca = t * Math.exp(-t * 1.917) * 4.41;
    const agua = abajo * (0.31 * golpe + 0.169 * resaca) + (arriba - abajo) * (cueva ? 0.016 : 0.068) * resaca;
    const eco = cueva && i >= tarda ? a[i - tarda] * 0.459 : 0;
    a[i] = (agua + eco) * Math.min(1, t * 10, ((a.length - i) / n) * 3.41);
  }
  return buffer;
}

export function rompiente(
  audio: Taller['audio'],
  [origenX, origenZ] = [9.473, -5.45],
  enCueva = (x: number, _z: number) => x < -13,
) {
  const fase = 0.87 * origenZ + 0.71 * Math.cos(0.31 * origenX);
  let anterior = -1;
  let activa: AudioBufferSourceNode | undefined;
  const muestras: AudioBuffer[] = [];
  function callar() {
    if (!activa) return;
    activa.onended = null;
    activa.stop();
    activa.disconnect();
    activa = undefined;
  }
  function actualizar(t: number, x: number, z: number) {
    // Sincronizado con la primera cortina de espuma del roque.
    const j = Math.floor((t * 1.81 - fase + 1.57) / (Math.PI * 2));
    if (z > 12 || (typeof document !== 'undefined' && document.hidden)) {
      anterior = j;
      callar();
      return;
    }
    if (j === anterior) return;
    anterior = j;
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running') return;
    const { context, destination } = salida;
    const cueva = enCueva(x, z),
      i = Number(cueva);
    callar();
    const voz = context.createBufferSource();
    voz.buffer = muestras[i] ??= ola(context, cueva);
    voz.playbackRate.value = 0.984 + 0.028 * Math.sin(2.447 * j);
    voz.connect(destination);
    activa = voz;
    voz.onended = () => {
      if (activa !== voz) return;
      voz.disconnect();
      activa = undefined;
    };
    voz.start();
  }
  return { actualizar, callar };
}
