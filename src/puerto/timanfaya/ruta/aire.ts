import type { SalidaSilbo } from '../../vozSilbo';

/** Un soplo de aire y una llamada de dos notas al recoger cada pluma. */
export function aire(
  salida: SalidaSilbo | undefined,
  evento: 'despegar' | 'pluma' | 'paso' | 'fallo' | 'vista',
  n: number,
) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const notas = [261.626, 329.628, 391.995, 493.883, 587.33, 659.255, 783.991];
  const base = n % 5;
  const canto =
    evento === 'vista'
      ? [0, 1, 2, 4, 6]
      : evento === 'pluma'
        ? [base, base + 2]
        : evento === 'paso'
          ? [base]
          : evento === 'fallo'
            ? [2, 0]
            : [];
  const tiempo = 0.484 + 0.093 * canto.length;
  const buffer = c.createBuffer(1, Math.ceil(tiempo * c.sampleRate), c.sampleRate),
    d = buffer.getChannelData(0);
  let ruido = 0,
    grave = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / c.sampleRate;
    ruido += 0.118 * (2 * Math.random() - 1 - ruido);
    grave += 0.04 * (ruido - grave);
    let v = (ruido - grave) * Math.sin((Math.PI * t) / tiempo) ** 3 * (evento === 'despegar' ? 0.514 : 0.143);
    for (const [j, nota] of canto.entries()) {
      const u = t - j * 0.093;
      if (u < 0 || u > 0.448) continue;
      const f = notas[nota] * (evento === 'fallo' ? 0.724 : 1);
      const a = 2 * Math.PI * f * (u + 0.00109 * Math.sin(u * 19.713));
      v +=
        (0.131 * Math.sin(a) + 0.045 * Math.sin(2.011 * a) + 0.027 * Math.sin(3.008 * a)) *
        Math.min(u * 178, 1, (0.448 - u) * 55) *
        Math.exp(-u * 9.234);
    }
    d[i] = v;
  }
  const f = c.createBufferSource();
  f.buffer = buffer;
  f.connect(destination);
  let viva = true;
  const cortar = () => {
    if (viva) {
      viva = false;
      f.disconnect();
    }
  };
  f.onended = cortar;
  f.start();
  return () => {
    if (viva) {
      f.stop();
      cortar();
    }
  };
}
