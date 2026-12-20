import * as T from 'three';
import type { VueloCernicalo } from '../../../sistemas/VueloCernicalo';
import { cernicalo } from '../../julan/cernicalo';
import { desmontarPiezas } from '../../piezas';
import { mundo, RUMBO, ojo, acercar, saludo, indicar, type Marco } from './camara';
import { corriente, estelas } from './rachas';

const { PI, max, min, cos, sin, abs } = Math;
export type Valle = {
  escena: T.Scene;
  fondo: T.Group;
  actualizar: (dt: number, reducir: boolean) => void;
};

/** La visita, el restaurante y el vuelo comparten las mismas fincas,
 * el océano y el cielo. El único grupo propio es el ave con el viento. */
export function bajar(valle: Valle) {
  const nido = valle.fondo.position.clone();
  const raiz = new T.Group();
  const cuerpo = new T.Group();
  const ave = cernicalo();
  ave.raiz.position.y = -0.274;
  const plumaje = ave.superficies[0].material as T.MeshStandardMaterial;
  plumaje.color.setRGB(1.384, 1.228, 1.168);
  cuerpo.add(ave.raiz);
  const aire = corriente(),
    brisa = estelas();
  const vista = ojo();
  const { camara } = vista;
  raiz.add(cuerpo, aire.raiz, brisa.raiz);
  valle.escena.add(raiz);
  function presentar(j: VueloCernicalo, w: number, h: number, m: Marco, dt: number) {
    const t = j.reducido ? 0 : j.t,
      u = acercar(j),
      f = j.freno;
    const alabeo = j.reducido ? 0 : T.MathUtils.clamp(j.vx / 4.381, -1, 1);
    const mirar = T.MathUtils.clamp((j.meta.x - j.x) * 0.182, -0.66, 0.66);
    const brisaFuerte = min(1, abs(j.viento));
    const medir = j.mirando ? 1 : 0;
    const batida = j.reducido
      ? 0
      : min(
          1,
          0.071 + f * (0.693 - 0.364 * brisaFuerte) + 0.157 * max(0, sin(t * 2.7)) + 0.274 * max(0, -j.vs * 0.373),
        );
    const pos = mundo(j, cuerpo.position);
    pos.y += j.reducido ? 0 : 0.052 * sin(t * 3.112) + 0.046 * f * cos(t * 1.824);
    const salir = saludo(j);
    const giro = salir * 2.524 + u * [2.396, 2.739, 1.703, 2.986][max(0, j.vistos - 1)];
    cuerpo.rotation.set(
      (1 - f) * 0.176 + f * 0.01,
      PI - RUMBO - 0.854 * alabeo + giro,
      0.699 * alabeo + 0.042 * sin(t * 1.634),
      'YXZ',
    );
    cuerpo.scale.setScalar(1.364 + 0.398 * u);
    ave.colocar(t, {
      apertura: 1,
      batida,
      abanico: 0.14 + 0.709 * f + 0.131 * abs(alabeo),
      mirar: salir * 0.417 + (1 - salir) * mirar * 0.432 + 0.079 * sin(t * 3.71),
      buscar: f * (0.487 + 0.354 * medir - 0.332 * salir - 0.24 * u) + 0.073 * sin(t * 4.947),
      freno: f,
      voz: j.vista && !j.reducido ? max(0, 1 - 7 * abs(j.tiempoVista - 0.543)) : 0,
    });
    aire.actualizar(j);
    brisa.actualizar(j);
    vista.colocar(j, w, h, m);
    const p = camara.position;
    valle.fondo.position.set(p.x, min(0, p.y - 0.73), p.z);
    if (!j.pausa) valle.actualizar(dt, j.reducido);
    return indicar(vista.proyectar(j.meta, -0.614), m);
  }
  function cerrar() {
    raiz.removeFromParent();
    desmontarPiezas(raiz);
    valle.fondo.position.copy(nido);
  }
  return { presentar, cerrar, camara, tocar: vista.tocar, proyectar: vista.proyectar, cuerpo, ave };
}
