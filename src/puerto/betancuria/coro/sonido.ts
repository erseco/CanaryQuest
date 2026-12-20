import type { Soplo } from '../../../sistemas/VozBarro';
import type { SalidaSilbo } from '../../vozSilbo';

const { sin, PI, min, exp } = Math;

/** Aire en la boca de la réplica, respuesta más clara del pájaro
 * dorado y roce de la arena. Todas las muestras son síntesis local. */
export function muestraBarro(c: AudioContext, evento: Soplo) {
  const hz = c.sampleRate;
  const { tipo } = evento;
  const arena = tipo === 'arena',
    cierre = tipo === 'cierre',
    bien = tipo === 'acierto',
    modelo = tipo === 'modelo';
  const largo = cierre ? 1.946 : bien ? 0.674 : arena ? 0.182 : 0.567;
  const b = c.createBuffer(1, Math.ceil(largo * hz), hz);
  const a = b.getChannelData(0);
  const notas = cierre ? [220, 277.18263, 329.62756, 440] : bien ? [evento.hz, evento.hz * 2] : [evento.hz];
  let semilla = 412171,
    prev = 0;
  for (let i = 0; i < notas.length; i++) {
    const desde = Math.round(hz * i * (cierre ? 0.191 : 0.123));
    for (let n = desde; n < a.length; n++) {
      const t = (n - desde) / hz;
      const ang = 2 * PI * notas[i] * t;
      semilla = (Math.imul(1664525, semilla) + 1013904223) | 0;
      const r = semilla / 2147483648;
      const brisa = r - prev;
      prev = r;
      const borde = min(1, t * 47, ((a.length - n) * 23) / hz);
      if (arena) {
        a[n] = borde * brisa * 0.052 * exp(-12 * t) * (0.713 + 0.273 * sin(413 * t + 3.1 * sin(47 * t)));
      } else if (cierre || bien) {
        a[n] += borde * (0.143 * sin(ang) + 0.061 * sin(ang * 2) + 0.037 * sin(ang * 3.014)) * exp(-(bien ? 6.6 : 2.469) * t);
      } else {
        const aire = (modelo ? 0.002 : 0.014) * brisa * exp(-11 * t);
        const voz = 0.243 * sin(ang + 0.067 * sin(26 * t)) + (modelo ? 0.058 : 0.023) * sin(2 * ang) + 0.011 * sin(3 * ang);
        a[n] = borde * (aire + voz * exp(-2.817 * t));
      }
    }
  }
  return b;
}

export function soplosDelTrio(bus?: () => SalidaSilbo | undefined) {
  const vivos = new Map<AudioBufferSourceNode, GainNode>();
  const ultimos = new Map<Soplo['tipo'], { fuente: AudioBufferSourceNode; nivel: GainNode }>();
  let contexto: AudioContext | undefined;
  function callar() {
    for (const [f, g] of vivos) {
      f.onended = null;
      f.stop();
      f.disconnect();
      g.disconnect();
    }
    vivos.clear();
    ultimos.clear();
  }
  function sonar(e: Soplo) {
    const salida = bus?.();
    if (!salida || salida.context.state !== 'running') return false;
    const c = salida.context;
    if (c !== contexto) {
      callar();
      contexto = c;
    }
    const anterior = ultimos.get(e.tipo);
    if (anterior) {
      anterior.nivel.gain.setTargetAtTime(0, c.currentTime, 0.009);
      anterior.fuente.stop(c.currentTime + 0.048);
    }
    const fuente = c.createBufferSource(),
      nivel = c.createGain();
    fuente.buffer = muestraBarro(c, e);
    fuente.connect(nivel);
    nivel.connect(salida.destination);
    vivos.set(fuente, nivel);
    ultimos.set(e.tipo, { fuente, nivel });
    fuente.onended = () => {
      vivos.delete(fuente);
      if (ultimos.get(e.tipo)?.fuente === fuente) ultimos.delete(e.tipo);
      fuente.disconnect();
      nivel.disconnect();
      fuente.onended = null;
    };
    fuente.start();
    return true;
  }
  return { sonar, callar };
}
