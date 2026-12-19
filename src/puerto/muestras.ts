import type { SalidaSilbo } from './vozSilbo';

/** Una muestra por efecto y contexto. Al repetir un sonido se corta la
 * instancia anterior. La salida de música y su volumen los lleva Phaser. */
export function efectosDeMaqueta<Efecto extends string>(
  muestra: (c: AudioContext, evento: Efecto) => AudioBuffer,
  salida?: () => SalidaSilbo | undefined,
) {
  const muestras = new Map<Efecto, AudioBuffer>();
  const vivos = new Map<Efecto, AudioBufferSourceNode>();
  let ultimo: AudioContext | undefined;
  function cortar(efecto: Efecto) {
    const f = vivos.get(efecto);
    if (!f) return;
    f.onended = null;
    f.stop();
    f.disconnect();
    vivos.delete(efecto);
  }
  function callar() {
    for (const e of vivos.keys()) cortar(e);
  }
  function sonar(evento: Efecto) {
    const bus = salida?.();
    if (bus?.context.state !== 'running') return false;
    if (ultimo !== bus.context) {
      callar();
      muestras.clear();
      ultimo = bus.context;
    }
    cortar(evento);
    const sonido = muestras.get(evento) ?? muestra(ultimo, evento);
    muestras.set(evento, sonido);
    const f = ultimo.createBufferSource();
    f.buffer = sonido;
    f.connect(bus.destination);
    f.onended = () => {
      f.disconnect();
      if (vivos.get(evento) === f) vivos.delete(evento);
    };
    vivos.set(evento, f);
    f.start();
    return true;
  }
  return { sonar, callar };
}
