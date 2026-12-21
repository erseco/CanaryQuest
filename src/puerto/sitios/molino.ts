import * as T from 'three';
import type { Taller } from '../maqueta';
import { GOLFO } from '../../data/dialogos';
import { fabricarMolino } from '../timijiraque/maqueta/molinillo';
import { sonidosDeSal } from '../timijiraque/maqueta/sonido';
import { SALINERO } from './frontera-plano';

const { cos, sin, PI } = Math;
const { x, z, escala, y } = SALINERO;

/** Mesa de interpretación sobre la ensenada. La pasarela llega hasta
 * la baranda en z=17,14. Todo el mecanismo queda del lado del agua. */
export function molinoDelGolfo(t: Taller) {
  const {
    pieza,
    superficie,
    materiales,
    ventanas,
    formas: { caja, poste, esfera },
  } = t;
  const mesa = new T.Group();
  mesa.name = GOLFO.molino.nombre;
  mesa.position.set(x, y, z);
  mesa.scale.setScalar(escala);
  mesa.rotation.y = SALINERO.giro;
  t.escena.add(mesa);
  const motor = fabricarMolino(mesa);
  const audio = sonidosDeSal(t.audio);
  const soportes = superficie(caja, materiales.basalto, x, 0.316, z, 2.214, 1.96, 1.957, 1.24);
  pieza(caja, '#dfba8a', x, 1.318, z, 2.421, 0.16, 2.16);
  pieza(poste, '#5b3324', x, 1.416, z, 2.625, 0.117, 2.519);
  const superficies: T.Mesh[] = [soportes];
  mesa.traverse(o => {
    if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) {
      superficies.push(o);
      o.receiveShadow = true;
    }
  });
  // Mosaico de gotas en la acera y baldosas de barro cocido.
  for (let i = 0; i < 14; i++) {
    const a = 67.258 + 0.522 * i;
    for (let n = 0; n < 6; n++) {
      const c = (i + n) % 2 === 0 ? '#ab9581' : '#a58a7a';
      pieza(caja, c, a, 0.398, 17.705 + 0.539 * n, 0.507, 0.015, 0.526);
    }
    const b = 17.847 + 0.125 * sin(i * 0.972);
    pieza(caja, '#326776', a - 0.098, 0.408, b, 0.203, 0.01, 0.203, 0, PI / 4);
    pieza(caja, '#8dc6c0', a + 0.087, 0.408, b + 0.068, 0.188, 0.011, 0.188, 0, PI / 4);
    pieza(caja, '#e5dcc3', a + 0.131, 0.409, b - 0.052, 0.061, 0.012, 0.064, 0, PI / 4);
  }
  for (const lado of [-1, 1]) {
    const a = x + lado * 2.424,
      b = z + 0.367;
    pieza(caja, '#654e48', a, 0.299, b, 1.731, 0.78, 1.24);
    pieza(caja, '#c29b79', a, 0.668, b, 1.801, 0.123, 1.269);
    pieza(caja, '#433338', a, 0.712, b, 1.63, 0.085, 1.1);
    for (let i = 0; i < 6; i++) {
      const u = a + 0.507 * ((i % 3) - 1),
        v = b + 0.205 * (i < 3 ? -1 : 1);
      const h = 0.216 + 0.161 * cos(i + lado);
      for (let j = 0; j < 7; j++) {
        const d = 2.39 * j + lado * i;
        pieza(
          esfera,
          j % 3 ? '#71834f' : '#a3b46b',
          u + 0.126 * cos(d),
          0.769 + h * 0.51,
          v + 0.128 * sin(d),
          0.152,
          h + 0.275,
          0.154,
          0.687 * sin(d),
          0,
          -0.698 * cos(d),
        );
      }
      for (let j = 0; j < 3; j++) {
        const d = 2.36 * j + i;
        pieza(
          esfera,
          j % 2 ? '#ffbf61' : '#e56648',
          u + 0.124 * cos(d),
          0.925 + h,
          v + 0.138 * sin(d),
          0.126,
          0.108,
          0.13,
        );
      }
    }
    pieza(caja, '#635242', x + lado * 1.359, 0.845, z + 1.068, 0.183, 1.286, 0.183);
    pieza(caja, '#bc9556', x + lado * 1.359, 1.553, z + 1.068, 0.287, 0.173, 0.287);
    pieza(caja, '#ffefc3', x + lado * 1.359, 1.679, z + 1.068, 0.192, 0.173, 0.132);
    ventanas.push([x + lado * 1.359, 1.679, z + 1.154, 0.181, 0.169, 0.031]);
    pieza(caja, '#5f574c', x + lado * 1.359, 1.811, z + 1.068, 0.346, 0.099, 0.311);
  }
  const soplar = (reducido: boolean) => {
    motor.soplar(reducido);
    motor.mover();
    audio.sonar('aspas');
  };
  return {
    hito: { nombre: GOLFO.molino.nombre, superficies },
    soplar,
    callar: audio.callar,
    actualizar(dt: number, tiempo: number, pos: T.Vector3, reducido: boolean) {
      mesa.visible = Math.abs(pos.x - x) < 39;
      if (!mesa.visible) return;
      motor.avanzar(dt, reducido, 0.392 + 0.149 * cos(tiempo * 0.953));
      motor.mover();
    },
  };
}
