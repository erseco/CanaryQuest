import * as T from 'three';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { PISOS, EJES, RAMPA, TAJOS, GIRO, ZANJA, suave, rango, type Planta } from '../../../sistemas/PasosDeSal';
const { sin, cos, min, max, hypot } = Math;
export type Marco = { x: number; y: number; w: number; h: number };
const centros = [2.516, 9.151, 16.186];
export function mirarSalinas() {
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 93);
  const rayo = new T.Raycaster(),
    piso = new T.Plane(new T.Vector3(0, 1, 0)),
    toque = new T.Vector2(),
    p = new T.Vector3();
  let ancho = 1,
    alto = 1,
    escala = 1;
  function mirar(j: AguaQueSube, w: number, h: number, m: Marco) {
    ancho = w;
    alto = h;
    const k = j.cruce;
    const apaisado = T.MathUtils.smoothstep(m.w / max(1, m.h), 1.14, 2.597);
    const a = 0.831 - 0.237 * apaisado;
    const llegada = j.reducido ? 1 : suave((j.tiempo - j.cambio) / 0.869);
    const mezclar = (v: number[]) => T.MathUtils.lerp(v[max(0, k - 1)], v[k], llegada);
    const x = mezclar(centros);
    const y = mezclar([0.731, 1.443, 1.693]);
    const z = mezclar([0.182, -0.397, -0.038]);
    const giro = -0.123;
    const campo = mezclar([10.597, 10.975, 11.418]);
    const vertical = mezclar([9.353, 9.575, 9.274]) * sin(a) + 2.398 * cos(a) + 0.458;
    escala = max(1, min(m.w / campo, m.h / vertical));
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.position.set(x + 32 * cos(a) * sin(giro), y + 32 * sin(a), z + 32 * cos(a) * cos(giro));
    camara.lookAt(x, y, z);
    camara.updateMatrixWorld(true);
  }
  function leer(px: number, py: number, j: AguaQueSube) {
    // La punta del indicador también se puede tocar. En pantallas pequeñas
    // se solapan los márgenes de los botones y gana el centro más cercano.
    let cerca = Infinity,
      destino: Planta | undefined;
    function detectar(q: Planta, y: number, r: number, punta = 0) {
      p.set(q.x, y, q.z - punta).project(camara);
      const d = hypot(px - (1 + p.x) * ancho * 0.5, py - (1 - p.y) * alto * 0.5);
      if (d < cerca && d < max(16, r * escala)) {
        cerca = d;
        destino = q;
      }
    }
    if (j.cruce === 2) {
      const paso = j.sugerencia;
      const rueda =
        paso.tipo === 'girar' ? EJES[paso.k] : paso.tipo === 'andar' && paso.hasta.z === 0 ? paso.hasta.x : undefined;
      const y = PISOS[2];
      for (const x of EJES) {
        const q = { x: x + GIRO, z: -ZANJA };
        detectar(q, y + 0.488, 0.638);
        if (x === rueda && !j.anda) detectar(q, y + 1.315, 0.517, 0.46);
      }
      for (const q of TAJOS) {
        detectar(q, y - 0.148, 1.121);
        if (rueda === undefined && q.id === j.cuece && paso.tipo !== 'soplar' && !j.anda)
          detectar(q, y + 0.743, 0.544, 0.757);
      }
    } else if (j.golpes === 2) {
      const b = j.plataforma(j.indice + 1);
      detectar(b, b.y, 0.743);
      if (j.enAgua) {
        const anterior = j.plataforma(j.indice - 1);
        detectar(anterior, anterior.y, 0.743);
      }
    }
    if (destino) return destino;
    toque.set((2 * px) / ancho - 1, 1 - (2 * py) / alto);
    rayo.setFromCamera(toque, camara);
    piso.constant = -PISOS[j.cruce];
    rayo.ray.intersectPlane(piso, p);
    return { x: rango(p.x, -2.116, RAMPA + 10), z: p.z };
  }
  return { camara, mirar, leer };
}
