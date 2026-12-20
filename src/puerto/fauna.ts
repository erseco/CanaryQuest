import * as T from 'three';
import { PUEBLOS, type Pueblo, type Rincon } from '../data/pueblos';
import { avesDelPuerto } from './gaviotas';

/** Lagarto low-poly: cuerpo alargado, cabeza, cola y cuatro patas cortas. */
function crearLagarto() {
  const material = new T.MeshStandardMaterial({ color: 0x6b7a4a, flatShading: true, roughness: 1 });
  const grupo = new T.Group();
  const cuerpo = new T.Mesh(new T.BoxGeometry(0.22, 0.09, 0.5), material);
  cuerpo.position.y = 0.08;
  cuerpo.castShadow = true;
  const cabeza = new T.Mesh(new T.BoxGeometry(0.14, 0.09, 0.18), material);
  cabeza.position.set(0, 0.09, 0.32);
  cabeza.castShadow = true;
  const cola = new T.Mesh(new T.BoxGeometry(0.05, 0.03, 0.42), material);
  cola.position.set(0, 0.07, -0.44);
  cola.castShadow = true;
  const patas: T.Mesh[] = [];
  for (const [px, pz] of [
    [-0.09, 0.16],
    [0.09, 0.16],
    [-0.09, -0.16],
    [0.09, -0.16],
  ] as const) {
    const pata = new T.Mesh(new T.BoxGeometry(0.04, 0.12, 0.05), material);
    pata.position.set(px, 0.06, pz);
    pata.castShadow = true;
    patas.push(pata);
  }
  grupo.add(cuerpo, cabeza, cola, ...patas);
  return { grupo, cabeza, cola };
}

export function crearFauna(exterior: T.Object3D, pueblo: Pueblo) {
  const { plano } = PUEBLOS[pueblo];
  const aves = plano.sinMar ? undefined : avesDelPuerto(exterior, pueblo, plano.costa ?? 3.7);
  const reptil = plano.playa ? crearLagarto() : undefined;
  const tramoInicio = -20.5, tramoFin = -17.5, alturaBase = 0.01;
  if (reptil) {
    exterior.add(reptil.grupo);
    reptil.grupo.position.set(tramoInicio, alturaBase, -0.5);
  }
  let posicionX = tramoInicio,
    objetivoX = tramoInicio,
    rumbo = -Math.PI / 2,
    moviendo = false,
    reloj = 8 + Math.random() * 12;

  return {
    actualizar(dt: number, tiempo: number, pos: T.Vector3, reducir: boolean, camara?: T.PerspectiveCamera, detalle?: Rincon['detalle']) {
      aves?.(dt, tiempo, pos.x, pos.z, reducir, camara, detalle);
      if (!reptil || reducir) return;
      const { grupo: lagarto, cabeza, cola } = reptil;
      // Lagarto: la mayor parte del tiempo quieto, con un tic sutil de cabeza y
      // cola; cada ~8–20 s corretea un trecho corto por la arena y se detiene.
      cola.rotation.z = Math.sin(tiempo * 3.1) * 0.05;
      cabeza.rotation.y = Math.sin(tiempo * 2.3) * 0.06;
      if (!moviendo) {
        reloj -= dt;
        if (reloj <= 0) {
          objetivoX = tramoInicio + Math.random() * (tramoFin - tramoInicio);
          // Garantiza un trecho mínimo, para que no sea un paso en el sitio.
          if (Math.abs(objetivoX - posicionX) < 1)
            objetivoX = posicionX + (objetivoX >= posicionX ? 1 : -1) * (1 + Math.random() * 2);
          objetivoX = T.MathUtils.clamp(objetivoX, tramoInicio, tramoFin);
          moviendo = true;
        }
      } else {
        const anterior = posicionX;
        posicionX = T.MathUtils.damp(posicionX, objetivoX, 6, dt);
        // Rumbo hacia el sentido del desplazamiento (la calle va en X).
        if (Math.abs(posicionX - anterior) > 1e-4) rumbo = Math.atan2(posicionX - anterior, 0);
        if (Math.abs(posicionX - objetivoX) < 0.04) {
          posicionX = objetivoX;
          moviendo = false;
          reloj = 8 + Math.random() * 12;
        }
      }
      lagarto.rotation.y = T.MathUtils.damp(lagarto.rotation.y, rumbo, 10, dt);
      lagarto.position.x = posicionX;
      lagarto.position.y = alturaBase + (moviendo ? Math.sin(tiempo * 22) * 0.015 : Math.sin(tiempo * 3.1) * 0.004);
    },
  };
}
