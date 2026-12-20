import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import type { Rincon } from '../../data/pueblos';
import { CANTO, pasosDeTabobo, POSADEROS } from '../../sistemas/Tabobo';
import { modeloTabobo } from './tabobo';
import { voz } from './reclamo';

export function abubilla(o: Obras) {
  const estado = pasosDeTabobo();
  const { raiz, mover } = modeloTabobo();
  const { callar, cantar } = voz(o.t.audio);
  const zona = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ visible: false }));
  zona.scale.set(0.352, 0.265, 0.182);
  zona.position.y = 0.211;
  zona.userData.sinRecorte = true;
  raiz.add(o.marcar(raiz.name, zona));
  o.t.escena.add(raiz);
  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle?: Rincon['detalle'], reverso = false) {
    const mirar = detalle?.motivo === 'tabobo';
    const modo = mirar ? (reverso ? 'seguir' : 'cerca') : detalle?.motivo === 'bronces' ? 'torre' : 'libre';
    const [x, , z] = POSADEROS.jardin;
    const distancia = Math.hypot(pos.x - x, pos.z - z);
    const v = detalle?.vuelo;
    const g = estado.avanzar(dt, modo, distancia, reducir, v);
    mover(g);
    if (mirar) {
      detalle.x = g.x;
      detalle.z = g.z;
      detalle.y = g.y + 0.22;
      if (v) v.amplitud = g.encuadre;
    }
    const cerca = mirar || (!detalle && Math.hypot(pos.x - g.x, pos.z - g.z) < 7.2);
    if (!dt || !cerca || !g.apoyo || g.apoyo === 'bronce' || v?.pausa || reducir) callar();
    else cantar(g.tiempo - CANTO, !!v?.lento);
  }
  return { actualizar, repique: estado.repique, callar };
}
