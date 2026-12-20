import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import type { Cesteria } from '../../../sistemas/Cesteria';
export type Punto = { x: number; y: number };
export type Tiro = { a: Punto; b: Punto; otra?: Punto; radio: number };
const { atan2, cos, PI } = Math;

function flecha(c: string) {
  const g = new T.Group();
  const { pieza: p, reunir } = tallerDePiezas();
  const disco = new T.CircleGeometry(1, 16);
  p('#102b3e', 0, -0.074, -0.07, 1.116, 1.116, 1, disco);
  p('#ffffde', 0, 0, -0.05, 1.016, 1.016, 1, disco);
  p(c, 0, 0, -0.03, 0.878, 0.878, 1, disco);
  p('#102131', -0.08, 0, 0.03, 0.928, 0.226, 0.041);
  for (const s of [-1, 1]) p('#102131', 0.247, s * 0.215, 0.04, 0.68, 0.232, 0.064, undefined, 0, 0, -s * 0.798);
  reunir(g, false);
  disco.dispose();
  const m = g.children[0] as T.Mesh<T.BufferGeometry, T.Material>;
  m.material.dispose();
  m.material = new T.MeshBasicMaterial({ vertexColors: true });
  return g;
}

/** Señales en el plano de la cámara. Las zonas táctiles y las flechas
 * se derivan de una misma proyección, incluso en apaisado. */
export function gestos(camara: T.OrthographicCamera) {
  const aro = new T.Group();
  camara.add(aro);
  const oro = flecha('#ffc334'),
    azul = flecha('#4ffcec'),
    fallo = flecha('#ff7660');
  aro.add(oro, azul, fallo);
  const cuentas: T.Mesh[] = [];
  const montura = new T.CircleGeometry(1, 8);
  const material = new T.MeshBasicMaterial({ color: '#fff7db' });
  for (let i = 0; i < 7; i++) {
    const m = new T.Mesh(montura, material);
    aro.add(m);
    cuentas.push(m);
  }
  return (j: Cesteria, trazo: Tiro, escala: number) => {
    aro.visible = j.lista;
    if (!aro.visible) return;
    const { a, b, otra, radio } = trazo;
    for (const f of [oro, azul, fallo]) f.visible = false;
    const angulo = atan2(a.y - b.y, b.x - a.x);
    const senal = (m: T.Object3D, p: Punto, k: number, giro: number) => {
      m.visible = true;
      m.position.set(camara.left + p.x / escala, camara.top - p.y / escala, -1.1);
      m.scale.setScalar(k / escala);
      m.rotation.z = giro;
    };
    const r = radio * 0.76;
    const pulso = j.reducida ? 0 : 0.068 * cos(7 * j.tiempo);
    const opcion = j.guia === 0 ? oro : azul;
    const alternativa = j.guia === 0 ? azul : oro;
    if (otra) senal(j.desliz ? fallo : alternativa, otra, j.ayuda ? r * 0.613 : r, j.guia === 0 ? -PI / 2 : PI / 2);
    senal(
      otra ? opcion : j.desliz ? fallo : oro,
      b,
      r * (otra && !j.ayuda ? 1 : 1 + pulso),
      otra ? (j.guia === 0 ? PI / 2 : -PI / 2) : angulo,
    );
    const cantidad = Math.min(7, Math.max(1, Math.floor(Math.hypot(a.x - b.x, a.y - b.y) / (radio * 1.193))));
    for (let i = 0; i < 7; i++) {
      const m = cuentas[i];
      if (i >= cantidad || (otra && !j.ayuda)) {
        m.visible = false;
        continue;
      }
      const u = (i + 0.294) / (cantidad + 0.57);
      const k = j.reducida ? 0.17 : 0.171 + 0.061 * cos(6.283 * u - j.tiempo * 6.8);
      senal(m, { x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) }, k * radio, 0);
      m.position.z = -1.145;
    }
  };
}
