import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CESTA, type PuntoGato } from '../../sistemas/Bizcocho';
import type { Taller } from '../maqueta';
import { alturaPaseo } from '../paseo';

/** Cesta de doce costillas y manta a rayas en la acera de la avenida. */
export function cesta(t: Taller) {
  const { x, z } = CESTA;
  const {
    pieza,
    formas: { caja, esfera, poste },
  } = t;
  // La ventana de la mercería da a la acera, detrás de la cesta.
  pieza(caja, '#b8afa0', 32.95, -0.07, 3.04, 0.9, 0.177, 4.93);
  for (let j = 0; j < 8; j++) {
    for (const [i, px] of [31.675, 32.198, 32.721].entries())
      pieza(caja, ['#c5b9a2', '#c6bdab', '#b6ac99'][(j + i) % 3], px, 0.023, 1.091 + j * 0.558, 0.512, 0.009, 0.548);
  }
  pieza(caja, '#276868', 33.211, 1.143, 3, 0.064, 1.786, 3.601);
  pieza(caja, '#20454b', 33.174, 1.247, 3, 0.016, 1.295, 3.294);
  pieza(caja, '#ecb65c', 33.152, 0.333, 3, 0.036, 0.067, 3.6);
  for (const zMarco of [1.32, 2.44, 3.56, 4.68]) pieza(caja, '#327c79', 33.024, 1.257, zMarco, 0.349, 1.58, 0.108);
  for (const y of [0.55, 1.151, 1.758]) {
    pieza(caja, '#c5814b', 33.038, y, 3, 0.405, 0.089, 3.681);
    pieza(caja, '#f5c27c', 32.832, y + 0.016, 3, 0.014, 0.041, 3.681);
  }
  const colores = ['#d95643', '#f2ac45', '#ffe4ab', '#65b2a1', '#617e9d', '#ba4674'];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const c = 1.575 + i * 1.12 + j * 0.31;
      const px = 33.011;
      const tinte = colores[(i * 3 + j) % 6];
      pieza(esfera, tinte, px, 0.743, c, 0.173, 0.172, 0.162);
      for (const s of [-1, 0, 1])
        pieza(caja, '#ffdea4', px - 0.125, 0.783, c + s * 0.056, 0.017, 0.112, 0.012, 0.25, 0, -0.356);
      pieza(poste, '#c69563', px, 1.432, c, 0.109, 0.48, 0.109);
      pieza(poste, colores[(i * 4 + j + 1) % 6], px, 1.42, c, 0.264, 0.347, 0.264);
      pieza(poste, '#fffbdd', px, 1.453, c, 0.275, 0.076, 0.275);
    }
  for (let i = 0; i < 13; i++) {
    const tono = i % 2 ? '#f7dda4' : '#337b76';
    const pz = 0.885 + i * 0.3525;
    pieza(caja, tono, 32.527, 2.437, pz, 1.736, 0.076, 0.354, 0, 0, 0.212);
    pieza(caja, tono, 31.687, 2.146, pz, 0.063, 0.227, 0.354);
  }
  for (const pz of [1.043, 4.97]) {
    pieza(poste, '#a95837', 32.817, 0.205, pz, 0.36, 0.349, 0.36);
    pieza(poste, '#e78c55', 32.817, 0.352, pz, 0.38, 0.061, 0.38);
    for (let i = 0; i < 6; i++) {
      const dx = Math.cos(i * 2.39),
        dz = Math.sin(i * 2.39);
      pieza(
        esfera,
        i % 2 ? '#42744b' : '#719353',
        32.829 + dx * 0.11,
        0.495,
        pz + dz * 0.126,
        0.094,
        0.212,
        0.102,
        dz * 0.78,
        0,
        -dx * 0.75,
      );
      pieza(
        esfera,
        i % 2 ? '#e0485f' : '#e86679',
        32.829 + dx * 0.126,
        0.658 + i * 0.018,
        pz + dz * 0.114,
        0.069,
        0.079,
        0.072,
      );
    }
  }

  pieza(poste, '#93532c', x, 0.077, z, 0.942, 0.125, 0.953);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const s = Math.sin(a),
      c = Math.cos(a);
    for (let j = 0; j < 4; j++) {
      const f = 0.431 + 0.009 * j;
      pieza(
        caja,
        (i + j) % 2 ? '#c88042' : '#df9757',
        x + f * s,
        0.083 + j * 0.047,
        z + f * c,
        0.248,
        0.047,
        0.043,
        0,
        a,
      );
    }
    pieza(caja, '#f1ba6d', x + 0.469 * s, 0.158, z + 0.469 * c, 0.041, 0.204, 0.033, 0, a);
    pieza(caja, '#f6c477', x + 0.459 * s, 0.269, z + 0.459 * c, 0.264, 0.052, 0.064, 0, a);
  }
  pieza(poste, '#ca4945', x, 0.181, z, 0.817, 0.108, 0.835);
  for (let i = 0; i < 7; i++) {
    const color = ['#348186', '#ffc574', '#d34943', '#fff1ce'][i % 4];
    const pz = z + 0.056 * i - 0.161;
    pieza(caja, color, x - 0.383, 0.283, pz, 0.217, 0.054, 0.057);
    pieza(caja, color, x - 0.492, 0.192, pz, 0.042, 0.21, 0.057);
    pieza(caja, '#ffe8b5', x - 0.498, 0.072, pz, 0.024, 0.049, 0.02);
  }
  // Un ovillo de lana y el cabo que se ha salido del cesto.
  pieza(esfera, '#e3474f', x + 0.194, 0.346, z + 0.233, 0.135, 0.134, 0.12);
  for (const a of [-0.5, -0.1, 0.3])
    pieza(caja, '#ff8480', x + 0.145, 0.419, z + 0.246 + a * 0.126, 0.133, 0.019, 0.016, 0.12, a, 0.539);
}

/** Una sola llamada de dibujo para todo el rastro. Las huellas se
 * imprimen por detrás del gato, también al cambiar de dirección. */
export function patitas(t: Taller) {
  const trozos: T.BufferGeometry[] = [];
  function ovalo(x: number, z: number, a: number, b: number) {
    trozos.push(
      new T.CircleGeometry(1, 8)
        .rotateX(-Math.PI / 2)
        .scale(a, 1, b)
        .translate(x, 0, z),
    );
  }
  ovalo(0, -0.046, 0.088, 0.073);
  for (const i of [-1, 0, 1]) ovalo(i * 0.078, 0.078 - Math.abs(i) * 0.024, 0.036, 0.05);
  const geos = mergeGeometries(trozos);
  const marcas = new T.InstancedMesh(geos, new T.MeshStandardMaterial({ color: '#ffda7c', roughness: 1 }), 96);
  marcas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  marcas.count = 0;
  marcas.name = 'Rastro de Bizcocho';
  t.escena.add(marcas);
  const matriz = new T.Matrix4(),
    giro = new T.Euler();
  const alto = (x: number, z: number) => alturaPaseo(x, z, 'risco-san-nicolas');
  let n = 0;
  let anterior = 0;
  const huellas: number[] = [];
  function preparar(inicio: PuntoGato, camino: PuntoGato[]) {
    let { x, z } = inicio;
    n = 0;
    anterior = 0;
    huellas.length = 0;
    for (const p of camino) {
      const dx = p.x - x,
        dz = p.z - z,
        d = Math.hypot(dx, dz);
      const pasos = Math.floor(d / 0.79);
      for (let i = 0; i < pasos && n < 96; i++) {
        const a = (i + 0.5) / pasos;
        const lado = n % 2 ? -0.161 : 0.161;
        const px = x + a * dx + (lado * dz) / d,
          pz = z + a * dz - (lado * dx) / d;
        const sx = (dx / d) * 0.088,
          sz = (dz / d) * 0.088;
        const pendiente = (alto(px + sx, pz + sz) - alto(px - sx, pz - sz)) / 0.176;
        const transversal = (alto(px + sz, pz - sx) - alto(px - sz, pz + sx)) / 0.176;
        giro.set(-Math.atan(pendiente), Math.atan2(dx, dz), Math.atan(transversal), 'YXZ');
        const escalera = (px < 12.5 && pz > 8) || (px > 16.5 && px < 26.5 && pz > 8 && pz < 12);
        matriz.makeRotationFromEuler(giro).setPosition(px, alto(px, pz) + (escalera ? 0.065 : 0.029), pz);
        marcas.setMatrixAt(n++, matriz);
        huellas.push(anterior + a * d);
      }
      x = p.x;
      z = p.z;
      anterior += d;
    }
    marcas.count = n;
    marcas.instanceMatrix.needsUpdate = true;
    marcas.computeBoundingSphere();
  }
  return {
    preparar,
    mostrar(metros: number) {
      let visibles = n;
      while (visibles > 0 && huellas[visibles - 1] > metros - 0.26) visibles--;
      marcas.count = visibles;
    },
  };
}
