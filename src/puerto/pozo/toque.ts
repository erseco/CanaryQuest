import type { Timbre } from '../../sistemas/ToqueDelPozo';
import { efectosDeMaqueta } from '../muestras';
import type { SalidaSilbo } from '../vozSilbo';

/** Golpe en el centro, más cerca del aro y con el parche apagado.
 * Los modos del parche caen a velocidades distintas. Al principio
 * se oye también la madera del palo, brevísima y más aguda. */
export function muestraTambor(c: AudioContext, golpe: Timbre) {
  const grave = golpe === 'grave',
    seco = golpe === 'seco';
  const f = grave ? 111.4 : seco ? 167.5 : 135.9;
  const n = c.sampleRate;
  const b = c.createBuffer(1, Math.ceil(n * (seco ? 0.239 : 0.462)), n);
  const d = b.getChannelData(0);
  const { PI, sin, exp, min } = Math;
  let azar = 41147,
    ruido = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / n;
    azar = (Math.imul(1664525, azar) + 1013904223) >>> 0;
    ruido += (azar / 2147483648 - 1 - ruido) * 0.686;
    const paso = 2 * PI * f * (t + 0.0024 * (1 - exp(-72 * t)));
    const parche =
      (grave ? 0.218 : 0.126) * sin(paso) * exp(-(seco ? 29 : 12) * t) +
      (grave ? 0.088 : 0.157) * sin(paso * 1.594) * exp(-(seco ? 43 : 21) * t) +
      0.089 * sin(paso * 2.131) * exp(-29 * t) +
      0.042 * sin(paso * 2.645) * exp(-38 * t);
    const madera = (0.119 * sin(11561 * t) + 0.136 * ruido) * exp(-147 * t);
    d[i] = min(1, t * 899, (d.length - 1 - i) / (n * 0.031)) * (parche + madera);
  }
  return b;
}
export function oirTambor(salida?: () => SalidaSilbo | undefined) {
  return efectosDeMaqueta(muestraTambor, salida);
}
