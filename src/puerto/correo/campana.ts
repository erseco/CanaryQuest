import type { SalidaSilbo } from '../vozSilbo';

/** Un golpe agudo llama desde el puente. La respuesta suena más grave.
 * Tres parciales con caídas independientes dan el timbre metálico. */
export function campanada(salida: SalidaSilbo | undefined, respuesta: boolean) {
  return toqueDeBronce(salida, respuesta ? 519 : 778, 1);
}

export function toqueDeBronce(salida: SalidaSilbo | undefined, frecuencia: number, duracion: number) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const empieza = c.currentTime + 0.01;
  const nodos = new Map<OscillatorNode, GainNode>();
  for (const [razon, altura, vida] of [[1, 0.037, 0.89], [2.41, 0.023, 0.36], [3.87, 0.012, 0.21]]) {
    const tono = c.createOscillator(), nivel = c.createGain();
    tono.frequency.setValueAtTime(frecuencia * razon, empieza);
    nivel.gain.setValueAtTime(0, empieza);
    nivel.gain.linearRampToValueAtTime(altura, empieza + 0.007);
    nivel.gain.exponentialRampToValueAtTime(0.0001, empieza + vida * duracion);
    tono.connect(nivel);
    nivel.connect(destination);
    nodos.set(tono, nivel);
    tono.onended = () => {
      tono.disconnect();
      nivel.disconnect();
      nodos.delete(tono);
    };
    tono.start(empieza);
    tono.stop(empieza + vida * duracion + 0.001);
  }
  return () => {
    const ahora = c.currentTime;
    for (const [tono, nivel] of nodos) {
      const valor = nivel.gain.value;
      nivel.gain.cancelScheduledValues(ahora);
      nivel.gain.setValueAtTime(valor, ahora);
      nivel.gain.linearRampToValueAtTime(0, ahora + 0.013);
      tono.stop(ahora + 0.017);
    }
    nodos.clear();
  };
}
