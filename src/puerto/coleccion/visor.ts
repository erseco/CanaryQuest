import * as T from 'three';
import { PIEZAS, type Postal } from '../../sistemas/Postal';
import { desmontarPiezas, tallerDePiezas } from '../piezas';
import { instrumento } from './instrumentos';
import { postalPuntagrande } from './postal';

type Ventana = { x: number; y: number; w: number; h: number };
const { PI, sin, cos, max } = Math;

function peana() {
  const { pieza, reunir } = tallerDePiezas();
  const base = new T.Group();
  const plato = new T.CylinderGeometry(0.5, 0.5, 1, 48);
  pieza('#42272a', 0, -0.162, 0, 2.178, 0.081, 2.178, plato);
  pieza('#a55f31', 0, -0.085, 0, 2.091, 0.154, 2.091, plato);
  pieza('#ebad4c', 0, -0.067, 0, 2.114, 0.038, 2.114, plato);
  pieza('#165b5f', 0, -0.021, 0, 2.007, 0.039, 2.007, plato);
  reunir(base);
  const filo = new T.Mesh(new T.TorusGeometry(1.038, 0.026, 6, 48), new T.MeshBasicMaterial({ color: '#ffdf74' }));
  filo.rotation.x = PI / 2;
  base.add(filo);
  const destellos = new T.Group();
  for (let i = 0; i < 10; i++) {
    const a = i * PI / 5;
    for (const l of [0, 1]) pieza('#ffe991', 1.174 * sin(a), 0.041 + (i % 3) * 0.115,
      1.174 * cos(a), l ? 0.125 : 0.03, l ? 0.047 : 0.236, 0.045);
  }
  reunir(destellos, false);
  base.add(destellos);
  plato.dispose();
  return { base, filo, destellos };
}

export function visorNaval() {
  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(28, 1, 0.05, 31);
  escena.background = new T.Color('#144355');
  const sol = new T.DirectionalLight('#fff0d6', 3.3);
  sol.position.set(-5.4, 8.5, 4.7);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.normalBias = 0.007;
  sol.shadow.mapSize.set(512, 512);
  Object.assign(sol.shadow.camera, { left: -2.35, right: 2.35, bottom: -2, top: 2.4, far: 21 });
  const rebote = new T.DirectionalLight('#ffbb78', 1.31);
  rebote.position.set(6, 4, -6);
  escena.add(sol, rebote, new T.HemisphereLight('#fffaeb', '#a3c5e1', 1.94));
  const { base, filo, destellos } = peana();
  const modelos = PIEZAS.map(instrumento);
  const estampa = postalPuntagrande();
  escena.add(base, estampa.grupo, ...modelos.map(m => m.grupo));
  let reloj = 0, brillo = 0, sellos = -1;
  let ultimo = '', giro = NaN;
  function pintar(j: Postal, dt: number, w: number, h: number, zona: Ventana, quieto: boolean) {
    const { vista, angulo } = j;
    const postal = vista === 'postal', brujula = vista === 'brujula';
    if (ultimo !== vista) {
      reloj = brillo = 0;
      base.visible = !postal;
      estampa.grupo.visible = postal;
      modelos.forEach((m, i) => { m.grupo.visible = vista === PIEZAS[i]; });
    } else if (sellos !== j.sellos.length && !quieto) brillo = 0.52;
    sellos = j.sellos.length;
    reloj += quieto ? 0 : dt;
    brillo = max(0, brillo - dt);
    filo.visible = j.alineada;
    destellos.visible = brillo > 0;
    destellos.position.y = (0.52 - brillo) * 2.356;
    destellos.scale.setScalar(0.578 + 0.441 * sin(brillo * 6.04));
    if (postal) estampa.mover(reloj);
    else {
      const o = modelos[PIEZAS.indexOf(vista)];
      o.grupo.rotation.y = angulo;
      if ('aguja' in o && o.aguja) o.aguja.rotation.y = -angulo;
    }
    const a = postal ? 0.066 : brujula ? 1.243 : 0.31;
    const y = postal ? 0 : brujula ? 0.152 : vista === 'arturo' ? 0.836 : 0.657;
    const r = 5.48;
    const alto = max((postal ? 3.845 : 2.644) * h / zona.w,
      (postal ? 2.596 : brujula ? 2.444 : vista === 'arturo' ? 3.362 : 2.974) * h / zona.h);
    camara.position.set(0, y + r * sin(a), r * cos(a));
    camara.fov = 2 * Math.atan(0.5 * alto / r) * 180 / PI;
    camara.setViewOffset(w, h, w / 2 - zona.x, h / 2 - zona.y, w, h);
    camara.lookAt(0, y, 0);
    camara.updateMatrixWorld();
    if (ultimo !== vista || giro !== angulo || (postal && !quieto)) sol.shadow.needsUpdate = true;
    ultimo = vista;
    giro = angulo;
    return brillo > 0 || (postal && !quieto);
  }

  return {
    escena, camara, pintar,
    destruir() {
      sol.shadow.dispose();
      rebote.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
