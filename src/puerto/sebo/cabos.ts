import type { Taller } from '../maqueta';

type Timbre = 'tabla' | 'jable' | 'muelle' | 'cabo' | 'remo';

/** Un golpe seco, arena fina rozando la bota o el pequeño eco
 * metálico del cabo. Cada muestra se sintetiza una vez al necesitarla. */
export function muestra(c: AudioContext, tipo: Timbre) {
  const madera = tipo === 'tabla' || tipo === 'remo';
  const longitud = tipo === 'cabo' ? 0.658 : madera ? 0.296 : 0.174;
  // La madera resuena más que el suelo. El remo conserva su golpe original.
  const pisada = tipo !== 'cabo' && tipo !== 'remo';
  const nivel = tipo === 'tabla' ? 0.2 : pisada ? 0.4 : 1;
  const ataque = pisada ? 125 : 618;
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * longitud), c.sampleRate);
  const onda = b.getChannelData(0);
  let semilla = 93,
    lento = 0,
    medio = 0;
  const pasoRapido = 1 - Math.exp(-(pisada ? 7800 : 12108) / c.sampleRate),
    pasoLento = 1 - Math.exp(-2317 / c.sampleRate);
  const { PI, sin, min, exp } = Math;
  for (let i = 0; i < onda.length; i++) {
    const t = i / c.sampleRate;
    const ruido = (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 2147483648 - 1;
    medio += (ruido - medio) * pasoRapido;
    lento += (ruido - lento) * pasoLento;
    const resbalar = (medio - lento) * 0.137;
    const fase = 2 * PI * t;
    let y: number;
    if (tipo === 'cabo') {
      y =
        (0.026 * sin(1142 * fase) + 0.019 * sin(1175 * fase) + 0.008 * sin(2549 * fase)) * exp(-10 * t) +
        0.06 * lento * exp(-152 * t);
    } else if (madera) {
      y =
        (0.081 * sin(184 * fase) + 0.034 * sin(435 * fase) + 0.017 * sin(813 * fase)) * exp(-29 * t) +
        0.081 * medio * exp(-38 * t);
    } else {
      const jable = tipo === 'jable';
      const fuerza = jable ? 0.496 + 0.175 * sin(fase * 28) + 0.09 * sin(fase * 69) : 0.277;
      y =
        (0.12 * lento + 0.038 * sin((jable ? 86 : 135) * fase)) * exp(-50 * t) + resbalar * fuerza * exp(-(jable ? 14 : 44) * t);
    }
    onda[i] = y * nivel * min(1, t * ataque, (longitud - t) * 215);
  }
  return b;
}

export function oirPuerto(audio: Taller['audio']) {
  const muestras = new Map<Timbre, AudioBuffer>();
  const voces = new Set<AudioBufferSourceNode>();
  function sonar(tipo: Timbre, velocidad = 1) {
    const salida = audio?.();
    if (!salida || salida.context.state !== 'running') return;
    const { context: c, destination } = salida;
    const buffer = muestras.get(tipo) ?? muestra(c, tipo);
    muestras.set(tipo, buffer);
    const fuente = c.createBufferSource();
    fuente.buffer = buffer;
    fuente.playbackRate.value = velocidad;
    fuente.connect(destination);
    voces.add(fuente);
    fuente.onended = () => {
      if (voces.delete(fuente)) fuente.disconnect();
    };
    fuente.start();
  }
  let proximo = 0.634,
    golpe = 0;
  function cabos(dt: number, cerca: boolean) {
    if (!cerca) {
      proximo = 0.634;
      golpe = 0;
      return;
    }
    proximo -= dt;
    if (proximo <= 0) {
      sonar('cabo', golpe % 2 ? 1.031 : 0.97);
      proximo = [0.216, 3.126, 0.344, 5.386, 0.634, 4.163][golpe % 6];
      golpe++;
    }
  }
  function callar() {
    for (const fuente of voces) {
      fuente.stop();
      fuente.disconnect();
    }
    voces.clear();
    muestras.clear();
  }
  return { sonar, cabos, callar };
}
