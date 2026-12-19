import type { SalidaSilbo } from '../../vozSilbo';
import type { SonDelSol } from '../../../sistemas/SolDeMadera';

const { PI, sin, min, max, exp, ceil } = Math;
/** El disco silba al ir y al volver. Las notas al cobre del agua
 * se alargan en la galería del eco y bajan de registro en la fragua. */
export function acordes(salida: () => SalidaSilbo | undefined, efecto: (fin: boolean) => void) {
  const vivas = new Set<AudioBufferSourceNode>();
  function sonar(evento: SonDelSol, sala: number, n: number) {
    const medio = salida();
    if (!medio || medio.context.state !== 'running') {
      if (evento === 'luz' || evento === 'salida' || evento === 'toque') efecto(evento === 'salida');
      return;
    }
    const { context: c, destination } = medio;
    const metal = evento === 'luz' || evento === 'salida';
    const largo =
      evento === 'salida' ? 1.263 : metal ? (sala === 1 ? 1.154 : 0.843) : evento === 'roce' ? 0.096 : 0.301;
    const sonido = c.createBuffer(1, ceil(c.sampleRate * largo), c.sampleRate),
      datos = sonido.getChannelData(0);
    const base = [293.665, 369.994, 440, 587.33][min(n, 3)] * [1, 1.12246, 0.74915][sala];
    const nota = (t: number, f: number) => {
      if (t < 0) return 0;
      const a = 2 * PI * t * f;
      return (
        (0.149 * sin(a) + 0.045 * sin(a * 2.013) + 0.052 * sin(a * 2.706) * exp(-17 * t)) *
        min(1, 257 * t) *
        exp(-5.641 * t)
      );
    };
    let ruido = 0,
      a = 0;
    for (let i = 0; i < datos.length; i++) {
      const t = i / c.sampleRate,
        u = t / largo;
      ruido += 0.222 * (2 * Math.random() - 1 - ruido);
      let tono: number;
      if (evento === 'salida')
        tono = nota(t, 293.665) + nota(t - 0.134, 440) + nota(t - 0.311, 587.33) + nota(t - 0.422, 739.988);
      else if (metal) tono = nota(t, base) + (sala === 1 ? 0.553 * nota(t - 0.179, base * 1.003) : 0);
      else {
        const f =
          evento === 'susto'
            ? 381 - 283 * u
            : evento === 'brasa'
              ? 233 + 414 * u
              : evento === 'toque'
                ? 236 + 671 * u
                : evento === 'regreso'
                  ? 714 - 395 * u
                  : evento === 'roce'
                    ? 97 + 74 * u
                    : 326 + 262 * u;
        a += (2 * PI * f) / c.sampleRate;
        const aire = evento === 'disco' || evento === 'regreso' || evento === 'roce';
        tono = sin(PI * u) ** 1.306 * ((aire ? 0.043 : 0.105) * sin(a) + ruido * (aire ? 0.221 : 0.107));
      }
      datos[i] = tono * max(0, min(1, t * 282, (largo - t) * 64));
    }
    const f = c.createBufferSource();
    f.buffer = sonido;
    f.connect(destination);
    f.onended = () => {
      if (vivas.delete(f)) f.disconnect();
    };
    vivas.add(f);
    f.start();
  }
  return {
    sonar,
    callar() {
      for (const n of vivas) {
        n.onended = null;
        n.stop();
        n.disconnect();
      }
      vivas.clear();
    },
  };
}
