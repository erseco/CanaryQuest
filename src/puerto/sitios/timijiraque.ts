import { TIMIJIRAQUE } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { obras } from './pinar-taller';
import { cantera } from '../timijiraque/cantera';
import { tunel, figura } from '../timijiraque/tunel';
import { travesia } from '../timijiraque/travesia';
import { antigua } from '../timijiraque/tinor';
import { sonidos } from '../timijiraque/sonido';
import { lagarto } from '../timijiraque/lagarto';
import { bando } from '../timijiraque/vencejos';
import { salinas } from '../timijiraque/salinas';
import { plaza } from '../timijiraque/plaza';
import { rastros } from '../sebo/pisadas';
import { arena } from './timijiraque-plano';
import { olas } from '../timijiraque/olas';
import { riscos } from '../timijiraque/honduras';
import { rampas, playa, sombrillas, parque } from '../timijiraque/playa';
export function trazarTimijiraque(t: Taller): Sitio {
  const o = obras(t),
    c = cantera(o);
  travesia(o, c);
  tunel(o, c);
  figura(o);
  antigua(o, c);
  playa(o, c);
  rampas(o, c);
  sombrillas(o, c);
  parque(o, c);
  riscos(o, c);
  plaza(o, c);
  const pasos = rastros(t, {
    piso: (x, z) => (x > 7.106 && z > -11.402 && z < 22.978 ? 'jable' : 'muelle'),
    altura: arena,
    volcanica: true,
  });
  const ola = olas(o),
    nora = salinas(o),
    vencejos = bando(o),
    tizon = lagarto(o),
    sonido = sonidos(t.audio);
  c.cerrar();
  o.cerrar();
  // Los animales, el cartel del vencejo y la figura de bronce caben junto
  // al viajero. Conservar su silueta y dejar que el rayo decida quién está delante.
  const enteros = [TIMIJIRAQUE.figura, TIMIJIRAQUE.lagarto, TIMIJIRAQUE.vencejo];
  const materiales = new Set(
    o.hitos
      .filter(h => enteros.some(a => a.nombre === h.nombre))
      .flatMap(h => h.superficies)
      .map(a => {
        a.userData.sinRecorte = true;
        return a.material;
      }),
  );
  return {
    pisar: pasos.pisar,
    callar() {
      sonido.callar();
      pasos.callar();
    },
    hitos: o.hitos,
    recortables: o.recortables.filter(m => !materiales.has(m)),
    amarres: [],
    enSeco: [],
    actualizar(dt, tiempo, pos, _dialogo, _hablar, reducir, _fase, _viajero, detalle, noche = 0) {
      if (dt <= 0) {
        sonido.callar();
        pasos.callar();
        return;
      }
      pasos.actualizar(dt, pos.x, pos.z, reducir);
      ola(reducir ? 0.931 : tiempo, noche);
      const v = vencejos(dt, reducir, detalle?.motivo === 'vencejo' ? detalle.vuelo : undefined);
      const l = tizon(dt, reducir, detalle?.motivo === 'lagarto' ? detalle.vuelo : undefined);
      const p = detalle?.motivo === 'vencejo' ? v : detalle?.motivo === 'lagarto' ? l : undefined;
      if (p && detalle) {
        detalle.x = p.x;
        detalle.y = p.y;
        detalle.z = p.z;
      }
      sonido.actualizar(tiempo, pos.x, pos.z, reducir ? tiempo : v.t);
      nora(dt, reducir, pos, detalle?.motivo === 'pozo' || detalle?.motivo === 'salina');
    },
  };
}
