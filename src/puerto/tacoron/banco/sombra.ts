import * as T from 'three';
import type { BancoDeGueldes } from '../../../sistemas/BancoDeGueldes';
import { CONTACTO, pasadaGuincho } from '../../../sistemas/Guincho';
import { modeloGuincho } from '../guincho';
const { PI, cos, sin } = Math;

/** El mismo lance del pretil, visto esta vez desde el agua. */
export function sombra(raiz: T.Group) {
  const ave = modeloGuincho(),
    a = new T.Group();
  const sombras = new T.MeshBasicMaterial({ color: '#0d3043' });
  const original = ave.superficies[0].material as T.Material;
  for (const o of ave.superficies) o.material = sombras;
  original.dispose();
  a.add(ave.raiz);
  const chorro = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#c7fff4', transparent: true, opacity: 0.78, depthWrite: false }),
    74,
  );
  chorro.instanceMatrix.setUsage(T.DynamicDrawUsage);
  chorro.frustumCulled = false;
  const p = new T.Object3D();
  raiz.add(a, chorro);
  function pintar(j: BancoDeGueldes) {
    const paso = j.siguiente;
    const cerca = paso.tipo === 'sombra' && j.faltan > 0 && j.distancia < 7.73;
    a.visible = cerca;
    chorro.visible = false;
    if (!cerca) return;
    const d = j.distancia;
    const u = T.MathUtils.smoothstep(-d, -1.074, 0.146);
    const g = pasadaGuincho(j.reducido ? 1.126 : 1.119 + 0.256 * sin(j.t * 2.113) + u * (CONTACTO - 1.159));
    ave.mover(g, 0);
    ave.raiz.position.set(0, 0, 0);
    ave.raiz.rotation.y = Math.PI - 0.267 - 0.239 * u;
    const k = 1.511 - 0.537 * u;
    a.scale.set(k, 0.068, k);
    a.position.set(paso.x - 0.246 * Math.max(0, d), -0.397, -paso.s);
    if (!j.reducido && d < 0.226) {
      chorro.visible = true;
      const tiempo = (0.226 - d) / 2.613;
      for (let i = 0; i < 74; i++) {
        const u = (tiempo * 1.786 + 0.173 * sin(i) + 1) % 1;
        const ang = 2 * PI * i * 0.382;
        const r = (0.034 + 0.027 * cos(i * 2.311)) * sin(u * PI);
        const dist = 0.084 + u * 0.739;
        p.position.set(paso.x + dist * cos(ang), 0.115 + 0.376 * sin(u * PI * 1.14), -paso.s + dist * sin(ang));
        p.scale.set(r, r * 1.36, r);
        p.updateMatrix();
        chorro.setMatrixAt(i, p.matrix);
      }
      chorro.instanceMatrix.needsUpdate = true;
    }
  }
  return pintar;
}
