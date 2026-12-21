import * as T from 'three';
import type { Animal } from '../../sistemas/Crestas';
import { grupo } from '../pena/madera';
import { formarPez, orientar } from './aletas';
const { cos, sin, PI } = Math;
function banco(g: T.Group, n: number, cerca: boolean) {
  const { p, bola, detalle, pico, ojo, reunir, cerrar } = formarPez();
  const gris = cerca ? '#acbdc1' : '#93ccde',
    lomo = cerca ? '#53677b' : '#70acbd',
    forma = cerca ? detalle : bola;
  p(gris, 0, 0, 0, 1.22, 0.671, 0.386, forma);
  p(lomo, -0.033, 0.136, 0, 1.097, 0.443, 0.387, forma);
  p('#ecefd9', 0.026, -0.148, 0, 1.073, 0.361, 0.321, forma);
  p(lomo, -0.511, 0.04, 0, 0.378, 0.281, 0.154, bola);
  pico(lomo, -0.195, 0.296, 0, 0.541, 0.204, 0.123, 0.662);
  pico(lomo, -0.248, -0.22, 0, 0.445, 0.229, 0.108, PI - 0.496);
  if (cerca)
    for (const l of [-1, 1]) {
      ojo(0.389, 0.082, l * 0.151, 0.105, false);
      for (let i = 0; i < 4; i++)
        p(
          '#eab74e',
          -0.056,
          -0.124 + i * 0.068,
          l * (0.196 - (i - 1) ** 2 * 0.0033),
          0.764,
          0.031,
          0.023,
          bola,
          0,
          0,
          0.027,
        );
      p('#e9c363', 0.42, -0.036, l * 0.124, 0.319, 0.033, 0.044, bola, 0, l * 0.247, 0.048);
      p('#667b86', 0.162, -0.06, l * 0.193, 0.261, 0.043, 0.088, bola, 0, l * 0.331, 0.488);
    }
  const recipiente = new T.Group();
  reunir(recipiente, false);
  for (const l of [-1, 1]) {
    p(lomo, -0.166, 0.096 * l, 0, 0.491, 0.201, 0.106, bola, 0, 0, -0.448 * l);
    p(gris, -0.267, 0.183 * l, 0, 0.259, 0.091, 0.092, bola, 0, 0, -0.498 * l);
  }
  reunir(recipiente, false);
  cerrar();
  const [cuerpo, cola] = recipiente.children.map(q => {
    const m = q as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const peces = new T.InstancedMesh(m.geometry, m.material, n);
    peces.instanceMatrix.setUsage(T.DynamicDrawUsage);
    peces.frustumCulled = false;
    g.add(peces);
    return peces;
  });
  const uno = new T.Object3D(),
    fin = new T.Object3D();
  fin.position.set(-0.575, 0.01, 0);
  const m = new T.Matrix4();
  return (k: number, a: Animal, z: number, r: number, tiempo: number) => {
    orientar(uno, a, z);
    uno.scale.setScalar(r);
    uno.updateMatrix();
    cuerpo.setMatrixAt(k, uno.matrix);
    fin.rotation.y = 0.511 * sin(tiempo * 8.637 + k * 4.615);
    fin.updateMatrix();
    m.multiplyMatrices(uno.matrix, fin.matrix);
    cola.setMatrixAt(k, m);
    if (k === n - 1) cuerpo.instanceMatrix.needsUpdate = cola.instanceMatrix.needsUpdate = true;
  };
}
export function chopones(g: T.Group) {
  const pez = grupo(g);
  const fila = banco(pez, 21, true);
  function mover(a: Animal, t: number) {
    for (let i = 0; i < 21; i++) {
      const phi = 2.4 * i,
        r = Math.sqrt(i / 20);
      const ondula = 0.222 * Math.sin(0.984 * t + phi);
      const x = a.x + r * (1.71 * cos(phi) + ondula);
      const y = a.y + r * (0.952 * sin(phi) + 0.125 * sin(5.842 * i + t * 1.781));
      const z = 0.491 - r * 1.666 + 0.075 * sin(t + i);
      const vuelta = 0.161 * sin(phi * 1.643 + t * 1.388);
      fila(
        i,
        { x, y, inclina: a.inclina + vuelta, giro: a.giro + vuelta * 1.846 },
        z,
        i ? 0.424 + (i % 3) * 0.0351 : 0.764,
        t,
      );
    }
  }
  return { pez, mover };
}
export function enElAzul(g: T.Group) {
  const n = 39,
    pez = grupo(g);
  const fila = banco(pez, n, false);
  return (t: number) => {
    for (let i = 0; i < n; i++) {
      const l = i < 21 ? 1 : -1;
      const k = i * 7.318;
      const fase = t * 0.236 + k * 0.005;
      const x = (((t * 0.535 + i * 0.211 + 8.8) % 22) - 11) * l + 0.63 * sin(k);
      const y = (l < 0 ? 2.771 : -0.459) + 0.558 * sin(fase) + 0.521 * cos(k) + 0.151 * sin(3.127 * i + t);
      fila(
        i,
        { x, y, giro: l > 0 ? 0.312 : PI + 0.457, inclina: 0.083 * cos(t + k) },
        -6.121 - (i % 6) * 0.264,
        0.162 + 0.061 * (i % 3),
        t,
      );
    }
  };
}
