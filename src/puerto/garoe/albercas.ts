import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { PIE } from '../sitios/garoe-plano';
import { GAROE, PASEO_GAROE } from '../../data/dialogos';
import { PILAS } from './monte';
import { barandal } from './senda';
import { tablones, type Canteria } from './muro';
import { helecho } from './pastos';

const { cos, sin, PI } = Math;
export const NIVEL = 0.976;
const canto = ['#563e36', '#675944', '#53392f', '#554a3b', '#4a4733', '#6f654c'];
function espejo(o: Obras, i: number) {
  const { x, z, a, b } = PILAS[i],
    n = 39,
    m = 11;
  const g = new T.BufferGeometry(),
    pts: number[] = [],
    idx: number[] = [],
    cols: number[] = [];
  const oscuro = new T.Color('#135653'),
    claro = new T.Color('#62bcc0'),
    brillo = new T.Color('#c0dfc6');
  const tono = new T.Color();
  for (let j = 0; j <= m; j++)
    for (let k = 0; k < n; k++) {
      const u = (j + 0.008) / m,
        t = (2 * PI * k) / n;
      const d = u * (1 + 0.049 * sin(7 * t) + 0.024 * cos(3 * t));
      pts.push(a * cos(t) * d, 0, b * sin(t) * d);
      tono
        .copy(oscuro)
        .lerp(claro, 0.54 * (0.8 + 0.28 * cos(t * 4.2) + 0.174 * sin(j * 1.72 + k * 0.57)) * (1 - u * u));
      tono.lerp(brillo, 0.217 * (1 - u) * Math.max(0, cos(t * 3.1 + j * 0.74)));
      cols.push(tono.r, tono.g, tono.b);
      if (j) {
        const q = j * n + k,
          r = j * n + ((k + 1) % n);
        idx.push(q - n, r, q, q - n, r - n, r);
      }
    }
  const pos = new T.Float32BufferAttribute(pts, 3);
  pos.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', pos);
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.323,
    metalness: 0.065,
    flatShading: true,
  });
  const agua = new T.Mesh(g, mat);
  agua.position.set(x, NIVEL, z);
  agua.receiveShadow = true;
  o.t.escena.add(agua);
  o.marcar(i ? GAROE.rana.nombre : GAROE.agua.nombre, agua);
  const ondas = Array.from({ length: 3 }, (_, j) => {
    const aro = new T.Mesh(
      new T.RingGeometry(0.923, 1, 29),
      new T.MeshBasicMaterial({ color: '#adfaf2', transparent: true, opacity: 0.677, depthWrite: false }),
    );
    aro.rotation.x = -PI / 2;
    aro.position.set(x + 0.21, NIVEL + 0.024 + j * 0.001, z + 0.549);
    o.t.escena.add(aro);
    return aro;
  });
  const gota = new T.Mesh(
    new T.SphereGeometry(0.027, 7, 5),
    new T.MeshStandardMaterial({ color: '#99d9d3', emissive: '#5c9d9b', roughness: 0.21 }),
  );
  gota.position.set(x + 0.21, 2.214, z + 0.549);
  o.t.escena.add(gota);
  return (t: number) => {
    const u = (t * 0.794 + i * 0.638) % 1;
    const fase = T.MathUtils.clamp((u - 0.718) / 0.282, 0, 1);
    gota.scale.set(0.196 + 0.787 * u, 0.35 + 1.484 * u, 0.196 + 0.787 * u);
    gota.position.y = 2.264 - 1.294 * fase * fase;
    for (const [j, aro] of ondas.entries()) {
      const v = Math.max(0, u * 1.324 - j * 0.175);
      aro.scale.setScalar(0.032 + v * 0.634);
      aro.material.opacity = 0.571 * Math.max(0, 1 - v) * Math.min(1, 11 * v);
    }
    for (let k = 0; k < pos.count; k++) {
      const u = pos.getX(k),
        v = pos.getZ(k);
      pos.setY(k, 0.008 * sin(t * 2.813 + u * 5.42 + v * 1.714) + 0.005 * cos(v * 5.148 - t * 2.14));
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  };
}
export function albercas(o: Obras, c: Canteria) {
  const { pieza, formas, azar } = o.t;
  tablones(o, 18.127, -9.693, 22.128, -5.549, PIE, 0.239);
  tablones(o, 22.128, -10.65, 26.296, -7.471, PIE, 0.237);
  barandal(o, 18.184, -5.472, 22.12, -5.472, 4);
  barandal(o, 22.095, -5.472, 22.095, -7.438, 2);
  barandal(o, 22.095, -7.438, 26.248, -7.438, 4);
  barandal(o, 26.248, -7.438, 26.248, -10.693, 3);
  for (const [i, { x, z, a, b }] of PILAS.entries()) {
    for (let j = 0; j < 21; j++) {
      const u = (PI * 2 * j) / 21;
      const p = x + a * cos(u),
        q = z + b * sin(u);
      c.piedra(p, 1.016, q, 0.687, 0.611 + 0.181 * azar(), 0.468, u + PI / 2, canto);
      pieza(formas.esfera, j % 2 ? '#4b7f38' : '#355235', p, 1.271, q, 0.247, 0.111, 0.163, 0.13, u);
      if (j < 10 && j % 2) helecho(o, p, 1.328, q, u + PI, 0.467 + azar() * 0.363);
    }
    for (let j = 0; j < 3; j++) {
      c.piedra(
        x + 0.233,
        1.249 + 0.683 * j,
        z + 1.814 - 0.181 * j,
        1.352 + j * 0.119,
        0.828,
        1.348 + 0.155 * j,
        -0.23,
        canto,
      );
    }
    pieza(formas.esfera, '#304b30', x + 0.19, 2.387, z + 0.78, 0.388, 0.133, 0.384);
    helecho(o, x - 0.361, 2.438, z + 0.972, 1.77, 0.694);
    if (i === 1) c.piedra(x - 0.663, 1.007, z - 0.268, 0.514, 0.273, 0.448, 0.04, canto);
  }
  o.bloque('#4f3927', 25.722, PIE + 0.642, -11.029, 0.132, 1.391, 0.12);
  o.rotulo(GAROE.vuelta.nombre, PASEO_GAROE.regreso, 25.543, PIE + 1.202, -10.937, 1.284, 0.315, '#fbedd6', '#503927');
  o.tocar(GAROE.vuelta.nombre, '#503927', 25.543, PIE + 1.202, -11.001, 1.318, 0.342, 0.092);
  const animar = [espejo(o, 0), espejo(o, 1)];
  return (t: number) => animar.forEach(f => f(t));
}
