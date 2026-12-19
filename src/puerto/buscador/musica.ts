import type { SalidaSilbo } from '../vozSilbo';

/** El aro hace clic en cada muesca. Cada anotación añade una nota
 * a la misma frase que suena entera al completar la carta. */
export function timbre(salida: SalidaSilbo | undefined, paso: number) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const notas = [392, 493.88, 587.33, 739.99, 783.99];
  const fin = paso === notas.length;
  const duracion = fin ? 1.336 : paso < 0 ? 0.069 : 0.532;
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * duracion), c.sampleRate),
    datos = buffer.getChannelData(0);
  for (let i = 0; i < datos.length; i++) {
    const t = i / c.sampleRate;
    let y = 0;
    if (paso < 0) y = 0.071 * Math.sin(2 * Math.PI * t * (1744 - 12181 * t)) * Math.exp(-93 * t);
    else
      for (let k = 0; k < (fin ? notas.length : 1); k++) {
        const s = t - k * 0.127;
        if (s < 0) break;
        const fase = s * 2 * Math.PI * notas[fin ? k : paso];
        y +=
          0.046 *
          Math.min(1, s * 168) *
          (Math.sin(fase) * Math.exp(-5.41 * s) + 0.47 * Math.sin(fase * 2.013) * Math.exp(-9.24 * s));
      }
    datos[i] = y * Math.min(1, (duracion - t) * 87, t * 641);
  }
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  fuente.connect(destination);
  let activa = true;
  fuente.onended = () => {
    activa = false;
    fuente.disconnect();
  };
  fuente.start();
  return () => {
    if (activa) {
      activa = false;
      fuente.stop();
      fuente.disconnect();
    }
  };
}
