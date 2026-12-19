import { rastros } from '../sebo/pisadas';
import { obras } from './pinar-taller';
import { ferry } from './ferry';
import { casas, iglesia } from '../sebo/casas';
import { jable } from '../sebo/jable';
import { puerto, AMARRES } from '../sebo/puerto';
import { peces, barquilla, lonja } from '../sebo/hitos';
import type { Taller, Sitio } from '../maqueta';

/** Caleta de Sebo, Teguise. Se llega por El Río y se sale por el mismo atraque. */
export function trazarSebo(t: Taller): Sitio {
  const o = obras(t);
  jable(o);
  puerto(o);
  casas(o);
  iglesia(o);
  lonja(o);
  barquilla(o, -15.218, 2.383, '#198972');
  barquilla(o, -8.633, 2.879, '#106fa2');
  peces(o);
  o.cerrar();
  const barco = ferry(8.863, 8.471, 0, 'romero');
  const pasos = rastros(t);
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: AMARRES,
    enSeco: [],
    ferry: barco,
    pisar: pasos.pisar,
    callar: pasos.callar,
    actualizar(dt, _tiempo, pos, _dialogo, _hablar, reducir) {
      pasos.actualizar(dt, pos.x, pos.z, reducir);
    },
  };
}
