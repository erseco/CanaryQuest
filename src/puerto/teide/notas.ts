import type { SalidaSilbo } from '../vozSilbo';

/** Cada diente del mecanismo pulsa una lengüeta distinta. Al tener
 * el símbolo suena también la quinta por encima de la nota base. */
export function sonarBronce(salida: SalidaSilbo | undefined, numero: number, encendida: boolean) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const f = [293.665, 329.628, 369.994, 440, 493.883, 587.33, 659.255][numero];
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * 0.692), c.sampleRate),
    datos = buffer.getChannelData(0);
  for (let i = 0; i < datos.length; i++) {
    const t = i / c.sampleRate;
    const a = t * f * 2 * Math.PI;
    const golpe = 0.057 * Math.sin(a * 4.06) * Math.exp(-t * 82);
    const cuerda = 0.12 * Math.sin(a) + 0.045 * Math.sin(a * 2.013);
    const quinta = encendida ? 0.083 * Math.sin(a * 1.498) : 0;
    datos[i] = (golpe + (cuerda + quinta) * Math.exp(-t * 6.645)) * Math.max(0, Math.min(1, t * 312, (0.692 - t) * 52));
  }
  const nota = c.createBufferSource();
  nota.buffer = buffer;
  nota.connect(destination);
  let viva = true;
  const soltar = () => {
    if (viva) {
      viva = false;
      nota.disconnect();
    }
  };
  nota.onended = soltar;
  nota.start();
  return () => {
    if (viva) {
      nota.stop();
      soltar();
    }
  };
}
