import * as T from 'three';
import { type RayoDeLaCaleta, GIRO } from '../../../sistemas/RayoDeLaCaleta';
import type { Atuendo } from '../../../sistemas/Viajero';
import { persona } from '../../persona';
import { prepararRopa } from '../../ropa';
import { desmontarPiezas } from '../../piezas';
import { visor, type Marco } from './camara';
import { agua, riscos } from './roca';
import { orillaViva } from './orilla';
import { espejos } from './espejos';
const { sin, PI } = Math;

export function orilla(ropa?: Atuendo) {
  const escena = new T.Scene(),
    mesa = new T.Group(),
    mar = new T.Group(),
    montura = new T.Group();
  escena.background = new T.Color('#105574');
  const sol = new T.DirectionalLight('#fff1cd', 2.24);
  const cielo = new T.HemisphereLight('#d3f0ff', '#806777', 1.973);
  const luz = new T.DirectionalLight('#fff2c6', 0);
  const yo = persona(0, 0, false);
  if (ropa) prepararRopa(yo)(ropa);
  yo.scale.setScalar(0.668);
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.384, 18),
    new T.MeshBasicMaterial({ color: '#3e2734', transparent: true, opacity: 0.457, depthWrite: false }),
  );
  sombra.rotation.x = -PI / 2;
  sol.position.set(-5.41, 9.33, 4.52);
  escena.add(mesa, mar, yo, sol, cielo, luz, sombra);
  const flotar = agua(mar),
    mover = orillaViva(mar);
  const ojo = visor();
  let nivel = -1;
  let playa: ReturnType<typeof riscos>, haz: ReturnType<typeof espejos>;
  function presentar(j: RayoDeLaCaleta, w: number, h: number, m: Marco) {
    if (nivel !== j.nivel) {
      desmontarPiezas(mesa);
      nivel = j.nivel;
      playa = riscos(mesa, j.charco, nivel, j.tipo);
      montura.clear();
      mesa.add(montura);
      haz = espejos(montura, j.charco);
    }
    const tiempo = j.reducido ? 0 : j.t,
      foco = j.jugando ? 0 : j.reducido ? 1 : Math.min(1, j.enfoque);
    ojo.colocar(j.charco, w, h, m, foco);
    flotar(tiempo);
    mover(tiempo);
    playa(tiempo, Math.min(1, j.resonancia * 3.59), foco);
    montura.visible = foco < 0.613;
    montura.position.y = -1.24 * T.MathUtils.smootherstep(foco, 0.28, 0.61);
    if (montura.visible) haz(j, tiempo, foco);
    const a = j.lampara + (j.reducido ? 0 : 0.372 * sin(j.enfoque * 1.632));
    sol.intensity = 2.24 - 1.785 * foco;
    cielo.intensity = 1.973 - 0.803 * foco;
    luz.position.set(1.651 * sin(a), 0.681, 0.374 + 0.572 * Math.cos(a));
    luz.intensity = foco * 3.168;
    const p = j.viajero;
    yo.visible = sombra.visible = foco < 0.372;
    const vuelo = 4 * j.salto * (1 - j.salto);
    yo.position.set(p.x, 0.011 + (j.reducido ? 0.206 : 0.632) * vuelo, p.z);
    yo.rotation.y = j.angulo;
    sombra.position.set(p.x + 0.054, 0.013, p.z - 0.055);
    const k = 0.99 - 0.273 * vuelo;
    sombra.scale.set(k, k * 0.692, 1);
    yo.caminar(j.fase, j.enMarcha ? 0.47 : 0, 0, tiempo);
    if (j.salto) yo.saltarConDisco(j.salto);
    if (j.giro) yo.plantar(0.61 * sin((j.giro * PI) / GIRO));
    else if (!j.reducido && j.aterrizaje > 0.22) yo.plantar(0.397 * sin(((j.aterrizaje - 0.22) * PI) / 0.144));
  }
  return {
    escena,
    camara: ojo.camara,
    presentar,
    punto: ojo.punto,
    leer: ojo.leer,
    cerrar: () => desmontarPiezas(escena),
  };
}
