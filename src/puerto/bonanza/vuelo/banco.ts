import * as T from 'three';
import { MAR_ABIERTO, suave as s, type VueloBonanza } from '../../../sistemas/VueloBonanza';
import { tallerDePiezas } from '../../piezas';
import type { Trayecto } from './rumbo';

const { sin, cos, PI, sqrt } = Math;
export function cardumen(g: T.Group, cabeza: T.Group) {
  const { pieza: p, bola, reunir } = tallerDePiezas();
  p('#a5d7dd', 0, 0, 0, 0.871, 0.278, 0.215, bola);
  p('#154275', -0.033, 0.056, 0, 0.829, 0.218, 0.173, bola);
  p('#f7f5cb', 0.028, -0.071, 0, 0.776, 0.144, 0.174, bola);
  for (const l of [-1, 1]) {
    p('#6599ac', -0.453, l * 0.051, 0, 0.343, 0.142, 0.074, bola, 0, 0, -l * 0.492);
    p('#ffe68f', 0, -0.013, l * 0.087, 0.739, 0.032, 0.038, bola);
    p('#101944', 0.264, 0.044, l * 0.094, 0.071, 0.071, 0.029, bola);
    p('#4190ad', -0.06, -0.018, l * 0.116, 0.268, 0.081, 0.078, bola, 0, l * 0.472, 0);
  }
  const pico = new T.Group();
  reunir(pico, false);
  cabeza.add(pico);
  pico.position.set(0.248, -0.001, 0);
  const pez = pico.children[0] as T.Mesh;
  const n = 19;
  const banco = new T.InstancedMesh(pez.geometry, pez.material, n);
  banco.instanceMatrix.setUsage(T.DynamicDrawUsage);
  banco.frustumCulled = false;
  const uno = new T.Object3D();
  const color = new T.Color();
  g.add(banco);
  return (j: VueloBonanza, q: Trayecto) => {
    const u = j.progreso,
      t = j.tiempo,
      bien = j.maniobra?.tipo === 'picado';
    const presa = (bien && u > 0.317) || (!j.pesca && (j.maniobra?.tipo !== 'paso' || u < 0.893 || j.fase === 3));
    pico.visible = presa;
    pico.rotation.set(0.351 + sin(t * 12.764) * 0.177, PI * 0.5, 0.221 * sin(t * 16.71));
    pico.scale.setScalar(0.36 * (j.fase === 1 && j.maniobra?.tipo === 'paso' ? 1 - s(u, 0.772, 0.894) : 1));
    banco.visible = j.pesca && q.remonte < 0.77;
    if (!banco.visible) return;
    const centro = j.foco,
      c = j.cara,
      iralMar = j.ocupado ? s(u, 0.218, 0.654) : 0;
    for (let i = 0; i < n; i++) {
      const a = 2.39997 * i + t * (0.587 + 0.117 * sin(i * 3.114));
      const r = i ? sqrt(i) * 0.363 + iralMar * (2.835 + sin(2.31 * i)) : 0;
      const x = centro.x + r * (cos(a) + 0.21 * sin(a * 2.091 + t));
      const y = centro.y + r * 0.828 * sin(a);
      uno.position.set(c * x, 0.055 + 0.026 * sin(a + t * 3.412), c * (MAR_ABIERTO - y));
      uno.rotation.set(
        0.482 + 0.286 * sin(13.415 * t + i),
        a + PI * 0.5 + 0.247 * sin(17.37 * t + i) + (c < 0 ? PI : 0),
        0.026,
        'YXZ',
      );
      uno.scale.setScalar(i ? 0.464 + 0.086 * cos(4.664 * i) : presa ? 0 : 0.728);
      uno.updateMatrix();
      banco.setMatrixAt(i, uno.matrix);
      color.setRGB(1, 1, 1).multiplyScalar(0.775 + 0.519 * (0.5 + 0.5 * sin(i + 6.142 * t)) ** 6);
      banco.setColorAt(i, color);
    }
    banco.instanceMatrix.needsUpdate = true;
    banco.instanceColor!.needsUpdate = true;
  };
}
