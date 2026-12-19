import type { Taller, Sitio } from '../maqueta';
import { obras } from './pinar-taller';
import { explanada } from '../timanfaya/islote';
import { coladas } from '../timanfaya/relieve';
import { asadero, restaurante } from '../timanfaya/diablo';
import { demostracion } from '../timanfaya/vapor';
import { anden } from '../timanfaya/anden';
import { cuervoDelIslote } from '../timanfaya/vuelo';
import { mirador } from '../timanfaya/mirador';

export function trazarTimanfaya(t: Taller): Sitio {
  const o = obras(t);
  coladas(o);
  explanada(o);
  restaurante(o);
  const calor = asadero(o),
    vapor = demostracion(o),
    puerta = anden(o),
    frasco = mirador(o),
    ave = cuervoDelIslote(o);
  o.cerrar();
  return {
    amarres: [],
    enSeco: [],
    hitos: o.hitos,
    recortables: o.recortables,
    callar() {
      vapor.callar();
      ave.callar();
    },
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, _noche, segunda = false) {
      const s = reducir ? 0 : tiempo;
      calor(s);
      vapor.actualizar(dt, reducir, detalle?.motivo === 'vapor', segunda);
      puerta(dt, detalle?.motivo === 'guagua' || Math.hypot(pos.x - 11.78, pos.z - 0.53) < 1.86, reducir);
      frasco(dt, s, reducir, detalle, segunda);
      ave.actualizar(dt, pos, reducir, detalle, segunda);
    },
  };
}
