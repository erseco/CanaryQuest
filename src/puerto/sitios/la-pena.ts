import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { bancales, barandas } from '../pena/andenes';
import { paredones } from '../pena/basaltos';
import { edificio } from '../pena/mirador';
import { paisaje } from '../pena/golfo';
import { plantar } from '../pena/jardines';
export function trazarPena(t: Taller): Sitio {
  const o = obras(t),
    muros = paredones(o);
  bancales(o);
  barandas(o, muros);
  const puerta = edificio(o, muros);
  plantar(o);
  const valle = paisaje(t);
  muros.cerrar();
  o.cerrar();
  return {
    fachadas: [puerta],
    paisajeExterior: valle.escena,
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    actualizar(dt, _tiempo, _pos, _dialogo, _hablar, reducir, _fase, _viajero, _detalle, noche) {
      valle.actualizar(dt, reducir, noche);
    },
  };
}
