import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { relieve, losas } from '../reyes/relieve';
import { portada } from '../reyes/ermita';
import { patio } from '../reyes/patio';
import { laderas } from '../reyes/laderas';
import { abubilla } from '../reyes/abubilla';
import { caminos } from '../reyes/camino';

export function trazarReyes(t: Taller): Sitio {
  const o = obras(t);
  relieve(o);
  losas(o);
  patio(o);
  const { campanas, puerta } = portada(o);
  const paso = caminos(o),
    viento = laderas(o);
  const ave = abubilla(o);
  o.cerrar();
  return {
    fachadas: [puerta],
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    repicar(i) {
      campanas.repicar(i);
      ave.repique();
    },
    callar() {
      campanas.callar();
      ave.callar();
    },
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, _noche, reverso) {
      paso(pos.x, pos.z, reducir);
      viento(tiempo, reducir);
      ave.actualizar(dt, pos, reducir, detalle, reverso);
      campanas.actualizar(dt, dt > 0 && detalle?.motivo === 'bronces' && !!reverso, reducir);
    },
  };
}
