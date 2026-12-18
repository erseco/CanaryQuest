import * as T from 'three';
import type { persona } from './persona';

/** El barco de línea conserva su amarre. El pesquero comparte modelo y texturas con él. */
export function prepararFaena(exterior: T.Group, modelo: T.Group, tomas: ReturnType<typeof persona>) {
  const bote = modelo.clone();
  bote.name = 'Pesquero de Tomás';
  bote.position.set(2.52, -1.03, 5.76);
  bote.rotation.set(0, 0, 0);
  const origen = tomas.position.clone();
  const cubierta = new T.Vector3(-0.27, 0.81, -1.2).multiplyScalar(bote.scale.x);
  const paso = new T.Vector3(3.22, 0, 3.42);
  const estela = new T.Group();
  const espuma = new T.MeshBasicMaterial({ color: '#cff7e7', transparent: true, opacity: 0.55, depthWrite: false });
  const rizo = new T.PlaneGeometry(0.13, 1.65);
  for (const lado of [-1, 1]) for (let i = 0; i < 3; i++) {
    const ola = new T.Mesh(rizo, espuma);
    ola.rotation.order = 'YXZ';
    ola.rotation.set(-Math.PI / 2, lado * -0.31, 0);
    ola.position.set(lado * (0.72 + i * 0.32), 0, -1.41 - i * 1.25);
    ola.scale.set(1 - i * 0.25, 1 - i * 0.15, 1);
    estela.add(ola);
  }
  estela.visible = false;
  exterior.add(bote, estela);
  tomas.rotation.y = -1.08;
  let segundos = -1;
  function retirar() {
    bote.visible = estela.visible = tomas.visible = false;
  }
  return {
    zarpar(reducirMovimiento: boolean) {
      if (segundos >= 0) return;
      segundos = 0;
      if (reducirMovimiento) retirar();
    },
    actualizar(dt: number, tiempo: number) {
      if (!bote.visible) return;
      bote.position.y = -1.03 + 0.04 * Math.sin(tiempo * 1.75);
      bote.rotation.z = 0.028 * Math.sin(tiempo * 1.35);
      if (segundos < 0) {
        tomas.caminar(tiempo * 3, 0);
        return;
      }
      segundos += dt;
      const andar = T.MathUtils.clamp(segundos / 1.65, 0, 1);
      const subir = T.MathUtils.smoothstep(segundos, 1.65, 2.4);
      const navegar = Math.max(0, segundos - 2.92);
      const avance = 4.8 * (navegar - 1 + Math.exp(-navegar));
      if (avance > 54) {
        retirar();
        return;
      }
      const giro = T.MathUtils.smoothstep(avance, 2, 10);
      bote.position.x = 2.52 + Math.max(0, avance - 2) * giro * 0.17;
      bote.position.z = 5.76 + avance;
      bote.rotation.y = 0.17 * giro;
      estela.visible = avance > 0.9;
      estela.position.set(bote.position.x, -0.806, bote.position.z);
      estela.rotation.y = bote.rotation.y;
      estela.scale.z = Math.min(1, avance / 4) * (1 + 0.07 * Math.sin(tiempo * 4));
      tomas.caminar(segundos * 10, 0.44 * (1 - T.MathUtils.smoothstep(andar, 0.8, 1)));
      tomas.position.copy(cubierta).applyQuaternion(bote.quaternion).add(bote.position);
      if (andar < 1) tomas.position.lerpVectors(origen, paso, andar);
      else {
        tomas.position.lerp(paso, 1 - subir);
        tomas.position.y += 0.25 * Math.sin(subir * Math.PI);
      }
      tomas.rotation.y = T.MathUtils.lerp(-0.34, bote.rotation.y + 0.62, subir);
      tomas.rotation.z = bote.rotation.z * subir;
    },
  };
}
