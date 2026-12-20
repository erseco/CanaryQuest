import * as T from 'three';
import type { RespuestaFonda } from '../../../sistemas/RespuestaFonda';
import { tallerSalon, grupo, tea, nogal } from '../../pena/madera';
import { desmontarPiezas } from '../../piezas';
import { cantadora } from '../cantadora';
import { ojoDelPatio, type Marco } from './camara';
import { cordon, flores } from './cordon';
import { tablado } from './tablado';
import { palillo } from './palillo';
const { max, sin, min } = Math;

/** El tambor del viajero ocupa el primer plano. La cantadora y su
 * instrumento conservan escala, postura y timbres de la fonda. */
export function patioDeNela() {
  const escena = new T.Scene(),
    g = grupo(escena);
  escena.background = new T.Color('#104045');
  const o = tallerSalon(false);
  const { camara, medir, punto } = ojoDelPatio();
  const fondo = tablado(o, g);
  const tirilla = cordon(o, g);
  const fiesta = flores(o, g);
  const sombra = grupo(g, -0.934, 0.095, -0.403);
  o.sombra(0, 0, 0.919, 0.592);
  o.unir(sombra);
  const vecina = cantadora(o, g);
  vecina.cuerpo.position.set(-0.918, 0.108, -0.468);
  vecina.cuerpo.rotation.y = 0.183;
  const centro = grupo(g, 0.557, 0.529, 0.42);
  const { p, cilindro, viga, unir } = o;
  p('#502622', 0.527, -0.072, 0.446, 1.259, 0.018, 1.171, cilindro);
  for (const a of [-1, 1]) {
    viga(tea, [0.558 + 0.449 * a, -0.062, 0.598], [0.561 + 0.288 * a, 0.471, 0.384], 0.085);
    viga(nogal, [0.558 + 0.449 * a, -0.062, 0.218], [0.561 + 0.288 * a, 0.471, 0.475], 0.083);
  }
  p(tea, 0.555, 0.33, 0.32, 0.906, 0.128, 0.218);
  unir(g);
  const palo = palillo(o, centro);
  palo.caja.scale.setScalar(1.791);
  palo.caja.rotation.x = 0.866;
  o.cerrar();
  function presentar(j: RespuestaFonda, w: number, h: number, m: Marco) {
    const t = j.reducido ? 0 : j.t;
    const fin = j.parte === 'verso' || j.final;
    fondo(t, j.reducido);
    const f = j.gesto,
      voz = j.parte === 'nela' || fin ? 0.447 + 0.377 * sin(16.428 * t) : 0.019;
    vecina.colocar(t, f, j.reducido ? 0 : voz, j.reducido);
    vecina.membrana.material.emissiveIntensity = max(0, 1 - (j.t - j.mano) * 5.5) * 1.736;
    const golpe = max(0, 1 - (j.t - j.respuesta) * 4.283);
    const aro = j.parte === 'eco' ? (j.falta ? 0.529 : max(0.258, 0.694 - 0.862 * j.avance)) : 0;
    palo.colocar(j.ultima, golpe, aro, j.falta, j.reducido, j.parte === 'eco' && Math.abs(j.avance - 0.5) < 0.31);
    tirilla.mostrar(j);
    fiesta(fin ? j.t - j.premio : -1, j.reducido);
    const vozFinal = fin && !j.reducido ? sin(Math.PI * min(1, (j.t - j.premio) / 0.864)) : 0;
    vecina.cuerpo.rotation.z = 0.139 * vozFinal;
    medir(w, h, m);
  }
  function tocar(x: number, y: number, w: number, h: number) {
    return palo.apuntar(punto(x, y, w, h, palo.parche));
  }
  return {
    escena,
    camara,
    presentar,
    tocar,
    automatico: () => palo.apuntar(),
    cerrar: () => {
      tirilla.cerrar();
      desmontarPiezas(escena);
    },
  };
}
