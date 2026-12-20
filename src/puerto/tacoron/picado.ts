import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import type { Rincon } from '../../data/pueblos';
import { TACORON } from '../../data/dialogos';
import { ENTRADA, LENTO, SEGUIR, vueloGuincho } from '../../sistemas/Guincho';
import { modeloGuincho } from './guincho';
import { NIVEL_MAR } from '../oleaje';
import { golpeAgua } from './zambullida';

const { cos, sin, PI, min, hypot } = Math;

/** Dos coronas de espuma, luego un rastro de gotas que cae de las rémiges. */
function salpicar() {
  const forma = new T.IcosahedronGeometry(1, 0);
  const gotas = new T.InstancedMesh(forma, new T.MeshStandardMaterial({ color: '#e4ffff', emissive: '#5cacc6' }), 208);
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  gotas.boundingSphere = new T.Sphere(new T.Vector3(), 3.228);
  gotas.position.set(ENTRADA.x + 0.198, NIVEL_MAR, ENTRADA.z);
  const p = new T.Object3D();
  function actualizar(t: number, noche: number) {
    gotas.visible = t > 0 && t < 1.677;
    if (!gotas.visible) return;
    gotas.material.emissiveIntensity = 0.338 - 0.281 * noche;
    let j = 0;
    const nueva = (x: number, y: number, z: number, r: number, a: number, h: number, l: number) => {
      p.position.set(x, y, z);
      p.scale.set(r, h, l);
      p.rotation.set(0, -a, 0);
      p.updateMatrix();
      gotas.setMatrixAt(j++, p.matrix);
    };
    for (let i = 0; i < 80; i++) {
      const k = i * 2.39,
        b = cos(i * 3.614),
        a = sin(i * 4.947);
      const salida = i >= 52;
      const u = t - 0.072 * (1 + a) - (salida ? 0.461 : 0);
      if (u <= 0) continue;
      const v = (salida ? 1.544 : 2.536) + 0.817 * b;
      const y = u * (v - 4.905 * u);
      if (y <= 0) continue;
      const d = 0.079 + u * (1.341 + 0.675 * a);
      const r = (0.022 + 0.012 * cos(i * 1.234)) * min(1, y * 13.172);
      nueva((salida ? 0.451 + u : 0) + d * cos(k), y, d * sin(k), r, k, r * 1.72, r * 0.861);
    }
    for (let i = 0; i < 128; i++) {
      const k = (2 * PI * i) / 64;
      const t0 = i < 64 ? 0 : 0.311;
      const u = (t - t0) / 1.366;
      if (u <= 0 || u >= 1) continue;
      const r = 0.037 * sin(u * PI) * (0.674 + 0.328 * cos(i * 1.988));
      const d = 0.064 + 1.554 * u + 0.067 * sin(i * 1.356);
      nueva(cos(k) * d + t0, 0.021 + 0.015 * sin(k * 7 + t * 11.272), sin(k) * d, r, k, 0.72 * r, r * 2.84);
    }
    gotas.count = j;
    gotas.instanceMatrix.needsUpdate = true;
  }
  return { gotas, actualizar };
}

export function picado(o: Obras) {
  const vuelo = vueloGuincho(),
    ave = modeloGuincho(),
    ola = salpicar(),
    audio = golpeAgua(o.t.audio);
  const cielo = new T.Group();
  cielo.add(ave.raiz, ola.gotas);
  o.t.escena.add(cielo);
  const figura = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ visible: false }));
  figura.scale.set(0.73, 0.316, 0.391);
  figura.userData.sinRecorte = true;
  ave.cuerpo.add(o.marcar(TACORON.guincho.nombre, figura));
  let tiempoBanco = 0;
  function actualizar(
    dt: number,
    pos: T.Vector3,
    reducir: boolean,
    detalle: Rincon['detalle'] | undefined,
    noche: number,
    reverso: boolean,
  ) {
    const mira = detalle?.motivo === 'guincho';
    const v = mira ? detalle.vuelo : undefined;
    const accion = mira && reverso;
    const ritmo = accion ? (v?.lento ? LENTO : SEGUIR) : 1;
    const g = vuelo.avanzar(dt, mira ? (accion ? 'lance' : 'planeo') : 'lejos', reducir, v);
    const cerca = hypot(pos.x - ENTRADA.x, pos.z - ENTRADA.z) < 10.643;
    if (mira) {
      detalle.x = g.x;
      detalle.z = g.z;
      detalle.y = NIVEL_MAR + g.y;
      if (v) v.amplitud = g.ancho;
    }
    ave.mover(g, NIVEL_MAR);
    ola.actualizar(g.tiempoAgua, noche);
    if (!dt || reducir || v?.pausa || (!mira && !cerca)) audio.callar();
    else audio.sonar(g.tiempoAgua, ritmo);
    if (!v?.pausa && !reducir) tiempoBanco += dt * ritmo;
    return { tiempo: tiempoBanco, t: g.tiempoAgua };
  }
  return { actualizar, callar: audio.callar };
}
