import * as T from 'three';
import type { CajaDeCosta } from '../../sistemas/CajaDeCosta';
import { modeloGaviota } from '../gaviotas';
import { tallerDePiezas, desmontarPiezas } from '../piezas';
import { barquito } from '../brazadas/flota';
import { costaDeCorcho, DIENTE } from './costa';

const { sin, cos, PI } = Math;
const dorado = '#eca843',
  nogal = '#572d23',
  oro = '#ffe498';
type Ventana = { x: number; y: number; w: number; h: number };
function soporte() {
  const cuerpo = new T.Group(),
    llave = new T.Group();
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 112);
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const aro = new T.TorusGeometry(0.466, 0.049, 8, 24);
  for (const [color, y, d, alto] of [
    [nogal, -0.741, 12.824, 0.178],
    ['#904323', -0.644, 12.918, 0.079],
    [dorado, -0.594, 12.877, 0.04],
    ['#874426', -0.333, 12.714, 0.496],
    ['#c86d31', -0.094, 12.849, 0.089],
    [oro, -0.04, 12.862, 0.035],
    ['#398c8f', 0.018, 12.516, 0.115],
    ['#1b7785', 0.093, 12.348, 0.058],
    ['#239aa2', 0.134, 12.189, 0.039],
  ] as const)
    pieza(color, 0, y, 0, d, alto, d, cilindro);
  for (let i = 0; i < 30; i++) {
    const a = (PI * i) / 15;
    pieza(nogal, 6.352 * sin(a), -0.346, 6.352 * cos(a), 0.047, 0.438, 0.026, cubo, 0, a);
    for (const s of [-1, 1]) pieza(dorado, 6.361 * sin(a), -0.346 + s * 0.17, 6.361 * cos(a), 0.076, 0.071, 0.071, bola);
  }
  for (const s of [-1, 1]) {
    for (let i = 1; i <= 5; i++) {
      const a = s * (0.118 + 0.02 * i);
      pieza(oro, 6.352 * sin(a), -0.34, 6.352 * cos(a), 0.069, 0.29 - 0.026 * i, 0.033, cubo, 0, a);
    }
    for (let i = 0; i < 7; i++) {
      const x = s * (1.15 + 0.204 * i),
        z = 5.01 + 0.27 * sin(i * 2.452);
      pieza(i % 2 ? '#85d5bf' : '#eaefc0', x, 0.154, z, 0.27, 0.049, 0.107, bola, 0, i * 0.264);
    }
  }
  for (let i = -16; i <= 16; i++) {
    const a = i * 0.051;
    const r = 5.768 + 0.153 * sin(i * 1.387);
    pieza(i % 2 ? '#87e2d5' : '#58b1b8', r * sin(a), 0.161, r * cos(a), 0.195, 0.021, 0.046, bola, 0, a);
    if (!i || Math.abs(i) < 6) continue;
    pieza(dorado, 6.356 * sin(a), -0.349, 6.356 * cos(a), 0.142, 0.092, 0.057, cubo, 0, a, PI / 4);
  }
  pieza(nogal, 0, -0.331, 6.339, 0.605, 0.083, 0.605, poste, PI / 2);
  pieza(dorado, 0, -0.331, 6.388, 0.511, 0.071, 0.511, poste, PI / 2);
  pieza('#337779', 0, -0.331, 6.431, 0.391, 0.089, 0.391, poste, PI / 2);
  reunir(cuerpo);
  pieza(oro, 0, 0, 0.063, 0.197, 0.235, 0.197, poste, PI / 2);
  for (const s of [-1, 1]) pieza(dorado, 0.183 * s, 0, 0.194, 0.369, 0.336, 0.966, aro);
  pieza('#ffce61', 0, 0, 0.215, 0.146, 0.155, 0.132, bola);
  reunir(llave);
  llave.position.set(0, -0.331, 6.421);
  cuerpo.add(llave);
  aro.dispose();
  poste.dispose();
  cilindro.dispose();
  return { cuerpo, llave };
}

// El hilo de latón mueve la gaviota. La chimenea deja tres nubes
// pequeñas que se encogen antes de salir del cuadro.
function figurin() {
  const ave = modeloGaviota();
  const alas = ['Izquierda', 'Derecha'].map(n => ave.getObjectByName(n)!);
  ave.getObjectByName('Patas')!.rotation.x = 1.2;
  ave.scale.setScalar(0.663);
  const alambre = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 7), new T.MeshStandardMaterial({ color: dorado }));
  const barco = barquito(2);
  barco.scale.setScalar(1.65);
  const nube = new T.IcosahedronGeometry(0.5, 1);
  const blanco = new T.MeshStandardMaterial({ color: '#fff5cc', roughness: 1 });
  const humo = Array.from({ length: 3 }, () => {
    const m = new T.Mesh(nube, blanco);
    barco.add(m);
    return m;
  });
  const actualizar = (t: number, p: number) => {
    const a = PI * p,
      ola = sin(t * 3.5);
    barco.position.set(0.927 + 0.168 * sin(t * 1.295), 0.236 + 0.033 * ola, 5.538);
    barco.rotation.set(0.068 * ola, 1.332 + 0.11 * cos(t * 1.482), 0.069 * cos(t * 2.18), 'YXZ');
    humo.forEach((v, i) => {
      const u = (t * 0.608 + i / 3) % 1;
      v.position.set(-0.018, 0.366 + 0.29 * u, -0.077 - 0.185 * u * u);
      v.scale.setScalar((0.092 + 0.127 * u) * sin(PI * u));
    });
    const h = 1.297 + 0.204 * cos(a) + 0.045 * ola;
    alambre.scale.y = h;
    alambre.position.set(-1.368, 0.156 + h * 0.5, 5.284);
    ave.position.set(-1.368, h + 0.156, 5.284);
    ave.rotation.set(-0.044, 0.816 + 0.266 * sin(a), -0.068 * cos(t * 1.042), 'YXZ');
    for (let i = 0; i < 2; i++) {
      const pulso = 6.113 * t + a;
      alas[i].rotation.z = (i ? 1 : -1) * (0.288 + 0.453 * sin(pulso));
      alas[i].children[0].rotation.z = -0.12 + 0.293 * sin(pulso - 1);
    }
  };
  return { ave, barco, alambre, actualizar };
}

export function escenaCaja() {
  const escena = new T.Scene(),
    camara = new T.PerspectiveCamera(27, 1, 0.1, 80);
  const sol = new T.DirectionalLight('#fff0d4', 2.45);
  sol.position.set(-4, 8, 7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(768, 768);
  Object.assign(sol.shadow.camera, { top: 8, bottom: -8, left: -8, right: 8, near: 0.1, far: 25 });
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.normalBias = 0.018;
  sol.shadow.bias = -0.00043;
  sol.shadow.autoUpdate = false;
  escena.background = new T.Color('#387686');
  const bruma = new T.Fog('#387686', 1, 7);
  escena.fog = bruma;
  const { cuerpo, llave } = soporte(),
    { cilindro, sectores } = costaDeCorcho();
  const { ave, barco, alambre, actualizar } = figurin();
  escena.add(sol, new T.HemisphereLight('#fff6ef', '#b3caf3', 1.967), cuerpo, cilindro, ave, alambre, barco);
  const rayo = new T.Raycaster(),
    punto = new T.Vector2();
  let w = 0,
    h = 0,
    ultimo = -1,
    anterior = Infinity;
  function pintar(j: CajaDeCosta, t: number, ancho: number, alto: number, ventana: Ventana, reducir: boolean) {
    w = ancho;
    h = alto;
    const f = h / (2 * Math.tan((camara.fov * PI) / 360));
    const d = Math.max((4.21 * f) / ventana.w, (4.694 * f) / ventana.h) + 0.969;
    const maceta = Math.max(0, cos((j.posicion + 1) * DIENTE) * 3.2 - 2.2);
    const elevacion = 0.424 + 0.396 * maceta;
    camara.position.set(0, 0.614 + d * sin(elevacion), 4.368 + d * cos(elevacion));
    camara.lookAt(0, 0.614, 4.368);
    camara.setViewOffset(w, h, w / 2 - ventana.x, h / 2 - ventana.y, w, h);
    camara.updateMatrixWorld();
    bruma.near = d + 0.903;
    bruma.far = d + 5.33;
    cilindro.rotation.y = -j.posicion * DIENTE;
    llave.rotation.z = -j.posicion * PI * 0.55;
    actualizar(reducir ? 0 : t, j.posicion);
    if (reducir || t - ultimo > 0.142 || j.posicion !== anterior) {
      sol.shadow.needsUpdate = true;
      anterior = j.posicion;
      ultimo = t;
    }
    escena.updateMatrixWorld();
  }
  function tocar(x: number, y: number) {
    if (!w || !h) return;
    for (const pieza of [llave, barco, ave]) {
      const p = pieza.position.clone().project(camara);
      if (Math.hypot(((p.x + 1) * w) / 2 - x, ((1 - p.y) * h) / 2 - y) < 23) return -1;
    }
    punto.set((2 * x) / w - 1, 1 - (2 * y) / h);
    rayo.setFromCamera(punto, camara);
    const acierto = rayo.intersectObjects([cuerpo, cilindro, barco, ave], true)[0]?.object;
    if (!acierto) return;
    if (acierto === barco || acierto.parent === llave || acierto.parent === barco || acierto.parent === ave) return -1;
    const i = sectores.findIndex(g => g === acierto.parent);
    if (i >= 0) return i;
  }
  return {
    escena,
    camara,
    pintar,
    tocar,
    destruir() {
      sol.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
