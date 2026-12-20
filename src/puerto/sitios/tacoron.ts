import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { paredones } from '../pena/basaltos';
import { colada } from '../tacoron/colada';
import { laderas } from '../tacoron/laderas';
import { veredas } from '../tacoron/veredas';
import { edificios } from '../tacoron/quiosco';
import { lajas } from '../tacoron/lajas';
import { picado } from '../tacoron/picado';
import { gueldes } from '../tacoron/gueldes';

export function trazarTacoron(t: Taller): Sitio {
  const o = obras(t),
    m = paredones(o);
  laderas(o);
  colada(o);
  veredas(o, m);
  edificios(o, m);
  lajas(o);
  const mar = gueldes(o);
  const vuelo = picado(o);
  m.cerrar();
  o.cerrar();
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    callar() {
      mar.callar();
      vuelo.callar();
    },
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0, reverso = false) {
      const paso = vuelo.actualizar(dt, pos, reducir, detalle, noche, reverso);
      mar.actualizar(dt, tiempo, pos.x, pos.z, reducir, noche, paso);
    },
  };
}
