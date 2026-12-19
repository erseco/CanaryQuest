import type { Taller, Sitio } from '../maqueta';
import { obras } from './pinar-taller';
import { pilon } from '../teide/pilon';
import { mesaDeRumbo } from '../teide/siete';
import { camino } from '../teide/camino';
import { teleferico } from '../teide/teleferico';

export function trazarTeide(t: Taller): Sitio {
  const o = obras(t);
  const cielo = pilon(o);
  camino(o);
  const cabinas = teleferico(o);
  const iluminarBrujula = mesaDeRumbo(o);
  o.cerrar();
  return {
    amarres: [],
    enSeco: [],
    hitos: o.hitos,
    iluminarBrujula,
    recortables: o.recortables,
    actualizar(dt, tiempo, _pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche, segunda) {
      cielo(reducir ? 0 : tiempo, noche ?? 0);
      cabinas(dt, !!reducir, detalle, !!segunda);
    },
  };
}
