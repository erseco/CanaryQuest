import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { plantar } from '../sabinar/sabina';
import { dehesa } from '../sabinar/dehesa';
import { pastos } from '../sabinar/pastos';
import { aire } from '../sabinar/aire';
import { caminero } from '../sabinar/bisbita';
import { pista } from '../sabinar/pista';

export function trazarSabinar(t: Taller): Sitio {
  const o = obras(t);
  dehesa(o);
  const sabina = plantar(o),
    abrigo = plantar(o, true);
  pista(o);
  const viento = pastos(o),
    ave = caminero(o),
    sonido = aire(t.audio);
  o.cerrar();
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    callar: sonido.callar,
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle) {
      if (dt <= 0) {
        sonido.callar();
        return;
      }
      sabina(tiempo, reducir);
      abrigo(tiempo, reducir);
      viento(tiempo, reducir);
      const p = ave(dt, pos.x, pos.z, reducir);
      sonido.actualizar(tiempo, p.reloj, pos.x, pos.z);
      if (detalle?.tema === 'sabinar' && detalle.motivo === 'ave') {
        detalle.x = p.x;
        detalle.z = p.z;
        detalle.y = 2.408 - 0.082 * p.pico;
      }
    },
  };
}
