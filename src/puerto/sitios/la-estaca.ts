import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { paredones } from '../pena/basaltos';
import { ferry } from './ferry';
import { barrio } from '../estaca/barrio';
import { pantalanes } from '../estaca/pantalanes';
import { estacion } from '../estaca/estacion';
import { balizas } from '../estaca/balizas';
import { varadero } from '../estaca/varadero';
import { muelles } from '../estaca/muelles';
import { FERRY } from './estaca-plano';

export function trazarEstaca(t: Taller): Sitio {
  const o = obras(t),
    m = paredones(o);
  barrio(o, m);
  muelles(o);
  estacion(o, m);
  const amarres = pantalanes(o);
  const mecer = varadero(o),
    luces = balizas(o);
  m.cerrar();
  o.cerrar();
  let reloj = 0,
    quieto = false,
    luz = -1;
  function actualizar(dt: number, noche: number, reducir: boolean) {
    if (quieto && reducir && luz === noche) return;
    if (!reducir) reloj += dt;
    mecer(reloj, reducir);
    luces(reloj, noche, reducir);
    quieto = reducir;
    luz = noche;
  }
  actualizar(0, 0, false);
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres,
    enSeco: [[2, -11.771, 0.346, -0.01, Math.PI / 2]],
    ferry: ferry(FERRY.x, FERRY.z, 0, 'fred-olsen'),
    actualizar(dt, _tiempo, _pos, _dialogo, _hablar, reducir, _fase, _viajero, _detalle, noche = 0) {
      actualizar(dt, noche, reducir);
    },
  };
}
