import type { SalidaSilbo } from '../vozSilbo';

/** Frase breve inventada para la maqueta. Cada sílaba indica comienzo,
 * duración y tres alturas. La misma envolvente abre el pico y el sonido. */
type Frase = readonly (readonly [inicio: number, duracion: number, a: number, b: number, c: number])[];
const silabas: Frase = [
  [0, 0.135, 2114, 2897, 2642],
  [0.163, 0.106, 2471, 3167, 2681],
  [0.291, 0.148, 3016, 2476, 1863],
  [0.539, 0.071, 2172, 2704, 2205],
  [0.629, 0.068, 2181, 2649, 2161],
  [0.717, 0.071, 2026, 2628, 2157],
  [0.809, 0.066, 2028, 2592, 2108],
  [0.934, 0.179, 1917, 2894, 3201],
] as const;

export function garganta(t: number, frase: Frase = silabas) {
  for (const [inicio, d] of frase) {
    const u = (t - inicio) / d;
    if (u > 0 && u < 1) return Math.min(u / 0.293, 1, (1 - u) / 0.341);
  }
  return 0;
}

export function trino(salida: SalidaSilbo | undefined, frase: Frase = silabas) {
  if (!frase.length || !salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const fuente = c.createOscillator(),
    nivel = c.createGain();
  const cero = c.currentTime + 0.016;
  const v = 0.013;
  nivel.gain.setValueAtTime(0, c.currentTime);
  for (const [inicio, d, a, b, z] of frase) {
    const p = cero + inicio;
    fuente.frequency.setValueAtTime(a, p);
    fuente.frequency.linearRampToValueAtTime(b, p + d * 0.571);
    fuente.frequency.linearRampToValueAtTime(z, p + d);
    nivel.gain.setValueAtTime(0, p);
    nivel.gain.linearRampToValueAtTime(v, p + d * 0.293);
    nivel.gain.linearRampToValueAtTime(0.7 * v, p + d * 0.659);
    nivel.gain.linearRampToValueAtTime(0, p + d);
  }
  fuente.connect(nivel);
  nivel.connect(destination);
  let activo = true;
  fuente.onended = () => {
    activo = false;
    fuente.disconnect();
    nivel.disconnect();
  };
  fuente.start(cero);
  const fin = Math.max(...frase.map(([inicio, d]) => inicio + d));
  fuente.stop(cero + fin + 0.015);
  return () => {
    if (!activo) return;
    activo = false;
    const t = c.currentTime,
      volumen = nivel.gain.value;
    nivel.gain.cancelScheduledValues(t);
    nivel.gain.setValueAtTime(volumen, t);
    nivel.gain.linearRampToValueAtTime(0, t + 0.013);
    fuente.stop(t + 0.019);
  };
}
