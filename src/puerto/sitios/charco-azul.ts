import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { colada, malpais, matos } from '../azul/risco';
import { charcos } from '../azul/cueva';
import { escaleras, varas } from '../azul/senda';
import { mirador } from '../azul/estrellas';
import { rompiente } from '../azul/eco';
import { rociones } from '../azul/agua';

export function trazarAzul(t: Taller): Sitio {
  const o = obras(t);
  const l = colada(o);
  malpais(o, l);
  escaleras(o, l);
  varas(o);
  const luz = charcos(o, l);
  const cielo = mirador(o, l);
  matos(o, l);
  o.cerrar();
  const olas = rociones(o),
    eco = rompiente(t.audio);
  return {
    hitos: o.hitos,
    recortables: o.recortables,
    amarres: [],
    enSeco: [],
    callar: eco.callar,
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, _detalle, noche = 0) {
      if (dt > 0) eco.actualizar(tiempo, pos.x, pos.z);
      else eco.callar();
      luz(tiempo, reducir, noche);
      cielo(tiempo, reducir, noche);
      olas(tiempo, reducir, noche);
    },
  };
}
