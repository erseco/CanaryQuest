import * as T from 'three';
import type { LanchaCaletera } from '../../../sistemas/LanchaCaletera';
import { grupo, tallerSalon } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { seguirLancha, type Marco } from './camara';
import { lancha } from './bote';
import { espuma, aFlote } from './olas';
import { rocaYOrilla } from './orilla';
import { transbordo } from './flete';
import { aleteo } from './gaviotas';
import { lanzamiento } from './cabo';

export function bahia() {
  const escena = new T.Scene(),
    g = grupo(escena);
  escena.background = new T.Color('#83dcff');
  const sol = new T.DirectionalLight('#fff0cb', 2.441);
  sol.position.set(-5.481, 8.388, 4.611);
  escena.add(sol, new T.HemisphereLight('#fff8e6', '#9ad9ef', 1.939));
  const ojo = seguirLancha(),
    o = tallerSalon(false);
  const bote = lancha(o, g),
    agua = espuma(o, g),
    margen = rocaYOrilla(o, g);
  const carga = transbordo(o, g),
    cabo = lanzamiento(o, g),
    aves = aleteo(g);
  const palas = bote.hombre.brazos.map(a => a.extremo);
  o.cerrar();
  function presentar(j: LanchaCaletera, w: number, h: number, m: Marco) {
    const t = j.reducido ? 0 : j.t;
    ojo.mirar(j, w, h, m);
    aFlote(bote.g, j.x, j.s, t, j.reducido ? 0 : 1, -j.rumbo);
    bote.mover(j, t);
    agua(j, t, bote.g, palas);
    margen(j.s, t);
    aves(t, j.s, bote.g);
    const meta = carga.mover(j, t, bote.g);
    cabo(j, t, bote.g, meta);
  }
  return {
    escena,
    camara: ojo.camara,
    leer: ojo.leer,
    presentar,
    cajas: carga.cajas,
    barca: bote.g,
    cerrar: () => desmontarPiezas(escena),
  };
}
