import { caserio } from '../barba/caserio';
import { obras } from './pinar-taller';
import { costa, pisadasBarba } from '../barba/costa';
import { malpais, ladera } from '../barba/loma';
import { embarcadero } from '../barba/embarcadero';
import { caleras, aljibe, pozo } from '../barba/calera';
import type { Taller, Sitio } from '../maqueta';

/** De Caleta de Sebo al abrigo del muelle de Pedro Barba. */
export function trazarBarba(t: Taller): Sitio {
  const o = obras(t);
  const arena = costa(o);
  malpais(o);
  ladera(o);
  embarcadero(o);
  caserio(o);
  caleras(o);
  const regarAljibe = aljibe(o);
  const fuente = pozo(o);
  o.cerrar();
  const pasos = pisadasBarba(o);
  return {
    hitos: o.hitos,
    regarAljibe,
    recortables: [...o.recortables, arena],
    amarres: [],
    enSeco: [],
    pisar: pasos.pisar,
    callar: pasos.callar,
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir) {
      pasos.actualizar(dt, pos.x, pos.z, reducir);
      fuente(tiempo, reducir, pos.x < -52);
    },
  };
}
