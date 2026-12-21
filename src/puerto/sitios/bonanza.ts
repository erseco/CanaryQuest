import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { cantera } from '../timijiraque/cantera';
import { roque } from '../bonanza/roque';
import { tunel } from '../bonanza/tunel';
import { paseo, irama } from '../bonanza/apartadero';
import { sonidos } from '../bonanza/sonido';
import { espuma } from '../bonanza/rompiente';
import { charran } from '../bonanza/charran';
import { anfiteatro } from '../bonanza/anfiteatro';
export function trazarBonanza(t: Taller): Sitio {
  const o = obras(t),
    c = cantera(o);
  roque(o);
  const senales = tunel(o, c);
  paseo(o, c);
  irama(o, c);
  anfiteatro(o, c);
  c.cerrar();
  o.cerrar();
  const ave = charran(o);
  const mar = espuma(o);
  const sonido = sonidos(t.audio);
  return {
    callar: sonido.callar,
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0) {
      if (dt <= 0) {
        sonido.callar();
        return;
      }
      senales(tiempo, reducir);
      const mirar = detalle?.motivo === 'charran';
      const v = ave(dt, reducir, mirar ? detalle.vuelo : undefined);
      mar(reducir ? 1.761 : tiempo, v.t, noche);
      sonido.actualizar(tiempo, pos.x, pos.z, reducir ? tiempo : v.t, mirar, !!detalle?.vuelo?.pausa);
      if (mirar) {
        detalle.x = v.x;
        detalle.y = v.y;
        detalle.z = v.z;
      }
    },
  };
}
