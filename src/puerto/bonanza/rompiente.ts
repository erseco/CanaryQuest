import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BONANZA as B } from '../../data/dialogos';
import { MAR, local, orilla } from '../sitios/bonanza-plano';
import { VUELTA, CHAPUZON, vuelo } from './charran';
import { guijarros } from './apartadero';
const { cos, sin, PI, min, max } = Math;
export const PERIODO = (2 * PI) / 1.53;
export const golpe = (t: number, s: number) =>
  0.5 + 0.5 * cos(t * 1.53 - 1.727 + 0.253 * sin(s * 1.431) + 0.136 * sin(s * 3.3 + t * 0.42));

export function espuma(o: Obras) {
  const n = 118,
    m = 7;
  const g = new T.BufferGeometry();
  const p = new T.BufferAttribute(new Float32Array(n * m * 3), 3).setUsage(T.DynamicDrawUsage);
  const k = new T.BufferAttribute(new Float32Array(n * m * 4), 4).setUsage(T.DynamicDrawUsage);
  const indice: number[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      if (i && j) {
        const b = i * m + j;
        indice.push(b - m - 1, b - m, b, b - m - 1, b, b - 1);
      }
  g.setAttribute('position', p);
  g.setAttribute('color', k);
  g.setIndex(indice);
  const capa = new T.Mesh(
    g,
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false }),
  );
  capa.frustumCulled = false;
  o.t.escena.add(o.marcar(B.callaos.nombre, capa));

  const gotas = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#e4ffff' }),
    112,
  );
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  gotas.frustumCulled = false;
  o.t.escena.add(gotas);
  const marca = vuelo(CHAPUZON);
  const anillo = new T.Mesh(
    new T.RingGeometry(0.881, 1, 39).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#e5ffff', transparent: true, depthWrite: false, side: T.DoubleSide }),
  );
  anillo.position.set(marca.x, MAR + 0.04, marca.z);
  o.t.escena.add(anillo);
  const peces = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ color: '#b2edef', roughness: 0.146 }),
    13,
  );
  peces.frustumCulled = false;
  peces.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.t.escena.add(peces);
  const aux = new T.Object3D();
  let i = 0;
  function chorro(x: number, z: number, edad: number, cantidad: number, salto: number, radio: number) {
    if (edad < 0 || edad > 1) return;
    for (let j = 0; j < cantidad; j++) {
      const fase = j * 2.399,
        t = edad * (1.042 + 0.397 * cos(j * 4.631)) - 0.104 * (1 + sin(j * 3.02));
      const h = t * (1 - t) * 4;
      if (h <= 0) continue;
      const r = t * (0.87 + 0.28 * sin(fase * 4.752)) * radio;
      const escala = (0.023 + 0.019 * (1 + cos(fase * 7.62))) * min(1, h * 4);
      aux.position.set(
        x + sin(fase) * r,
        MAR + 0.018 + h * salto * (0.721 + 0.322 * sin(5.154 * j)),
        z + cos(fase) * r,
      );
      aux.scale.set(escala, escala * (1 + 1.236 * h), escala);
      aux.updateMatrix();
      gotas.setMatrixAt(i++, aux.matrix);
    }
  }
  let anterior = -1,
    reloj = -1;
  return (t: number, ave: number, noche: number) => {
    capa.material.color.setScalar(0.999 - 0.72 * noche);
    gotas.material.color.setScalar(0.925 - 0.66 * noche);
    if (anterior === t && reloj === ave) return;
    const segundo = ave % VUELTA;
    const caida = segundo - CHAPUZON;
    if (anterior !== t)
      for (let f = 0; f < n; f++) {
        const s = 0.26 + f * 0.509,
          a = golpe(t, s);
        for (let j = 0; j < m; j++) {
          const u = j / (m - 1),
            baja = max(0, min(1, (s - 15) / 7, (38 - s) / 7)),
            d = guijarros(s) + 0.978 - 1.342 * a + 1.795 * u - 0.932 * baja;
          const { x, z } = orilla(s, d),
            b = f * m + j;
          const trama = sin(s * 6.67 + t * 0.433 - u * 7.92) * cos(s * 2.17 - u * 25.343 - t * 1.388);
          const espuma = max(0.015, min(1, 0.989 - 0.914 * u + 0.477 * trama));
          const opacidad = j === 0 || j === m - 1 ? 0 : min(1, espuma * (0.643 + 0.558 * a));
          p.setXYZ(
            b,
            x,
            MAR + 0.046 + max(0, 1.08 + guijarros(s) - d) * (0.36 + 0.127 * a - 0.292 * baja) + 0.054 * trama,
            z,
          );
          k.setXYZW(b, 0.012 + 0.894 * espuma, 0.46 + 0.538 * espuma, 0.42 + 0.58 * espuma, opacidad);
        }
      }
    anterior = t;
    reloj = ave;
    p.needsUpdate = k.needsUpdate = true;
    i = 0;
    aux.rotation.set(0, 0, 0);
    chorro(marca.x, marca.z, caida / 0.902, 42, 0.61, 0.955);
    const ola = (t + 0.104) % PERIODO;
    for (const [a, d] of [
      [4.83, 1.685],
      [-4.71, -1.34],
    ]) {
      const [x, , z] = local(a, 0, d);
      chorro(x, z, (ola - (a > 0 ? 1.294 : 0.546)) / 0.974, 21, 0.715, 1.208);
    }
    const p0 = orilla(26.586, guijarros(26.586) + 0.074);
    chorro(p0.x, p0.z, (ola - 0.947) / 1.07, 28, 0.724, 1.366);
    gotas.count = i;
    gotas.instanceMatrix.needsUpdate = true;
    anillo.visible = caida > 0 && caida < 1.261;
    if (anillo.visible) {
      anillo.scale.setScalar(0.181 + caida * 1.026);
      anillo.material.opacity = (1 - caida / 1.261) * 0.912;
    }
    let b = 0;
    for (let j = 0; j < 13; j++) {
      const u = (caida + 0.562 - 0.043 * j) / 0.733;
      if (u <= 0 || u >= 1) continue;
      aux.position.set(
        marca.x - 0.818 + 1.636 * u + 0.31 * sin(j * 4.126),
        MAR - 0.027 + 0.654 * u * (1 - u),
        marca.z + (j - 6) * 0.15,
      );
      aux.rotation.set(0, -0.413, 0.615 - 1.23 * u);
      aux.scale.set(0.112, 0.034, 0.046);
      aux.updateMatrix();
      peces.setMatrixAt(b++, aux.matrix);
    }
    peces.count = b;
    peces.instanceMatrix.needsUpdate = true;
  };
}
