import type { SalidaSilbo } from '../vozSilbo';

export type Ruido = 'palmada' | 'vuelta' | 'chispa' | 'plato' | 'lista';
/** Una envolvente corta por gesto. Las burbujas aparecen a intervalos
 * irregulares dentro del mismo sonido, sin bucle de fondo. */
export function coccion(salida: SalidaSilbo | undefined, tipo: Ruido, i: number) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const duracion = { palmada: 0.139, vuelta: 0.337, chispa: 0.772, plato: 0.247, lista: 0.394 }[tipo];
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * duracion), c.sampleRate),
    datos = buffer.getChannelData(0);
  let semilla = 163 + i * 37,
    burbuja = 0,
    bajo = 0;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < datos.length; k++) {
    const t = k / c.sampleRate,
      a = Math.PI * 2 * t;
    const ruido = azar() - 0.5;
    bajo += 0.233 * (ruido - bajo);
    let y: number;
    if (tipo === 'chispa') {
      if (azar() < 37 / c.sampleRate) burbuja = azar();
      burbuja *= Math.exp(-98 / c.sampleRate);
      y = (ruido - bajo) * (0.034 + burbuja * 0.116) * Math.exp(-2.87 * t);
    } else if (tipo === 'palmada') {
      y = (0.165 * bajo + 0.096 * Math.sin(a * (249 + 7 * i - 588 * t))) * Math.exp(-35 * t);
    } else if (tipo === 'vuelta') {
      y = 0.168 * bajo * Math.sin((Math.PI * t) / duracion) ** 2;
    } else {
      const f = tipo === 'plato' ? 583 : 889;
      y = 0.043 * (Math.sin(f * a) + 0.614 * Math.sin(1.502 * f * a)) * Math.exp(-13 * t);
      if (tipo === 'lista' && t > 0.094) y += 0.046 * Math.sin(f * 1.336 * a) * Math.exp(-14 * (t - 0.094));
    }
    datos[k] = y * Math.min(1, t * 513, (duracion - t) * 118);
  }
  const muestra = c.createBufferSource();
  muestra.connect(destination);
  muestra.buffer = buffer;
  let activa = true;
  muestra.onended = () => {
    activa = false;
    muestra.disconnect();
  };
  muestra.start();
  return () => {
    if (activa) {
      activa = false;
      muestra.stop();
      muestra.disconnect();
    }
  };
}
