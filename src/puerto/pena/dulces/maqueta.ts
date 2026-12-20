import * as T from 'three';
import type { Quesadillas } from '../../../sistemas/Quesadillas';
import { desmontarPiezas } from '../../piezas';
import { utensilios, encimera, grupo, sin, cos, min, max } from './utensilios';
import { molinillo } from './molino';
import { fuente } from './moldes';
import { asar, caja } from './horno';
const angulo = 0.557;

type Marco = { x: number; y: number; w: number; h: number };
const medidas = [
  [3.027, 3.027, 0.262, 1.076],
  [2.907, 3.093, 0.326, 0.398],
  [2.905, 3.186, 0.322, 0.538],
  [4.664, 4.794, 0.907, 0.767],
];

export function cocina(etapa: number) {
  const escena = new T.Scene();
  escena.background = new T.Color('#49221b');
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 33);
  camara.position.z = 10;
  const horno = etapa === 2;
  const luz = new T.DirectionalLight('#fff0d9', horno ? 1.291 : 2.021);
  luz.position.set(-5.3, 3.8, 7.8);
  const g = grupo(escena);
  escena.add(luz, new T.HemisphereLight('#fff7e8', '#976666', horno ? 1.159 : 1.814));
  g.rotation.x = -angulo;
  const o = utensilios();
  if (!horno) encimera(g, o);
  const preparar = etapa === 0 ? molinillo(g, o) : etapa === 1 ? fuente(g, o, false) : horno ? asar(g, o) : undefined;
  const recuerdo = etapa === 3 ? caja(g, o) : undefined;
  o.cerrar();
  let px = 0,
    py = 0,
    k = 1;
  const [dx, dy, centro, alto] = medidas[etapa];
  function presentar(j: Quesadillas, w: number, h: number, m: Marco, giro = 0, elevacion = 0) {
    k = max(0.001, min(m.w / dx, m.h / dy));
    px = m.x;
    py = m.y + k * centro;
    camara.left = -px / k;
    camara.right = (w - px) / k;
    camara.top = py / k;
    camara.bottom = (py - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    preparar?.(j);
    recuerdo?.(j.reducido ? 0 : j.t, giro, T.MathUtils.clamp(elevacion, -0.32, 0.32));
  }
  function apuntar(x: number, y: number) {
    const u = (x - px) / k,
      v = ((py - y) / k - alto * sin(angulo)) / cos(angulo);
    return { a: Math.atan2(u, v), r: Math.hypot(u, v), x: u, y: v };
  }
  return { escena, camara, presentar, apuntar, cerrar: () => desmontarPiezas(escena) };
}
