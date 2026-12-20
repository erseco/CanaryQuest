import * as T from 'three';
import type { Caminero, Punto } from '../../../sistemas/Caminero';
import { desmontarPiezas } from '../../piezas';
import { modeloBisbita } from '../bisbita';
import { montarPrado } from './prado';
import { visitantes } from './insectos';

type Marco = { x: number; y: number; w: number; h: number };
const { sin, cos, PI, max, min, hypot } = Math;
const { smoothstep, lerp } = T.MathUtils;

function aro(r: number, ancho: number, color: string, y: number, padre: T.Object3D) {
  const g = new T.RingGeometry(r - ancho, r, 44);
  const a = new T.Mesh(g, new T.MeshBasicMaterial({ color }));
  a.position.y = y;
  a.rotation.x = -PI / 2;
  padre.add(a);
  return a;
}

/** Granos de tierra que saltan al apoyar las patas y un destello de
 * semillas al picotear. Dos lotes, sin reservar objetos por fotograma. */
function motas(escena: T.Scene) {
  const n = 19,
    v = new T.Object3D();
  const motas = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshBasicMaterial({ color: '#fff5af' }), n);
  motas.frustumCulled = false;
  const tierra = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshBasicMaterial({ color: '#f9db99' }), 8);
  tierra.frustumCulled = false;
  escena.add(motas, tierra);
  for (let i = 0; i < n; i++) motas.setColorAt(i, new T.Color(i % 3 ? '#fffbd9' : '#ffaf47'));
  const huellas = Array.from({ length: 8 }, () => ({ x: 0, z: 0, t: -1 }));
  let marca = 0,
    indice = 0,
    actual: Caminero | undefined;
  return (j: Caminero) => {
    if (actual !== j) {
      marca = indice = 0;
      actual = j;
      for (const h of huellas) h.t = -1;
    }
    motas.visible = j.celebrar > 0 && !j.reducido;
    tierra.visible = !j.reducido && !j.completo;
    if (motas.visible) {
      const t = 1 - j.celebrar / 0.742;
      for (let i = 0; i < n; i++) {
        const a = i * 2.3999,
          r = (0.52 + 0.561 * sin(13 * i) ** 2) * t;
        v.position.set(
          j.presa.x + cos(a) * r,
          0.115 + t * (1 - t) * (1.77 + 2.287 * cos(7 * i) ** 2),
          j.presa.z + sin(a) * r,
        );
        v.rotation.set(a, t * 6, a + t * 8);
        v.scale.set(0.088, 0.171, 0.099).multiplyScalar(1 - t);
        v.updateMatrix();
        motas.setMatrixAt(i, v.matrix);
      }
      motas.instanceMatrix.needsUpdate = true;
    }
    if (!tierra.visible) return;
    if (j.paso - marca > 0.131) {
      const u = huellas[indice++ % 8];
      marca = j.paso;
      u.t = j.t;
      u.x = j.ave.x;
      u.z = j.ave.z;
    }
    let k = 0;
    for (const a of huellas) {
      const f = (j.t - a.t) * 3.221;
      if (f < 0 || f > 1) continue;
      v.position.set(a.x + sin(41 * a.t) * f * 0.185, 0.068 + f * (1 - f) * 0.392, a.z + cos(21 * a.t) * f * 0.169);
      v.scale.setScalar(0.131 * (1 - f));
      v.updateMatrix();
      tierra.setMatrixAt(k++, v.matrix);
    }
    tierra.count = k;
    tierra.instanceMatrix.needsUpdate = true;
  };
}

export function paisajeCaminero(juego: Caminero) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 87);
  escena.background = new T.Color('#31483d');
  const sol = new T.DirectionalLight('#fff0cf', 2.175);
  sol.position.set(-5.146, 8.35, 3.54);
  const filo = new T.DirectionalLight('#ffe492', 0.767);
  filo.position.set(1.47, 2.1, -3.6);
  escena.add(sol, filo, new T.HemisphereLight('#fff4df', '#ad8174', 1.57));
  const prado = montarPrado(juego.prado, juego.piedras);
  const ave = modeloBisbita(),
    bicho = visitantes(juego.prado);
  const efecto = motas(escena);
  escena.add(prado.grupo, ave.ave, bicho.animal);
  const aviso = new T.Group();
  const sombra = aro(0.338, 0.33, '#835331', 0.014, aviso);
  sombra.material.transparent = true;
  sombra.material.opacity = 0.523;
  sombra.material.depthWrite = false;
  aro(0.493, 0.119, '#523d2c', 0.017, aviso);
  const objetivo = aro(0.468, 0.063, '#fff58e', 0.019, aviso);
  const flecha = new T.Mesh(new T.ConeGeometry(0.131, 0.273, 4), new T.MeshBasicMaterial({ color: '#fff9a3' }));
  aviso.add(flecha);
  const meta = aro(0.151, 0.046, '#f8fff8', 0.027, escena);
  const lugar = aro(0.417, 0.052, '#f6ffdf', 0.024, escena);
  const traza = new T.InstancedMesh(new T.OctahedronGeometry(0.041), new T.MeshBasicMaterial({ color: '#f8ffe1' }), 16);
  traza.frustumCulled = false;
  const patitas = aro(0.417, 0.038, '#fffae4', 0.02, escena);
  escena.add(aviso, traza);
  let vertical = false,
    escala = 1,
    px = 0,
    py = 0;
  const eje = new T.Vector3(),
    v = new T.Matrix4();
  const ANGULO = 0.865,
    ORIGEN = 0.319;

  function guia(j: Caminero, t: number) {
    const vuelo = j.prado === 2 && !!j.aviso && !j.salto?.acierto;
    const paso = j.meta;
    patitas.visible = !j.completo && j.celebrar <= 0;
    patitas.position.set(j.ave.x, 0.022, j.ave.z);
    patitas.material.color.setHex(j.aTiro ? 0x9ffff6 : 0xfffae4);
    aviso.visible = !j.completo && !j.celebrar;
    aviso.position.set(j.presa.x, 0, j.presa.z);
    objetivo.material.color.setHex(j.oculto ? 0xe98f63 : j.aTiro ? 0x43f5c2 : 0xffdf42);
    flecha.material.color.copy(objetivo.material.color);
    flecha.rotation.set(vertical ? 0 : PI - ANGULO, 0, vertical ? PI - ANGULO : 0);
    flecha.position.y = 0.923 + j.elevacion + 0.087 * cos(t * 5.623);
    meta.visible = !!paso && hypot(paso.x - j.presa.x, paso.z - j.presa.z) > 0.492;
    if (paso) meta.position.set(paso.x, 0.027, paso.z);
    lugar.visible = vuelo && aviso.visible;
    lugar.position.set(j.caida.x, 0.024, j.caida.z);
    traza.visible = aviso.visible && (vuelo || j.guia);
    if (traza.visible) {
      const origen = vuelo ? j.presa : j.ave;
      const fin = vuelo ? j.caida : j.presa;
      const d = hypot(fin.x - origen.x, fin.z - origen.z);
      const n = min(16, max(0, Math.floor((d - 1) * 3)));
      traza.count = n;
      for (let i = 0; i < n; i++) {
        const a = (i + 1) / (n + 1);
        const alto = vuelo ? lerp(j.elevacion, 0, a) + 4.83 * a * (1 - a) * (1 - j.elevacion / 1.208) : 0.091;
        v.makeTranslation(lerp(origen.x, fin.x, a), alto, lerp(origen.z, fin.z, a));
        traza.setMatrixAt(i, v);
      }
      traza.instanceMatrix.needsUpdate = true;
    }
  }
  function presentar(j: Caminero, w: number, h: number, m: Marco) {
    const t = j.reducido ? 0 : j.t;
    const fin = j.escenaFinal;
    const cerca = j.reducido ? 0 : smoothstep(fin, 0.046, 1.204);
    prado.viento.value = t;
    const canto = j.completo ? sin(PI * smoothstep(fin, 0.47, 0.609)) + sin(PI * smoothstep(fin, 0.657, 0.851)) : 0;
    const perfil = -0.338;
    vertical = m.h > m.w * 1.134;
    const orientacion = perfil + (vertical ? -0.5 * PI : 0);
    const rumbo = j.rumbo + cerca * Math.atan2(sin(orientacion - j.rumbo), cos(orientacion - j.rumbo));
    ave.posar(
      { ...j.ave, rumbo, pico: j.picar, canto },
      j.paso / 0.36,
      min(1, j.rapidez * 0.547),
      t,
      j.reducido,
      j.completo ? 0.77 : 0,
      0,
      j.altura,
      j.alas,
    );
    bicho.mover(j);
    efecto(j);
    guia(j, t);

    const a = lerp(ANGULO, 0.678, cerca);
    const cx = j.ave.x * cerca,
      cz = j.ave.z * cerca;
    eje.set(cx, lerp(ORIGEN, 0.345, cerca), cz);
    camara.position.set(vertical ? -14 * cos(a) : 0, 14 * sin(a), vertical ? 0 : 14 * cos(a)).add(eje);
    camara.lookAt(eje);
    const dx = lerp(vertical ? 7.921 : 10.117, 2.857, cerca),
      dy = lerp(vertical ? 8.423 : 6.638, 2.188, cerca);
    px = m.x;
    py = m.y;
    escala = max(0.001, min(m.w / dx, m.h / dy));
    camara.left = -px / escala;
    camara.right = (w - px) / escala;
    camara.top = py / escala;
    camara.bottom = (py - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  const direccion = (x: number, z: number): Punto => (vertical ? { x: -z, z: x } : { x, z });
  function apuntar(j: Caminero, x: number, y: number) {
    const u = (x - px) / escala;
    const v = ((y - py) / escala - ORIGEN * cos(ANGULO)) / sin(ANGULO);
    const p = direccion(u, v);
    const q = vertical ? j.presa.z : j.presa.x,
      r = vertical ? -j.presa.x : j.presa.z;
    const f = r * sin(ANGULO) - (0.13 + j.elevacion) * cos(ANGULO);
    const cerca = min(hypot(q - u, (r - v) * sin(ANGULO)), hypot(q - u, f - v * sin(ANGULO))) <= max(0.487, 22 / escala);
    return { ...p, cerca };
  }
  return { escena, camara, presentar, direccion, apuntar, cerrar: () => desmontarPiezas(escena) };
}
