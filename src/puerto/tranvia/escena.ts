import * as T from 'three';
import type { Tranvia } from '../../sistemas/Tranvia';
import { desmontarPiezas } from '../piezas';
import { cieloTriana } from '../triana/cielo';
import { calle } from './calle';
import { pregon } from './pregon';
import { locomotora } from './locomotora';
type Rect = { x: number; y: number; w: number; h: number };
const { sin, cos, min, max, PI } = Math;

/** Descentra la proyección para mantener la caldera, el guía y la marca
 * de frenado dentro del espacio que dejan los controles en cada aparato. */
export function objetivo(camara: T.PerspectiveCamera, x: number, w: number, h: number, rect: Rect, cabina: boolean) {
  const delado = T.MathUtils.smoothstep(rect.w / rect.h, 0.52, 1.963);
  camara.zoom = 1;
  camara.clearViewOffset();
  camara.aspect = w / h;
  const angulo = 1.106 - 0.794 * delado;
  const radio = 14.276;
  if (cabina) {
    camara.fov = 55;
    camara.position.set(x - 2.139, 2.733, 1.107);
    camara.lookAt(x + 5.881, 0.892, 0.094);
  } else {
    camara.fov = 38;
    camara.position.set(x + 1.273 + radio * sin(angulo), 7.183 + 0.696 * (1 - delado), radio * cos(angulo));
    camara.lookAt(x + 1.273, 1.137, 0);
  }
  camara.updateProjectionMatrix();
  camara.updateMatrixWorld(true);
  let x0 = 1,
    x1 = -1,
    y0 = 1,
    y1 = -1;
  const v = new T.Vector3();
  const encuadrar = (u: number, y: number, z: number) => {
    v.set(x + u, y, z).project(camara);
    x0 = min(x0, v.x);
    x1 = max(x1, v.x);
    y0 = min(y0, v.y);
    y1 = max(y1, v.y);
  };
  for (const s of [-1, 1]) {
    for (const u of [2.043, 6.807]) {
      encuadrar(u, 0, s * 0.389);
      encuadrar(u, 1.987, s * 0.392);
    }
    if (cabina) {
      encuadrar(0.154, 0.141, 1.117);
      encuadrar(7.178, 2.776, -2.61);
    } else {
      for (const u of [-4.023, 0.06]) {
        encuadrar(u, 0.058, 0.834 * s);
        encuadrar(u, 3.126, 0.839 * s);
      }
    }
  }
  const zoom = min((0.933 * rect.w * 2) / ((x1 - x0) * w), (0.887 * rect.h * 2) / ((y1 - y0) * h));
  camara.zoom = zoom;
  camara.setViewOffset(
    w,
    h,
    w * 0.5 - rect.x + (x0 + x1) * zoom * w * 0.25,
    h * 0.5 - rect.y - (y0 + y1) * zoom * h * 0.25,
    w,
    h,
  );
  camara.updateMatrixWorld(true);
}

export function escenaTranvia() {
  const escena = new T.Scene(),
    camara = new T.PerspectiveCamera(38, 1, 0.063, 153);
  const sol = new T.DirectionalLight('#ffdfaa', 2.409);
  sol.position.set(6.517, 10.691, 6.398);
  escena.add(sol, new T.HemisphereLight('#fff8e4', '#ddb392', 1.715));
  escena.fog = new T.Fog('#f3d9b3', 19, 73);
  escena.background = new T.Color('#ffeacc');
  const cielo = cieloTriana();
  cielo.repeat.set(1, 1.628);
  cielo.offset.set(0.28, -0.427);
  const fondo = new T.Mesh(
    new T.SphereGeometry(119, 88, 36),
    new T.MeshBasicMaterial({ map: cielo, side: T.BackSide, depthWrite: false, fog: false }),
  );
  fondo.renderOrder = -5;
  escena.add(fondo);
  const barrio = calle(escena);
  const coche = locomotora();
  escena.add(coche.g);
  const animar = pregon(escena);
  // Manchas de contacto sobre el adoquín y las traviesas, sin otro pase de sombras.
  const sombra = new T.MeshBasicMaterial({ transparent: true, opacity: 0.328, color: '#352219', depthWrite: false });
  const tren = new T.Mesh(new T.PlaneGeometry(18.065, 1.886, 13, 1).rotateX(-PI / 2), sombra);
  tren.position.set(-9.056, 0.087, -0.116);
  coche.g.add(tren);
  const guia = new T.Mesh(new T.CircleGeometry(1, 18).rotateX(-PI / 2), sombra);
  guia.scale.set(0.433, 1, 0.284);
  escena.add(guia);
  // Dos puntas de flecha sobre los carriles indican el final de la
  // frenada si se tira ahora de la palanca. La marca viaja con la inercia.
  const puntas = new T.Group();
  const brillo = new T.MeshBasicMaterial({ color: '#fffac1' });
  const flecha = new T.ConeGeometry(0.155, 0.391, 4);
  for (const s of [-1, 1]) {
    const m = new T.Mesh(flecha, brillo);
    m.position.set(0, 0.191, 1.135 * s);
    m.rotation.x = (-s * PI) / 2;
    puntas.add(m);
  }
  escena.add(puntas);
  let anteriores: number[] = [];
  const direccion = new T.Vector3();
  function presentar(j: Tranvia, w: number, h: number, rect: Rect, cabina: boolean, reducir: boolean) {
    const inv = reducir || j.porPasos;
    animar(j, inv);
    coche.avanzar(j, inv, cabina);
    barrio.derecha.visible = cabina;
    guia.position.set(j.guia - 0.126, 0.088, 0.017);
    puntas.position.set(j.frente + j.frenada, 0, 0);
    puntas.visible = j.marcha;
    brillo.color.set(Math.abs(j.distancia - j.frenada) < 1.376 ? '#71ffbc' : '#fffbdd');
    const actuales = [w, h, rect.x, rect.y, rect.w, rect.h, Number(cabina)];
    if (actuales.some((q, i) => q !== anteriores[i])) {
      objetivo(camara, j.frente, w, h, rect, cabina);
      anteriores = actuales;
      direccion.copy(camara.position);
      direccion.x -= j.frente;
    } else {
      camara.position.copy(direccion);
      camara.position.x += j.frente;
      camara.updateMatrixWorld(true);
    }
    fondo.position.copy(camara.position);
  }
  return {
    escena,
    camara,
    presentar,
    destruir() {
      cielo.dispose();
      barrio.liberar();
      desmontarPiezas(escena);
    },
  };
}
