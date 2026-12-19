import type { SalidaSilbo } from '../../vozSilbo';
import type { Guayota } from '../../../sistemas/Guayota';
const { PI, cos, sin, ceil, exp, min, max } = Math;
type Voz = Guayota['sonidos'][number];
const tonos = [293.665, 329.628, 369.994, 440, 493.883, 587.33, 659.255, 739.988];
const tiempos: Record<Voz, number> = {
  salto: 0.224,
  aviso: 0.356,
  grieta: 0.397,
  quemadura: 0.333,
  soplo: 0.524,
  escudo: 0.393,
  fallo: 0.446,
  golpe: 0.369,
  devuelto: 0.911,
  libre: 2.021,
};
export function tambores(salida: () => SalidaSilbo | undefined, efecto: (fin: boolean) => void) {
  const vivas = new Set<AudioBufferSourceNode>();
  function sonar(voz: Voz, n: number) {
    const canal = salida();
    if (!canal || canal.context.state !== 'running') {
      if (voz === 'devuelto' || voz === 'libre') efecto(voz === 'libre');
      return;
    }
    const { context: c, destination } = canal;
    const largo = tiempos[voz],
      frecuencia = tonos[min(n, 7)];
    const buffer = c.createBuffer(1, ceil(c.sampleRate * largo), c.sampleRate),
      d = buffer.getChannelData(0);
    function cuerda(t: number, f: number) {
      if (t < 0) return 0;
      const a = 2 * PI * t * f;
      return (
        min(1, t * 391) *
        exp(-4.911 * t) *
        (0.163 * sin(a) + 0.082 * sin(a * 2.013) * exp(-8 * t) + 0.028 * sin(3.127 * a))
      );
    }
    let aire = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / c.sampleRate,
        u = t / largo;
      aire += 0.194 * (2 * Math.random() - 1 - aire);
      const tambor = (base: number) =>
        0.195 * exp(-9.57 * t) * (sin(2 * PI * base * t * (1 + 0.295 * exp(-26 * t))) + 0.208 * aire);
      let v: number;
      if (voz === 'libre') {
        v = 0;
        for (let k = 0; k < 8; k++) v += 0.562 * cuerda(t - 0.129 * k, tonos[k]);
        v += cuerda(t - 1.09, 293.665) + cuerda(t - 1.146, 440);
      } else if (voz === 'devuelto') v = cuerda(t, frecuencia) + 0.57 * cuerda(t - 0.137, frecuencia * 1.5);
      else if (voz === 'aviso') v = tambor(117) + 0.264 * cuerda(t - 0.123, 146.832);
      else if (voz === 'grieta') v = tambor(83) + aire * 0.188 * exp(-8.34 * t);
      else if (voz === 'escudo') v = 0.782 * cuerda(t, frecuencia * 1.5);
      else if (voz === 'golpe') v = tambor(183) + 0.455 * cuerda(t, frecuencia);
      else {
        const f =
          voz === 'salto'
            ? 244 + 213 * u
            : voz === 'soplo'
              ? 187 - 82 * u
              : voz === 'fallo'
                ? 293 - 106 * u
                : 366 - 134 * u;
        v = sin(PI * u) * (0.097 * cos(2 * PI * f * t) + aire * (voz === 'soplo' ? 0.313 : 0.157));
      }
      d[i] = 0.896 * v * max(0, min(1, t * 337, (largo - t) * 57));
    }
    const a = c.createBufferSource();
    a.buffer = buffer;
    a.connect(destination);
    a.onended = () => {
      if (vivas.delete(a)) a.disconnect();
    };
    vivas.add(a);
    a.start();
  }
  return {
    sonar,
    callar() {
      for (const a of vivas) {
        a.onended = null;
        a.stop();
        a.disconnect();
      }
      vivas.clear();
    },
  };
}
