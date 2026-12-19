import type { SalidaSilbo } from '../../vozSilbo';

/** Gotas de agua sintetizadas. Se oye una subida corta al comer, un
 * descenso al volver a la sombra y un acorde en la grieta de salida. */
export function gotas(salida: SalidaSilbo | undefined, evento: 'comer' | 'rapido' | 'sombra' | 'grieta', n: number) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const notas = [293.665, 369.994, 440, 587.33, 739.989];
  const pauta =
    evento === 'grieta'
      ? [0, 1, 2, 4]
      : evento === 'sombra'
        ? [1, 0]
        : evento === 'rapido'
          ? [0]
          : [n % 4, (n + 1) % 5];
  const largo = 0.253 + pauta.length * 0.115;
  const buffer = c.createBuffer(1, Math.ceil(largo * c.sampleRate), c.sampleRate),
    m = buffer.getChannelData(0);
  for (let i = 0; i < m.length; i++) {
    const t = i / c.sampleRate;
    for (let j = 0; j < pauta.length; j++) {
      const u = t - j * 0.115;
      if (u < 0 || u > 0.349) continue;
      const f = notas[pauta[j]] * (evento === 'sombra' ? 0.716 : 1);
      const fase = 2 * Math.PI * f * (u + 0.0041 * Math.exp(-u * 61));
      const v = Math.sin(fase) * 0.127 + Math.sin(1.957 * fase) * 0.032;
      m[i] += v * Math.min(1, u * 361, (0.349 - u) * 54) * Math.exp(-u * 13.02);
    }
  }
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  fuente.connect(destination);
  let viva = true;
  const cortar = () => {
    if (viva) {
      viva = false;
      fuente.disconnect();
    }
  };
  fuente.onended = cortar;
  fuente.start();
  return () => {
    if (viva) {
      fuente.stop();
      cortar();
    }
  };
}
