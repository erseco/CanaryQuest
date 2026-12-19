import * as T from 'three';
import type { Remolque } from '../../sistemas/Remolque';
import { desmontarPiezas } from '../piezas';
import { nivel, type flotaDeCorcho } from './flota';
import { camaraCharcos, type Ventana } from './camara';
import { nadador } from './nadador';
import { boyas, cabo } from './boyas';
import { estelas } from './estela';

export type Charcos = {
  escena: T.Scene;
  viajero: T.Group;
  sol: T.DirectionalLight;
  corchos: ReturnType<typeof flotaDeCorcho>;
  animar: (dt: number, t: number, camara: T.PerspectiveCamera, quieto: boolean) => void;
};

/** Cambia la cámara sobre las propias piscinas. Los barcos y el sol
 * pertenecen al paseo, solo se retira el material de natación. */
export function escenaBrazadas({ escena, viajero, sol, corchos, animar }: Charcos) {
  const equipo = new T.Group();
  const jugador = nadador(),
    { marcar, flecha } = boyas(equipo),
    vista = camaraCharcos(flecha),
    atar = cabo(equipo),
    rastro = estelas(equipo);
  const aPie = viajero.visible;
  viajero.visible = false;
  equipo.add(jugador.raiz);
  escena.add(equipo);
  let t = 0,
    sombra = -1;
  function pintar(j: Remolque, dt: number, w: number, h: number, ventana: Ventana) {
    const { escala: e } = j.piscina;
    const i = j.tramo;
    corchos.activa = i;
    const y = nivel(i),
      p = j.nadador,
      b = j.barco;
    if (!j.pausado && !j.turnos) t += dt;
    const tiempo = j.turnos ? 0 : t;
    vista.encuadrar(i, w, h, ventana);
    animar(j.pausado || j.turnos ? 0 : dt, tiempo, vista.camara, j.turnos);
    const m = corchos.figuras[i];
    m.position.set(b.x, y + 0.015 * Math.sin(tiempo * 3.1), b.z);
    const cabeceo = Math.sin(tiempo * 3.287);
    m.rotation.set(0.059 * cabeceo + 0.068 * Math.min(1, j.tiron * 2), b.giro, 0.061 * Math.sin(tiempo * 2.489), 'YXZ');
    jugador.raiz.position.set(p.x, y, p.z);
    jugador.raiz.rotation.y = p.giro;
    jugador.raiz.scale.setScalar(e);
    jugador.mover(j.brazada, j.empuje, tiempo);
    marcar(j, y, tiempo, j.turnos, vista.camara);
    atar(j, y);
    rastro(j, y, tiempo, j.turnos);
    if (j.turnos || t - sombra > 0.135) {
      sol.shadow.needsUpdate = true;
      sombra = t;
    }
  }
  function cerrar() {
    viajero.visible = aPie;
    corchos.activa = -1;
    corchos.mecer(t);
    sol.shadow.needsUpdate = true;
    escena.remove(equipo);
    desmontarPiezas(equipo);
  }
  return { ...vista, pintar, cerrar };
}
