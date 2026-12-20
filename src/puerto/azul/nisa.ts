import * as T from 'three';
import { AZUL } from '../../data/dialogos';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';
import type { Obras } from '../sitios/pinar-taller';
import { cestoDeMano } from './recuerdo';

export function cestera(o: Obras) {
  const nisa = persona(-12.183, -4.652, false, 'cestera');
  nisa.position.y = 0.312;
  o.cal(-12.46, -0.795, -4.655, 2.31, 2.212, 1.079, '#7f7062');
  const modelo = cestoDeMano(false),
    completo = cestoDeMano();
  for (const g of [modelo, completo]) {
    g.scale.setScalar(1.639);
    g.position.set(-11.981, 1.18, -3.591);
    g.rotation.y = -0.217;
  }
  const { pieza: p, reunir } = tallerDePiezas(),
    vara = new T.Group();
  for (let i = 0; i < 3; i++) p(['#daa24e', '#9e512a', '#edb955'][i], 0, 0.024 * (i - 1), 0, 1.08 + i * 0.027, 0.023, 0.024);
  reunir(vara);
  nisa.add(vara);
  for (const g of [nisa, modelo, completo]) {
    o.t.escena.add(g);
    g.traverse(m => {
      if (m instanceof T.Mesh) o.marcar(AZUL.varas.nombre, m);
    });
  }
  function exponer(fin: boolean) {
    modelo.visible = !fin;
    completo.visible = fin;
  }
  exponer(false);
  return {
    exponer,
    trabajar(t: number, pos: T.Vector3, reducir: boolean, mirando: boolean) {
      const u = reducir ? 0 : Math.sin(2.748 * t),
        v = reducir ? 0 : Math.sin(1.527 * t);
      const cerca = T.MathUtils.smoothstep(pos.z, -2.16, 2.594);
      const x = Math.min(1, Math.max(-1, pos.x - nisa.position.x));
      const altura = 0.768 + 0.063 * v;
      const pendiente = 0.222 * u;
      const frente = 0.296 + 0.012 * u;
      nisa.bracear(0, 0, 0, reducir ? 0 : t);
      nisa.sujetar(altura, pendiente, frente, mirando ? 0.787 : x * (1 - cerca));
      nisa.cabeza.rotation.x = mirando ? -0.04 + 0.061 * v : 0.036 + 0.391 * cerca + 0.061 * v;
      vara.position.set(0, altura, frente);
      vara.rotation.z = Math.atan(pendiente);
    },
  };
}
