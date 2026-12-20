import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { paredones } from '../pena/basaltos';
import { costa, escollera } from '../pozo/costa';
import { calle } from '../pozo/calle';
import { paseo } from '../pozo/plaza';
import { balneario } from '../pozo/balneario';
import { casas, lavaderos } from '../pozo/casas';
import { brocal } from '../pozo/brocal';
import { ensenada } from '../pozo/olas';

export function trazarPozo(t: Taller): Sitio {
  const o = obras(t),
    m = paredones(o);
  costa(o, m);
  calle(o, m);
  paseo(o, m);
  balneario(o, m);
  casas(o, m);
  lavaderos(o, m);
  const polea = brocal(o);
  escollera(t);
  m.cerrar();
  o.cerrar();
  const mar = ensenada(o);
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    callar: mar.callar,
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, _detalle, noche = 0) {
      polea(tiempo, reducir);
      mar.actualizar(dt, tiempo, pos.x, pos.z, reducir, noche);
    },
  };
}
