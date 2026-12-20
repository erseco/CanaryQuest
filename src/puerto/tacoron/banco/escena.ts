import * as T from 'three';
import type { BancoDeGueldes } from '../../../sistemas/BancoDeGueldes';
import { desmontarPiezas } from '../../piezas';
import { bajon } from './bajon';
import { seguirBanco, type Marco } from './camara';
import { cardumen } from './peces';
import { sombra } from './sombra';

export function ensenada() {
  const escena = new T.Scene(),
    tramo = new T.Group(),
    moviles = new T.Group();
  escena.background = new T.Color('#102946');
  const sol = new T.DirectionalLight('#fff0ce', 2.165);
  sol.position.set(-6.31, 9.127, 3.669);
  escena.add(sol, new T.HemisphereLight('#cfebff', '#7aacc2', 1.936), tramo, moviles);
  const ojo = seguirBanco(),
    grupo = cardumen(moviles),
    pintar = sombra(moviles);
  let zona = -1,
    oleaje: (t: number) => void;
  function presentar(j: BancoDeGueldes, w: number, h: number, m: Marco) {
    if (j.tramo !== zona) {
      desmontarPiezas(tramo);
      zona = j.tramo;
      oleaje = bajon(tramo, zona, j.canales);
    }
    ojo.colocar(j.s, w, h, m);
    oleaje(j.reducido ? 0 : j.t);
    grupo.pintar(j);
    pintar(j);
  }
  return { escena, camara: ojo.camara, leer: ojo.leer, presentar, cerrar: () => desmontarPiezas(escena) };
}
