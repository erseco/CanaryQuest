import { salpicadura } from '../brazadas/salpicadura';
import { toqueDeBronce } from '../correo/campana';
import { oirPuerto } from '../sebo/cabos';
import type { SalidaSilbo } from '../vozSilbo';
import type { Maniobra } from './escena';

/** El tolete cruje al apoyar el remo. El chasquido del cabo señala
 * la captura y la campanilla cuenta los cestos al llegar a cubierta. */
export function oirBarca(salida?: () => SalidaSilbo | undefined) {
  const agua = salpicadura(salida),
    muelle = oirPuerto(salida);
  let num = 0,
    campana: (() => void) | undefined;
  function gesto(m: Maniobra, previo: number) {
    const antes = previo / m.duracion,
      t = m.transcurrido / m.duracion;
    const cruzar = (p: number) => antes < p && t >= p;
    const cobrar = m.tipo === 'cobrar';
    if (cruzar(0.124)) muelle.sonar(cobrar ? 'cabo' : 'tabla', cobrar ? 0.89 : 1.168);
    if (cruzar(cobrar ? 0.518 : 0.322)) agua.brazada(++num * Math.PI, cobrar ? 0.671 : 1);
    if (cobrar && cruzar(0.834)) muelle.sonar('tabla', 0.797);
  }
  function izar(n: number) {
    campana?.();
    campana = toqueDeBronce(salida?.(), [392, 494, 587][n - 1], 1.091);
  }
  function callar() {
    campana?.();
    campana = undefined;
    agua.parar();
    muelle.callar();
  }
  return { gesto, izar, callar };
}
