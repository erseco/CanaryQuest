import type { SalidaSilbo } from '../vozSilbo';

type Efecto = 'salto' | 'lampara' | 'atras' | 'freno' | 'fin';
/** El fiador suena dos veces al mover la lámpara. Al llegar al clavo
 * vuelve la resonancia de la caja de madera en una nota distinta. */
export function mecanismo(salida: SalidaSilbo | undefined, evento: Efecto, n: number) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const cerrar = evento === 'fin',
    metal = evento === 'lampara';
  const notas = [293.665, 369.994, 440, 493.883, 587.33, 739.989];
  const patron = cerrar ? [0, 2, 4, 5] : metal ? [3, 5] : [n % notas.length];
  const duracion = cerrar ? 1.073 : metal ? 0.183 : 0.378;
  const buffer = c.createBuffer(1, Math.ceil(duracion * c.sampleRate), c.sampleRate);
  const onda = buffer.getChannelData(0);
  for (let i = 0; i < onda.length; i++) {
    const t = i / c.sampleRate;
    let y = 0;
    for (let j = 0; j < patron.length; j++) {
      const u = t - j * (metal ? 0.078 : 0.128);
      if (u < 0) continue;
      const f = metal ? notaMetal(patron[j]) : evento === 'freno' ? 148 : evento === 'atras' ? 216 : notas[patron[j]];
      const a = 2 * Math.PI * f * u;
      y +=
        Math.min(1, u * 971) *
        (0.111 * Math.sin(a) * Math.exp(-(metal ? 59 : 10) * u) +
          0.043 * Math.sin(2.778 * a) * Math.exp(-47 * u) +
          0.021 * Math.sin(4.162 * a) * Math.exp(-79 * u));
    }
    onda[i] = y * Math.min(1, (duracion - t) * 184);
  }
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  fuente.connect(destination);
  let suena = true;
  fuente.onended = () => {
    if (suena) {
      suena = false;
      fuente.disconnect();
    }
  };
  fuente.start();
  return () => {
    if (suena) {
      suena = false;
      fuente.stop();
      fuente.disconnect();
    }
  };
}
function notaMetal(i: number) {
  return 1284 + 104 * i;
}
