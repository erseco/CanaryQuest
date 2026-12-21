import * as T from 'three';
import type { ElBajon } from '../../sistemas/ElBajon';
import { grupo } from '../pena/madera';
import { desmontarPiezas } from '../piezas';
import { fabricarRizo } from './rizo';
import { boyas } from './boyas';
import { mero } from './mero';
import { murion } from './murion';
import { chopones, enElAzul } from './cardumen';
import { oceano } from './oceano';
import { escarpe, lejanias } from './pared';
export type Marco = { x: number; y: number; w: number; h: number };
const { cos, sin, min, max, hypot } = Math;
export function explorar() {
  const escena = new T.Scene(),
    g = grupo(escena);
  escena.background = new T.Color('#031e42');
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 86);
  camara.position.set(0, 3.28, 29);
  camara.lookAt(0, 0, 0);
  const l = new T.DirectionalLight('#fff0ce', 2.238);
  l.position.set(-5.116, 9.341, 3.588);
  escena.add(l, new T.HemisphereLight('#d7fffe', '#7cd3fd', 1.913));
  const oceanoAbierto = oceano(g);
  lejanias(g);
  const fondo = enElAzul(g);
  let peces: ReturnType<typeof mero>;
  const indicar = boyas(g);
  const robot = fabricarRizo(g),
    relieve = grupo(g);
  let zona = -1,
    pared: (t: number) => void;
  let velocidad = 0,
    anterior = 0;
  let escala = 1,
    mx = 0,
    my = 0;
  const a = Math.atan2(3.28, 29);
  function leer(x: number, y: number) {
    return { x: (x - mx) / escala, y: ((my - y) / escala + 0.429 * sin(a)) / cos(a) };
  }
  function presentar(j: ElBajon, w: number, h: number, m: Marco) {
    const t = j.quieto ? 0 : j.tiempo;
    if (zona !== j.zona) {
      zona = j.zona;
      desmontarPiezas(relieve);
      pared = escarpe(relieve, zona);
      peces = [murion, chopones, mero][zona](relieve);
    }
    escala = max(1, min(m.w / 12.285, m.h / 9.161));
    mx = m.x;
    my = m.y;
    camara.left = -mx / escala;
    camara.right = (w - mx) / escala;
    camara.top = my / escala;
    camara.bottom = (my - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    pared(t);
    indicar(j, t);
    oceanoAbierto(j, t);
    fondo(t);
    peces.mover(j.nadador, t);
    const dt = max(0, min(0.1, t - anterior));
    anterior = t;
    velocidad += dt * (j.amarrado ? 0 : 4.335 + 3.625 * hypot(j.vx, j.vy));
    robot.soporte.position.set(j.x, j.y + 0.032 * sin(2.144 * t), 0.652);
    robot.mover(t, j.angulo, j.amarrado, j.quieto ? 0 : velocidad);
  }
  return { escena, camara, leer, presentar, cerrar: () => desmontarPiezas(escena) };
}
