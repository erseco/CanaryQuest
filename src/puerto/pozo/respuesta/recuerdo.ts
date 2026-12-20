import * as T from 'three';
import type { TamborBolsillo } from '../../../sistemas/TamborBolsillo';
import { tallerSalon, grupo, caoba, junco, tea } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { palillo } from './palillo';
import { ojoDelPatio, type Marco } from './camara';
const { PI, cos, sin, max } = Math;

/** El recuerdo funciona también lejos del Pozo. Los tres círculos
 * responden como el tambor de la fonda, con el mismo palo articulado. */
export function recuerdo() {
  const escena = new T.Scene(),
    mesa = grupo(escena);
  escena.background = new T.Color('#276565');
  const { camara, medir, punto } = ojoDelPatio();
  const o = tallerSalon(false),
    { p, cilindro, cubo, unir } = o;
  const aro = grupo(mesa, 0, 1.127, -0.931);
  aro.rotation.x = -0.26;
  for (const [color, d, z] of [
    [caoba, 2.139, 0],
    [tea, 2.047, 0.042],
    ['#f5b963', 1.939, 0.067],
    ['#9c3826', 1.857, 0.086],
    ['#6c2c2d', 1.675, 0.113],
  ] as const) {
    p(color, 0, 0, z, d, 0.094, d, cilindro, PI / 2);
  }
  for (let k = 0; k < 32; k++) {
    const a = (PI * k) / 16;
    p(k % 2 ? '#e78232' : junco, 0.884 * cos(a), 0.884 * sin(a), 0.146, 0.074, 0.074, 0.023, cubo, 0, 0, a + PI / 4);
  }
  unir(aro);
  const colgante = grupo(mesa, 0, 0.952, 0);
  const tambor = palillo(o, colgante);
  tambor.caja.scale.setScalar(2.188);
  tambor.caja.rotation.x = 0.821;
  o.cerrar();
  const sol = new T.DirectionalLight('#ffefd0', 2.584);
  sol.position.set(-4.463, 6.12, 3.737);
  const borde = new T.DirectionalLight('#ffe699', 1.228);
  borde.position.set(1.663, 2.138, -3.663);
  escena.add(sol, borde, new T.HemisphereLight('#fff0d4', '#a2c0bf', 2.069));
  function presentar(j: TamborBolsillo, reducido: boolean, w: number, h: number, m: Marco) {
    const f = max(0, 1 - (j.t - j.golpe) * 3.916);
    tambor.colocar(j.ultimo, f, 0, false, reducido, false);
    const paso = j.sonando ? sin((j.indice * PI) / 4) : 0;
    aro.rotation.z = reducido ? 0 : 0.117 * paso + 0.037 * sin(j.t * 1.438);
    medir(w, h, m, true);
  }
  function tocar(x: number, y: number, w: number, h: number) {
    const p = punto(x, y, w, h, tambor.parche);
    return p ? tambor.apuntar(p) : undefined;
  }
  return {
    escena,
    camara,
    presentar,
    tocar,
    automatico: () => tambor.apuntar(),
    cerrar: () => desmontarPiezas(escena),
  };
}
