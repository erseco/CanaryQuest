import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { cantera } from '../timijiraque/cantera';
import { bajada } from '../playas/bajada';
import { merendero } from '../playas/merendero';
import { orilla } from '../playas/orilla';
import { circo } from '../playas/circo';
import { vuelvepiedras } from '../playas/vuelvepiedras';
import { ronda } from '../playas/ronda';

export function trazarPlayas(t: Taller): Sitio {
  const o = obras(t),
    c = cantera(o);
  bajada(o, c);
  const patio = merendero(o, c);
  const espuma = orilla(o, c);
  circo(o, c);
  c.cerrar().name = 'Terrazas y costa de Las Playas';
  o.cerrar();
  const ave = vuelvepiedras(o),
    sonido = ronda(t.audio);
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    callar: sonido.callar,
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0) {
      if (dt <= 0) {
        sonido.callar();
        return;
      }
      const mirar = detalle?.motivo === 'vuelvepiedras';
      const v = ave(dt, reducir, mirar ? detalle.vuelo : undefined);
      const pausa = !!detalle?.vuelo?.pausa;
      const reloj = reducir ? 1.47 : tiempo;
      patio(reloj, detalle?.motivo === 'libro');
      espuma(reloj, noche);
      sonido.actualizar(tiempo, pos.x, pos.z, detalle?.motivo, pausa);
      if (mirar) {
        detalle.x = v.x;
        detalle.y = v.y;
        detalle.z = v.z;
      }
    },
  };
}
