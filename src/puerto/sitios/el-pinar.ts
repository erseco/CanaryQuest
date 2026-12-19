import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { alturaPaseo } from '../paseo';
import { terreno } from './terreno';
import { obras } from './pinar-taller';
import { calles, mirador } from './pinar-paseo';
import { campo } from './pinar-campo';
import { casas } from './pinar-casas';
import { mentidero } from './mentidero';
import { sanAntonio } from './san-antonio';

/** Taibique. El Mentidero es la parte alta del paseo y San Antonio la baja. */
export function trazarElPinar(t: Taller): Sitio {
  const o = obras(t);
  const tierra = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  o.recortables.push(tierra);
  const altura = terreno(t, 'el-pinar', [-69, -45, 72, 81],
    (x, z) => 6.87 - 0.157 * z - 0.071 * x + 1.19 * Math.sin(x * 0.31) * Math.cos(0.255 * z),
    tierra, 1.113, (x, y, z) => new T.Color(z < 6 ? '#92924f' : '#b28e59')
      .multiplyScalar(0.88 + 0.15 * Math.sin(x * 0.54 + y * 0.61) + 0.13 * t.azar()),
    (x, z, y) => {
      // Mantener la ladera por debajo de las dos cuestas donde la
      // plataforma horizontal de la plaza descansa sobre el muro.
      if (z > 3.91 && z < 14.847 && (Math.abs(x + 7) < 1.94 || Math.abs(x - 10.12) < 1.94))
        return Math.min(y, alturaPaseo(x < 0 ? -8 : 11,z,'el-pinar') - 0.142);
      return y;
    });
  calles(o);
  mirador(o);
  mentidero(o);
  const campanas = sanAntonio(o);
  casas(o);
  campo(o, altura);
  o.cerrar();
  let repique = 0;
  return {
    amarres: [], enSeco: [], hitos: o.hitos, recortables: o.recortables,
    actualizar(dt, _tiempo, _pos, _hablar, _npc, reducir, _fase, _viajero, detalle) {
      repique = detalle?.tema === 'campanas' && !reducir ? repique + dt : 0;
      campanas(repique);
    },
  };
}
