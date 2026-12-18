import { soplos, type Tono } from '../sistemas/Silbo';

export interface SalidaSilbo { context: AudioContext; destination: AudioNode }

/** Un oscilador por soplo. La salida pasa por el volumen y el silencio de Phaser. */
export function sonarSilbo(notas: readonly (Tono | null)[], salida?: SalidaSilbo, paso = 0.4) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const cero = c.currentTime + 0.03;
  const activos = new Map<OscillatorNode, GainNode>();
  for (const { inicio, notas: hz } of soplos(notas)) {
    const fuente = c.createOscillator(), nivel = c.createGain();
    const desde = cero + inicio * paso, hasta = desde + hz.length * paso;
    fuente.frequency.setValueAtTime(hz[0], desde);
    const curva = paso * 0.34;
    hz.forEach((f, i) => {
      const t = desde + i * paso;
      fuente.frequency.linearRampToValueAtTime(f, t + curva);
      fuente.frequency.setValueAtTime(f, t + paso - curva);
    });
    nivel.gain.setValueAtTime(0, desde);
    nivel.gain.linearRampToValueAtTime(0.045, desde + 0.025);
    nivel.gain.setValueAtTime(0.045, hasta - 0.055);
    nivel.gain.linearRampToValueAtTime(0, hasta);
    fuente.connect(nivel);
    nivel.connect(destination);
    activos.set(fuente, nivel);
    fuente.onended = () => {
      fuente.disconnect();
      nivel.disconnect();
      activos.delete(fuente);
    };
    fuente.start(desde);
    fuente.stop(hasta);
  }
  return {
    columna: () => Math.max(0, Math.floor((c.currentTime - cero) / paso)),
    parar: () => {
      const ahora = c.currentTime;
      for (const [fuente, nivel] of activos) {
        const inicio = nivel.gain.value;
        nivel.gain.cancelScheduledValues(ahora);
        nivel.gain.setValueAtTime(inicio, ahora);
        nivel.gain.linearRampToValueAtTime(0, ahora + 0.015);
        fuente.stop(ahora + 0.02);
      }
      activos.clear();
    },
  };
}
