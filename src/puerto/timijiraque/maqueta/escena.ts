import * as T from 'three';
import type { Atuendo } from '../../../sistemas/Viajero';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { grupo } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { tallerDeSal, muros, corchos } from './rocas';
import { mirarSalinas, type Marco } from './camara';
import { superficie } from './agua';
import { salinero } from './viajero';
import { senales } from './senales';
import { riscos } from './cala';
import { repartidor } from './repartidor';
import { cristales } from './tajos';
import { bombas } from './bombas';
export function maqueta(ropa: Atuendo) {
  const escena = new T.Scene(),
    g = grupo(escena);
  escena.background = new T.Color('#115478');
  const o = tallerDeSal();
  const ojo = mirarSalinas();
  const sol = new T.DirectionalLight('#fff0cb', 2.238);
  sol.position.set(-5.116, 9.341, 3.588);
  escena.add(sol, new T.HemisphereLight('#fff7e6', '#9ee1eb', 1.883));
  muros(o, g);
  const agua = superficie(g),
    balsas = corchos(o, g),
    bombear = bombas(o, g);
  const vuelo = riscos(o, g);
  const dirigir = repartidor(o, g),
    sal = cristales(o, g);
  const andar = salinero(o, g, ropa),
    marcar = senales(g);
  o.cerrar();
  function presentar(j: AguaQueSube, w: number, h: number, m: Marco) {
    const t = j.reducido ? 0 : j.tiempo;
    ojo.mirar(j, w, h, m);
    agua(j, t);
    balsas(j, t);
    bombear(j, t);
    vuelo(t, j.reducido);
    dirigir(j, t);
    sal(j, t);
    andar(j, t);
    marcar(j, j.quieto ? 0 : t);
  }
  return { escena, camara: ojo.camara, leer: ojo.leer, presentar, cerrar: () => desmontarPiezas(escena) };
}
