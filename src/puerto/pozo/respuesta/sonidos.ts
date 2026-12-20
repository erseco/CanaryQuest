import type { Evento } from '../../../sistemas/RespuestaFonda';
import { efectosDeMaqueta } from '../../muestras';
import type { SalidaSilbo } from '../../vozSilbo';
import { muestraTambor } from '../toque';
/** El aviso de entrada es un golpecito de madera. Al terminar el verso
 * contestan cuerdas pulsadas. No se usa ninguna grabación. */
export function muestraRespuesta(c: AudioContext, evento: Evento) {
  if (evento === 'grave' || evento === 'abierto' || evento === 'seco') return muestraTambor(c, evento);
  const notas =
    evento === 'entrada'
      ? [831]
      : evento === 'falta'
        ? [349.23, 293.66]
        : evento === 'verso'
          ? [392, 493.88, 587.33]
          : [392, 493.88, 587.33, 659.26, 587.33, 784];
  const n = c.sampleRate;
  const paso = evento === 'falta' ? 0.189 : 0.127;
  const tiempo = evento === 'entrada' ? 0.137 : 0.751;
  const b = c.createBuffer(1, Math.ceil(n * (tiempo + (notas.length - 1) * paso)), n);
  const d = b.getChannelData(0);
  const { sin, PI, min, exp } = Math;
  for (const [j, hz] of notas.entries()) {
    const k = Math.round(n * paso * j);
    for (let i = 0; i < Math.floor(n * tiempo) && i + k < d.length; i++) {
      const t = i / n,
        a = 2 * PI * hz * t;
      const timbre =
        evento === 'entrada'
          ? 0.177 * exp(-49 * t) * (sin(a) + 0.572 * sin(2.713 * a))
          : 0.138 * exp(-6 * t) * (sin(a) + 0.388 * sin(2 * a + 0.017 * sin(32 * t)) + 0.127 * sin(3.008 * a));
      d[i + k] += timbre * min(1, t * 632, (tiempo - t) * 52, ((d.length - 1 - i - k) * 62) / n);
    }
  }
  return b;
}
export function escuchar(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestraRespuesta, salida);
}
