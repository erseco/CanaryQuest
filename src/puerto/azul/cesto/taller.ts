import * as T from 'three';
import { type Cesteria, ALZAR, PARED, BORDE, ASA, ACABADO, rumbo } from '../../../sistemas/Cesteria';
import { desmontarPiezas } from '../../piezas';
import { gestos, type Tiro } from './gestos';
import { mesa } from './mesa';
import { eje, nivel, pared, asidero, trama } from './trama';

type Marco = { x: number; y: number; w: number; h: number };
const { cos, sin, min, max } = Math;
const { smoothstep, lerp } = T.MathUtils;
// Inclinación, altura de la mirada y ancho y alto de la zona de manos.
const vistas = [
  [1.124, 0.01, 6.241, 5.483],
  [1.085, 0.06, 9.801, 8.94],
  [0.84, 1.173, 6.57, 6.321],
  [0.773, 1.134, 6.56, 6.126],
  [1.023, 1.364, 6.56, 6.583],
  [0.308, 1.842, 6.32, 5.96],
  [0.524, 1.46, 7.199, 5.927],
];
export function taller() {
  const escena = new T.Scene();
  escena.background = new T.Color('#1a8ca3');
  const banco = new T.Group(),
    cesto = new T.Group();
  cesto.name = 'Tejido';
  escena.add(banco, cesto);
  const agua = mesa(banco),
    tejer = trama(cesto);
  const sol = new T.DirectionalLight('#fff0d4', 2.24);
  sol.position.set(-5.4, 9.81, 3.8);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  let forma = -1;
  sol.shadow.mapSize.set(512, 512);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 26 });
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -0.00043;
  sol.shadow.normalBias = 0.018;
  sol.shadow.radius = 2;
  escena.add(sol, sol.target, new T.HemisphereLight('#fff7e2', '#f2ac91', 1.428));
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  escena.add(camara);
  const mostrar = gestos(camara);
  const p = new T.Vector3();
  let radio = 0,
    k = 1,
    central = 0,
    alto = 0;
  function proyectar(v: T.Vector3) {
    v.applyMatrix4(camara.matrixWorldInverse);
    return { x: (v.x - camara.left) * k, y: (camara.top - v.y) * k };
  }
  function proyectarTiro(paso: number): Tiro {
    if (paso < ALZAR) {
      const x = eje(paso % 4),
        z = eje(paso >> 2);
      const a = proyectar(p.set(x - 0.44, 0, z));
      const b = proyectar(p.set(x, 0, z));
      const altura = max(radio * 1.092, 0.47 * k) * (rumbo(paso) === 0 ? -1 : 1);
      // En pantallas casi cuadradas desplazar juntas ambas opciones.
      const margen = max(0, alto * 0.5 - Math.abs(altura) - radio - 2);
      const y = T.MathUtils.clamp(b.y, central - margen, central + margen);
      return { a, b: { x: b.x, y: y + altura }, otra: { x: b.x, y: y - altura }, radio };
    }
    if (paso === ALZAR) return { a: proyectar(p.set(0, 0, 2.52)), b: proyectar(p.set(0, 0, -2.548)), radio };
    if (paso < BORDE) {
      const s = paso - PARED,
        h = nivel(s >> 2);
      pared(p, s, h);
      const a = proyectar(p);
      pared(p, s + 1, h);
      return { a, b: proyectar(p), radio };
    }
    if (paso < ASA) {
      const i = paso - BORDE;
      const a = proyectar(p.set([0, -2, 0, 2][i], 2.368, [2, 0, -2, 0][i]));
      return { a, b: proyectar(p.set(0, 2.368, 0)), radio };
    }
    const s = (paso - ASA) / (ACABADO - ASA);
    asidero(p, s);
    const a = proyectar(p);
    asidero(p, s + 1 / (ACABADO - ASA));
    return { a, b: proyectar(p), radio };
  }
  function mostrarCesto(j: Cesteria, w: number, h: number, m: Marco) {
    // La guía se mueve en el plano de cámara. Solo el cesto proyecta
    // una sombra nueva al tejerlo o hacerlo girar.
    if (forma !== j.forma) {
      tejer(j.forma);
      forma = j.forma;
      sol.shadow.needsUpdate = true;
    }
    agua(j.reducida ? 0 : j.tiempo);
    const f = smoothstep(j.entrada, 0, 1);
    const v = (i: number) => lerp(vistas[j.anterior][i], vistas[j.fase][i], f);
    const altura = v(1),
      angulo = v(0);
    k = max(0.001, min(m.w / v(2), m.h / v(3)));
    radio = min(36, max(22, 0.403 * k));
    alto = m.h;
    central = m.y;
    const giro = j.fin ? j.giro + f * 0.542 : 0;
    if (cesto.rotation.y !== giro) sol.shadow.needsUpdate = true;
    cesto.rotation.y = giro;
    camara.position.set(0, altura + 18 * sin(angulo), 18 * cos(angulo));
    camara.lookAt(0, altura, 0);
    camara.left = -m.x / k;
    camara.right = (w - m.x) / k;
    camara.top = m.y / k;
    camara.bottom = (m.y - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
    mostrar(j, proyectarTiro(j.paso), k);
  }
  return {
    escena,
    camara,
    presentar: mostrarCesto,
    tiro: proyectarTiro,
    renovarLuz() {
      sol.shadow.needsUpdate = true;
    },
    cerrar() {
      desmontarPiezas(escena);
      sol.shadow.dispose();
    },
  };
}
