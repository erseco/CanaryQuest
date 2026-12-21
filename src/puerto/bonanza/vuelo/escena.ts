import * as T from 'three';
import type { VueloBonanza } from '../../../sistemas/VueloBonanza';
import { MAR_ABIERTO } from '../../../sistemas/VueloBonanza';
import { EJE, MAR } from '../../sitios/bonanza-plano';
import { figuraCharran } from '../charran';
import { roque } from '../roque';
import { desmontarPiezas } from '../../piezas';
import { maniobrar } from './rumbo';
import { marDePlata } from './mar';
import { cardumen } from './banco';
import { rastros } from './estela';

export type Marco = { x: number; y: number; w: number; h: number };
export function piedra(g: T.Group) {
  let semilla = 241;
  const m = roque({
    t: { escena: g, azar: () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296 },
    marcar: (_n, m) => m,
    recortables: [],
  });
  m.geometry.translate(-EJE.x, -MAR, -EJE.z).rotateY(-EJE.angulo);
  return m;
}

export function paisaje() {
  const escena = new T.Scene(),
    mundo = new T.Group();
  escena.add(mundo);
  escena.background = new T.Color('#83d6ea');
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 178);
  const sol = new T.DirectionalLight('#ffe3b0', 2.313);
  sol.position.set(-5.83, 6.865, 4.114);
  const filo = new T.DirectionalLight('#ffe4ca', 1.598);
  filo.position.set(1.71, 2.053, -5.27);
  escena.add(sol, filo, new T.HemisphereLight('#e5faff', '#82d0de', 1.684));
  const arco = piedra(mundo);
  const ave = figuraCharran();
  mundo.add(ave.cuerpo);
  const fondo = marDePlata(mundo);
  const banco = cardumen(mundo, ave.cabeza);
  const rastro = rastros(mundo);
  let ancho = 1,
    alto = 1,
    lado = 1,
    pesca = true;
  const cursor = new T.Vector2(),
    rayo = new T.Raycaster(),
    plano = new T.Plane(),
    punto = new T.Vector3();
  function leer(x: number, y: number) {
    cursor.set((2 * x) / ancho - 1, 1 - (2 * y) / alto);
    rayo.setFromCamera(cursor, camara);
    rayo.ray.intersectPlane(plano, punto);
    return { x: punto.x * lado, y: pesca ? MAR_ABIERTO - punto.z * lado : punto.y };
  }

  function presentar(j: VueloBonanza, w: number, h: number, m: Marco) {
    ancho = w;
    alto = h;
    const toma = maniobrar(j);
    const { v, xCam, yCam, zCam, tam, inclinacion } = toma;
    const escala = Math.max(1, Math.min(m.w / 13.92, m.h / 8.926) / tam);
    lado = toma.lado;
    pesca = j.pesca;
    if (pesca) plano.setComponents(0, 1, 0, 0);
    else plano.setComponents(0, 0, 1, 0);
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.position.set(xCam, yCam + 62 * Math.sin(inclinacion), zCam + lado * 62 * Math.cos(inclinacion));
    camara.lookAt(xCam, yCam, zCam);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    ave.cuerpo.position.set(v.x, v.y, v.z);
    ave.volar(v);
    arco.visible = !(j.pesca && toma.remonte === 0);
    fondo(j, toma);
    banco(j, toma);
    rastro(j, toma);
  }
  return { escena, camara, leer, presentar, cerrar: () => desmontarPiezas(escena) };
}
