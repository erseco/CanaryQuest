import type { SalidaSilbo } from '../vozSilbo';

/** Llamada breve al cambiar de calle y pulsos graves al acomodarse.
 * Ambas señales tienen una animación equivalente sin sonido. */
export function vozDeGato(audio?: () => SalidaSilbo | undefined) {
  const activos = new Set<OscillatorNode>();
  function callar() {
    for (const fuente of activos) fuente.stop();
    activos.clear();
  }
  function llamar(ronroneo = false) {
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running') return;
    callar();
    const { context: c, destination } = salida;
    const inicio = c.currentTime + 0.012;
    for (const armonico of [1, 2]) {
      const fuente = c.createOscillator(),
        nivel = c.createGain();
      const fuerza = 0.024 / (armonico * armonico);
      fuente.type = ronroneo ? 'triangle' : 'sine';
      nivel.gain.setValueAtTime(0, c.currentTime);
      if (ronroneo) {
        for (let i = 0; i < 42; i++) {
          const cuando = inicio + i * 0.042;
          const ola = Math.sin((Math.PI * i) / 42);
          fuente.frequency.setValueAtTime((84 + 22 * ola) * armonico, cuando);
          nivel.gain.linearRampToValueAtTime(ola * fuerza, cuando + 0.011);
          nivel.gain.linearRampToValueAtTime(ola * fuerza * 0.22, cuando + 0.04);
        }
        nivel.gain.linearRampToValueAtTime(0, inicio + 1.77);
      } else {
        fuente.frequency.setValueAtTime(468 * armonico, inicio);
        fuente.frequency.linearRampToValueAtTime(731 * armonico, inicio + 0.116);
        fuente.frequency.linearRampToValueAtTime(689 * armonico, inicio + 0.176);
        fuente.frequency.linearRampToValueAtTime(413 * armonico, inicio + 0.402);
        nivel.gain.setValueAtTime(0, inicio);
        nivel.gain.linearRampToValueAtTime(fuerza, inicio + 0.099);
        nivel.gain.linearRampToValueAtTime(fuerza * 0.67, inicio + 0.191);
        nivel.gain.linearRampToValueAtTime(0, inicio + 0.412);
      }
      fuente.connect(nivel);
      nivel.connect(destination);
      fuente.onended = () => {
        activos.delete(fuente);
        fuente.disconnect();
        nivel.disconnect();
      };
      activos.add(fuente);
      fuente.start(inicio);
      fuente.stop(inicio + (ronroneo ? 1.79 : 0.423));
    }
  }
  return { llamar, callar };
}
