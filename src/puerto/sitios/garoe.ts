import { GAROE } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { monte } from '../garoe/monte';
import { canteria } from '../garoe/muro';
import { centro } from '../garoe/centro';
import { paseo } from '../garoe/senda';
import { pastos, lindes } from '../garoe/pastos';
import { paredones } from '../garoe/risco';
import { albercas } from '../garoe/albercas';
import { alisio, claro, lluvia } from '../garoe/lluvia';
import { herrerillo } from '../garoe/herrerillo';
import { ranita } from '../garoe/ranita';
import { sonidos } from '../garoe/sonido';
import { til } from '../garoe/til';

export function trazarGaroe(t: Taller): Sitio {
  const o = obras(t);
  const c = canteria(o);
  monte(o);
  centro(o, c);
  paseo(o, c);
  paredones(o, c);
  pastos(o);
  til(o);
  lindes(o);
  const luz = claro(o),
    sonido = sonidos(t.audio),
    bruma = alisio(o),
    agua = albercas(o, c),
    gota = lluvia(o),
    ave = herrerillo(o),
    rana = ranita(o);
  // Los animales y los postes estrechos se conservan al despejar la
  // ladera. El toque sigue comprobando si el viajero queda por delante.
  const chicos: string[] = [GAROE.herrerillo.nombre, GAROE.rana.nombre, GAROE.vuelta.nombre, GAROE.lomas.nombre];
  const integro = new Set(
    o.hitos
      .filter(h => chicos.includes(h.nombre))
      .flatMap(h => h.superficies)
      .map(m => {
        m.userData.sinRecorte = true;
        return m.material;
      }),
  );
  c.cerrar();
  o.cerrar();
  return {
    hitos: o.hitos,
    recortables: o.recortables.filter(m => !integro.has(m)),
    amarres: [],
    enSeco: [],
    callar: sonido.callar,
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0) {
      if (dt <= 0) {
        sonido.callar();
        return;
      }
      agua(reducir ? 0.173 : tiempo);
      gota(reducir ? 2.68 : tiempo);
      bruma(reducir ? 1 : tiempo, noche);
      luz(reducir ? 1 : tiempo, noche);
      const animal = detalle?.motivo;
      const h = ave(dt, reducir, animal === 'herrerillo' ? detalle?.vuelo : undefined);
      const r = rana(dt, reducir, animal === 'rana' ? detalle?.vuelo : undefined);
      sonido.actualizar(tiempo, pos.x, pos.z, reducir ? tiempo : h.t, reducir ? tiempo : r.t);
      if (detalle && (animal === 'herrerillo' || animal === 'rana')) {
        const p = animal === 'herrerillo' ? h : r;
        detalle.x = p.x;
        detalle.y = p.y;
        detalle.z = p.z;
      }
    },
  };
}
