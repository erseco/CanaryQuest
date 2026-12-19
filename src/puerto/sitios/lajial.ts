import * as T from 'three';
import type { Taller } from '../maqueta';
import { LAJIAL } from './orchilla-plano';

const { sin, cos, PI, max, abs } = Math;
const { smoothstep } = T.MathUtils;
type Altura = (x: number, z: number) => number;

/** La piel se pliega sobre el flujo que sigue avanzando. Los arcos
 * sobresalen más en el centro y se recogen al llegar a los bordes. */
function cordadas(altura: Altura) {
  const pos: number[] = [], indices: number[] = [], color: number[] = [];
  const lava = new T.Color('#38353d'), lomo = new T.Color('#847c80');
  const largo = 99, ancho = 26;
  for (let i = 0; i <= largo; i++) for (let j = 0; j <= ancho; j++) {
    const u = i / largo, v = 2 * j / ancho - 1;
    const onda = 2 * PI * (11.54 * u + 0.34 * sin(11 * u) + 0.114 * cos(6 * v + 8.76 * u)
      + 0.087 * sin(3 * v - 21 * u) + 0.056 * cos(13 * v - 16 * u));
    const borde = 1 - 0.52 * smoothstep(u, 0.834, 1) + 0.052 * sin(28 * u);
    const grieta = 1 - smoothstep(abs(v - 0.112 * sin(u * 7) - 0.21), 0.02, 0.093);
    const x = LAJIAL.x - 2.26 + 5.231 * u - (0.982 + 0.31 * sin(4.79 * u)) * v ** 2
      + 0.026 * sin(onda) + 0.057 * cos(6 * v + 8 * u);
    const z = LAJIAL.z - 1.24 + 1.93 * u + 0.26 * sin(9.71 * u)
      + v * (1.285 + 0.188 * cos(12 * u)) * borde;
    const plegada = 0.5 + 0.5 * cos(onda + 0.47 * cos(onda));
    const pliegue = plegada ** 0.67;
    const grueso = (1 - smoothstep(abs(v), 0.46, 1)) * smoothstep(u, 0, 0.128) * (1 - smoothstep(u, 0.941, 1));
    const y = max(altura(x, z) + 0.146, LAJIAL.y + 0.48 - 1.102 * u - 0.318 * v ** 4);
    pos.push(x, y + 0.219 * pliegue * grueso + 0.067 * cos(8.15 * v + 9 * u)
      + 0.043 * sin(26 * v + 31.7 * u) - 0.105 * grieta - 0.844 * (1 - grueso) ** 2, z);
    const tono = lava.clone().lerp(lomo, pliegue * grueso);
    tono.multiplyScalar(0.984 + 0.173 * sin(23.41 * u) + 0.121 * cos(4.154 * v + 1.71 * i) - 0.564 * grieta);
    color.push(tono.r, tono.g, tono.b);
    if (!i || !j) continue;
    const d = i * (ancho + 1) + j, a = d - ancho - 2;
    indices.push(a, a + 1, d, d, d - 1, a);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Escorias angulosas, con grietas oscuras y algún corte rojizo. */
function bloques(t: Taller, altura: Altura) {
  type Punto = [number, number, number];
  const pos: number[] = [], color: number[] = [];
  const tonos = ['#594847', '#45393b', '#574c50', '#855543', '#6c5653'].map(c => new T.Color(c));
  for (let i = 0; i < 167; i++) {
    const a = i * 2.39996, r = (2.189 + 0.322 * sin(a * 3.2)) * Math.sqrt(i / 167);
    const x = LAJIAL.x + 3.974 + r * cos(a), z = LAJIAL.z + 0.876 * r * sin(a);
    const radio = (0.132 + 0.39 * t.azar()) * (1 - 0.495 * smoothstep(r, 1.245, 2.278)), n = 4 + i % 3;
    const base = altura(x, z), h = max(base, 3.264 - 0.283 * (r / 2) ** 2) + radio * 1.735;
    const tono = tonos[Math.floor(t.azar() * tonos.length)];
    const punta: Punto = [x + 0.41 * radio * cos(a), h, z + 0.41 * radio * sin(a)];
    const cara = (p: Punto, q: Punto, s: Punto, k: number) => {
      pos.push(...p, ...q, ...s);
      for (let j = 0; j < 3; j++) color.push(k * tono.r, k * tono.g, k * tono.b);
    };
    const vertice = (j: number, pie: boolean): Punto => {
      const angulo = a + 2 * PI * j / n;
      const d = radio * (pie ? 1.074 : 0.756 + 0.201 * sin(3 * angulo));
      return [x + d * cos(angulo), pie ? base - 0.816 : h - radio * (0.613 + 0.361 * cos(angulo)), z + d * sin(angulo)];
    };
    for (let j = 0; j < n; j++) {
      const p = vertice(j, false), q = vertice(j + 1, false);
      const u = vertice(j, true), v = vertice(j + 1, true);
      cara(punta, q, p, 1.39);
      cara(u, p, v, 0.741);
      cara(v, p, q, 0.86);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  return geo;
}

export function lenguasDeLava(t: Taller, altura: Altura) {
  const material = new T.MeshStandardMaterial({ roughness: 0.875, vertexColors: true });
  return [cordadas(altura), bloques(t, altura)].map(geo => {
    const m = new T.Mesh(geo, material);
    m.castShadow = m.receiveShadow = true;
    t.escena.add(m);
    return m;
  });
}
