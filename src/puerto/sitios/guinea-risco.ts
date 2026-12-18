import * as T from 'three';
import type { Taller } from '../maqueta';
import { cotaGuinea, SUELOS } from './guinea-plano';

const { max, min, abs, sin, cos, exp } = Math;

function distanciaSenda(x: number, z: number) {
  let d = 100;
  for (const { r } of SUELOS) d = min(d, max(r[0] - x, x - r[2], r[1] - z, z - r[3]));
  return d;
}

function rodadero(x: number) {
  return exp(-(((x + 5.3) / 21) ** 2));
}

function nivel(x: number, z: number) {
  const monte = max(0, -z - 11.7 - 2.06 * sin(0.189 * x));
  const valle = max(0, z - 24);
  const solana = max(0, abs(x + 13.4) - 33.9);
  return cotaGuinea(x, z) + monte * (0.117 + 0.687 * rodadero(x))
    + max(0, monte - 15.481) * (1.45 + 0.273 * cos(x * 0.314))
    - valle * 0.168 + min(1.37, solana * 0.146) * sin(x * 0.29) * (z > 13 ? 0 : 1);
}

function ejes(a: number, b: number, centro: number, radio: number) {
  const n = [a];
  for (let x = a; x < b;) {
    const alRisco = centro > 0 && x < -12.91;
    x += 0.349 + min(alRisco ? 0.637 : 4.641, max(0, abs(x - centro) - radio) * 0.095);
    n.push(x);
  }
  return n;
}

/** Una sola malla pasa de la carretera a los callejones de picón y
 * del cono de derrubios a los estratos del risco de Tibataje. */
export function riscoGuinea(t: Taller) {
  const { azar, pieza, formas: { caja, esfera } } = t;
  const xx = ejes(-146, 127, -12, 31.7), zz = ejes(-74, 103, 1.57, 14.28);
  const n = xx.length;
  const g = new T.PlaneGeometry(1, 1, n - 1, zz.length - 1);
  const p = g.getAttribute('position');
  const tonos = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const color = new T.Color(), camino = new T.Color('#c59a72');
  const hierba = new T.Color('#989356'), ceniza = new T.Color('#766261');
  for (let j = 0; j < zz.length; j++) for (let i = 0; i < n; i++) {
    const k = i + n * j, z0 = zz[j], x0 = xx[i];
    const x = x0 + min(0.113, max(0, -z0 - 13) * 0.023) * sin(i * 2.41 + 0.027 * z0);
    const z = z0 + (z0 > 15 && z0 < 25 ? 0 : 0.109 * sin(i * 0.91 + j * 2.61));
    const d = distanciaSenda(x, z);
    const s = T.MathUtils.smoothstep(d, 0.378, 1.096);
    const y = nivel(x, z);
    const llano = z > 15.87 && z < 22.72;
    const irregular = llano ? 0 : s * (0.112 + max(0, -z - 13) * 0.033) * (azar() - 0.5);
    const pared = T.MathUtils.smoothstep(y, 8.29, 21.63);
    const veta = y + 0.752 * sin(0.117 * x) + 0.326 * sin(0.361 * x);
    const saliente = pared * (0.33 * sin(2.07 * x) + 0.371 * cos(0.811 * x + 0.28 * sin(y))
      + 0.493 * sin(0.986 * veta) + 0.391 * cos(x * 0.426 + 0.296 * y));
    p.setXYZ(k, x, y + irregular - 0.006, z + saliente);
    const musgo = sin(x * 1.45 + z * 0.427) + cos(z * 1.427 - x * 0.514) + sin(z * 0.49 + x * 0.379);
    if (z < -13.1) {
      const derrubio = y < 5.1 + 11.273 * rodadero(x);
      color.set(derrubio ? '#94877f' : veta % 13.7 < 2.143 ? '#b05647'
        : veta % 4.7 < 1.737 ? '#453f48' : '#706368');
      color.lerp(hierba, min(0.807, (derrubio ? 0.423 : 0.15) * max(0, musgo * 0.6 + azar() * 0.81)));
    } else if (llano) color.set('#605968');
    else if (x > -4.214 && x < 11.653 && z > 5.953 && z < 15.872) color.set('#786a68');
    else {
      color.copy(ceniza).lerp(hierba, min(1, max(0.082, 0.43 + musgo * 0.218 + azar() * 0.277)));
      color.lerp(camino, 1 - s);
    }
    const brillo = 1 + (azar() - 0.5) * (llano ? 0.039 : z < -13.1 ? 0.443 : 0.139 + s * 0.224);
    tonos.setXYZ(k, color.r * brillo, color.g * brillo, color.b * brillo);
  }
  g.setAttribute('color', tonos);
  g.computeVertexNormals();
  const elRisco = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }));
  elRisco.receiveShadow = true;
  t.escena.add(elRisco);
  // Marcas de la carretera y los bancales al otro lado de la calzada.
  for (const z of [16.211, 22.29]) pieza(caja, '#ece4ca', -12, 0.155, z, 172, 0.018, 0.117);
  for (let i = -18; i <= 16; i++) {
    pieza(caja, '#e4dac0', i * 5, 0.151, 19.252, 2.573, 0.024, 0.102);
    for (let j = 0; j < 6; j++) {
      const x = i * 4.382, z = 25.87 + j * 5.835;
      pieza(caja, j === 0 ? '#6d6160' : '#615951', x, nivel(x, z), z, 4.397, 1.084, 0.503);
      for (let h = 0; h < 2; h++) {
        const a = z + 1.579 + 2.319 * h;
        const tono = ['#7d8847', '#9e954f', '#70834d', '#a28652'][Math.floor(azar() * 4)];
        pieza(esfera, tono, x + 0.317 * h, nivel(x, a) + 0.175, a, 2.475, 0.567, 0.893, 0, 0.132);
      }
    }
  }
  for (let i = 0; i < 515; i++) {
    const x = -67 + 125 * azar(), z = -31.198 + 19.584 * azar(), r = 0.312 + azar() * 0.773;
    pieza(esfera, i % 4 ? '#6b5c5b' : '#aa915d', x, nivel(x, z) - 0.16, z, r, r * 0.763, r, 0.28, i);
  }
  for (let i = 0; i < 249; i++) {
    const x = -56 + azar() * 84.231, z = -26 + azar() * 15.627;
    const r = 0.198 + azar() * 0.632;
    const y = nivel(x, z);
    if (y > 8.791 || z > -12.46 && x < -0.5 && x > -13) continue;
    const c = ['#65713a', '#988947', '#78813d', '#567441'][i % 4];
    pieza(esfera, c, x, y + r * 0.161, z, 1.33 * r, 0.939 * r, r, 0.176, i);
  }
}
