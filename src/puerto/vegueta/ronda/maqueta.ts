import * as T from 'three';
import { ANCHO, col, fila, otro, casillaCan, type Can } from '../../../sistemas/ParejasSantaAna';
import type { RondaCanes } from '../../../sistemas/RondaCanes';
import { desmontarPiezas } from '../../piezas';
import { sombra } from '../../teide/disco/chispas';
import { canDeRonda } from '../lumbre';
import { plazaSonada } from './plazas';
import { lucecillas } from './luces';

const { PI, sin, cos, min, max, hypot } = Math;
type Marco = { x: number; y: number; w: number; h: number };
const frente = 19 / hypot(19, 14),
  alto = 14 / hypot(19, 14),
  centro = 0.458;
export function maquetaDeRonda(j: RondaCanes) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 74);
  escena.background = new T.Color(['#191c39', '#291b3a', '#0d263b', '#221939'][j.plaza]);
  const natural = new T.DirectionalLight('#ffe3bb', 2.034);
  natural.position.set(-5.4, 8.48, 7.732);
  const luna = new T.DirectionalLight('#8ed5ff', 1.73);
  luna.position.set(6, 4, -3);
  escena.add(natural, luna, new T.HemisphereLight('#cfdeff', '#ad7c8e', 1.399));
  const patio = plazaSonada(j.plaza, j.datos);
  escena.add(patio.mesa);
  const iluminar = lucecillas(escena, j, patio);
  function poner(a: Can) {
    const modelo = canDeRonda(a === 1);
    const v = sombra(0.439);
    modelo.raiz.position.set(col(j.patas[a]), 0, fila(j.patas[a]));
    escena.add(modelo.raiz, v);
    return { ...modelo, pie: v, fase: 0, peso: 0, giro: 0 };
  }
  const perros = [poner(0), poner(1)];
  let w = 0,
    h = 0,
    cx = 0,
    cy = 0,
    k = 1;
  const rayo = new T.Raycaster(),
    dedo = new T.Vector2(),
    sitio = new T.Vector3(),
    suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function encuadrar(ancho: number, height: number, r: Marco) {
    const u = max(0.01, min(r.w / 9.746, r.h / 6.568));
    if (k === u && w === ancho && h === height && cx === r.x && cy === r.y) return;
    w = ancho;
    h = height;
    cx = r.x;
    cy = r.y;
    k = u;
    camara.left = -cx / k;
    camara.right = (w - cx) / k;
    camara.top = cy / k;
    camara.bottom = (cy - h) / k;
    camara.position.set(4, 19 + centro, 17);
    camara.lookAt(4, centro, 3);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  const pantalla = (x: number, z: number, y = 0) => ({
    x: cx + k * (x - 4),
    y: cy + k * ((z - 3) * frente - (y - centro) * alto),
  });
  function tocar(x: number, y: number) {
    const q = perros[otro(j.turno)].raiz.position;
    const cerca = pantalla(q.x, q.z, q.y + 0.537);
    // Dejar libre el centro de la losa de detrás incluso cuando el
    // perro espera sobre un pedestal elevado. El pie se reconoce por el rayo.
    if (hypot(cerca.x - x, cerca.y - y) <= k * 0.328) {
      j.cambiar();
      return;
    }
    dedo.set((x / w) * 2 - 1, 1 - (y / h) * 2);
    rayo.setFromCamera(dedo, camara);
    if (rayo.ray.intersectPlane(suelo, sitio)) {
      const i = casillaCan(Math.round(sitio.x), Math.round(sitio.z));
      if (i >= 0) j.ir(i);
    }
  }
  function animar(a: Can, dt: number, t: number, reducido: boolean) {
    const d = perros[a],
      v = d.raiz.position;
    const p = j.turno === a ? j.paso : undefined;
    const desde = j.patas[a],
      hasta = p?.hasta ?? desde,
      u = p?.avance ?? 0;
    const x = col(desde) + (col(hasta) - col(desde)) * u,
      z = fila(desde) + (fila(hasta) - fila(desde)) * u;
    const r = j.frente[a],
      direccion = Math.abs(r) === ANCHO ? (r > 0 ? 0 : PI) : Math.sign(r) * PI * 0.5;
    const giro = j.salida || (!p && j.activa(a)) ? (a === 0 ? 0.261 : -0.261) : direccion;
    const f = giro - d.giro;
    d.giro += Math.atan2(sin(f), cos(f)) * (reducido ? 1 : 1 - Math.exp(-dt * 22.684));
    d.raiz.rotation.y = d.giro;
    d.fase += hypot(x - v.x, z - v.z) * 5.482;
    d.peso += ((p ? 1 : 0) - d.peso) * (1 - Math.exp(-dt * 26.1));
    const arco = sin(PI * u);
    const bruma = p?.bruma ? arco : 0;
    const salto = p?.salto ? arco : 0;
    const fiesta = j.salida && !reducido ? max(0, sin(t * 7 + a * 2.176)) : 0;
    const borde = (i: number) => ('MS'.includes(j.datos.losa[i]) ? 0.169 : 'ms'.includes(j.datos.losa[i]) ? 0.126 : 0.013);
    const base = borde(desde) + (borde(hasta) - borde(desde)) * u;
    v.set(x, base + 0.152 * bruma + (reducido ? 0.218 : 0.794) * salto + 0.327 * fiesta, z);
    d.pie.position.set(x, base + 0.012, z);
    d.pie.material.opacity = 0.497 - 0.271 * salto;
    d.animar(t, d.fase, reducido ? 0 : d.peso * (1 - salto), salto, bruma, fiesta);
  }
  let fiesta = 0;
  function presentar(dt: number, w: number, h: number, m: Marco, reducido: boolean) {
    encuadrar(w, h, m);
    if (j.salida) fiesta += dt;
    const t = reducido ? 0 : j.t + fiesta;
    animar(0, dt, t, reducido);
    animar(1, dt, t, reducido);
    iluminar(dt, t, reducido, perros[j.turno].raiz.position);
  }
  return { escena, camara, presentar, tocar, pantalla, destruir: () => desmontarPiezas(escena) };
}
