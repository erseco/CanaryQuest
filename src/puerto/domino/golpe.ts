import type { SalidaSilbo } from '../vozSilbo';

/** Golpe corto de una esquina y resonancia de la madera. El segundo
 * impacto llega un instante después al asentarse la ficha. */
export function golpe(salida: SalidaSilbo | undefined, tino: boolean) {
  if (!salida || salida.context.state !== 'running') return;
  const { context: c, destination } = salida;
  const duracion = 0.117;
  const tabla = c.createBuffer(1, Math.ceil(c.sampleRate * duracion), c.sampleRate);
  const onda = tabla.getChannelData(0);
  let semilla = 633;
  for (let i = 0; i < onda.length; i++) {
    const t = i / c.sampleRate;
    const fase = (tino ? 548 : 627) * 2 * Math.PI * t;
    const ruido = (semilla = (semilla * 16807) % 2147483647) / 2147483647 - 0.5;
    const seco = (Math.sin(fase * 2.35) + 1.2 * ruido) * Math.exp(-374 * t);
    const eco = t < 0.014 ? 0 : 0.649 * Math.sin(fase * 1.126) * Math.exp(-118 * (t - 0.014));
    onda[i] = 0.064 * (seco + Math.sin(fase) * Math.exp(-73 * t) + eco) * Math.min(1, t * 1205);
  }
  const muestra = c.createBufferSource();
  muestra.buffer = tabla;
  muestra.connect(destination);
  let activo = true;
  muestra.onended = () => {
    activo = false;
    muestra.disconnect();
  };
  muestra.start();
  return () => {
    if (activo) {
      activo = false;
      muestra.stop();
      muestra.disconnect();
    }
  };
}
