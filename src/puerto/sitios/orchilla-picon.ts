import * as T from 'three';
import type { Taller } from '../maqueta';
import { alturaPaseo } from '../paseo';
import { SUELOS } from './orchilla-plano';

const { abs, sin, ceil, min, sqrt } = Math;
const { smoothstep } = T.MathUtils;
const tierra = SUELOS.slice(0, -2);

/** Una sola malla hasta el empedrado. Compartir los vértices en los
 * cambios de rasante evita fisuras y permite dibujar rodadas en curva. */
function cortes(eje: 0 | 1) {
  const puntos = [...new Set(tierra.flatMap(({ r }) => [r[eje], r[eje + 2]]))].sort((a, b) => a - b);
  return puntos.flatMap((b, i) => {
    if (!i) return [b];
    const a = puntos[i - 1], n = ceil((b - a) / 0.396);
    return Array.from({ length: n }, (_, j) => j === n - 1 ? b : a + (b - a) * (j + 1) / n);
  });
}

function grava(azar: () => number) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 192;
  const c = lienzo.getContext('2d')!;
  const imagen = c.createImageData(192, 192);
  for (let k = 0; k < imagen.data.length; k += 4) {
    const gris = 249 - 47 * azar() ** 2 - (azar() < 0.037 ? 64 : 0);
    imagen.data[k] = imagen.data[k + 1] = imagen.data[k + 2] = gris;
    imagen.data[k + 3] = 255;
  }
  c.putImageData(imagen, 0, 0);
  const map = new T.CanvasTexture(lienzo);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function tierraPisada(t: Taller) {
  const eje = new T.CatmullRomCurve3([
    [-31.17, -30.12], [-28.194, -31.23], [-23.3, -31.1], [-19.13, -31.06],
    [-18.39, -28.42], [-18.06, -25.86], [-14.45, -25.27], [-7.68, -25.25],
    [-6.28, -24.59], [-6.03, -19.2], [-7.735, -12.98], [-7.98, -7.5],
    [-5.59, -1.11], [-0.9, 0.3], [10.5, -0.07], [17.6, -0.51], [19.08, 0.86],
    [19.51, 4.55], [21.37, 5.51], [28.318, 5.74], [33.671, 5.29], [34.71, 3.64],
    [34.76, 0.44], [35.93, -0.934], [41.395, -1.23], [46.58, -0.388], [47.89, 3.341],
  ].map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(263);
  const lava = new T.Color('#584c4c'), claro = new T.Color('#c1a68b');
  const arena = new T.Color('#91827a'), gravaRoja = new T.Color('#9d8772');
  const xs = cortes(0), zs = cortes(1);
  const vertices: number[] = [], indices: number[] = [], colores: number[] = [], uv: number[] = [];
  const n = new Map<number, number>();
  const dentro = (x: number, z: number) => tierra.some(({ r }) =>
    x >= r[0] && z >= r[1] && x <= r[2] && z <= r[3]);
  const vertice = (i: number, j: number) => {
    const k = i + xs.length * j, anterior = n.get(k);
    if (anterior !== undefined) return anterior;
    const x = xs[i], z = zs[j];
    let d2 = 9;
    for (const p of eje) d2 = min(d2, (x - p.x) ** 2 + (z - p.z) ** 2);
    const d = sqrt(d2), surco = abs(d - 0.727);
    const cerca = (r: number) => !dentro(x + r, z) || !dentro(x - r, z) || !dentro(x, z + r) || !dentro(x, z - r);
    const fin = cerca(0.01);
    const color = (x > -10 && x < 11.6 && z > -20 ? arena : gravaRoja).clone();
    color.lerp(claro, (1 - smoothstep(d, 0.93, 1.672)) * 0.365 + (1 - smoothstep(surco, 0.025, 0.334)) * 0.323);
    const costra = 0.77 + 0.198 * sin(1.91 * x + 1.73 * z) + t.azar() * 0.19;
    if (fin || cerca(costra)) color.lerp(lava, fin ? 0.926 : 0.19 + t.azar() * 0.462);
    color.multiplyScalar(0.921 + 0.186 * t.azar() + 0.051 * sin(0.931 * x - 1.318 * z));
    const indice = vertices.length / 3;
    vertices.push(x, alturaPaseo(x, z, 'orchilla') - (fin ? 0.037 : 0), z);
    colores.push(color.r, color.g, color.b);
    uv.push(x / 4.296, z / 4.296);
    n.set(k, indice);
    return indice;
  };
  for (let j = 1; j < zs.length; j++) for (let i = 1; i < xs.length; i++) {
    if (!dentro((xs[i] + xs[i - 1]) / 2, (zs[j] + zs[j - 1]) / 2)) continue;
    const a = vertice(i - 1, j - 1), b = vertice(i - 1, j), c = vertice(i, j), d = vertice(i, j - 1);
    indices.push(a, b, d, b, c, d);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const firme = new T.Mesh(geo, new T.MeshStandardMaterial({ map: grava(t.azar), roughness: 1, vertexColors: true }));
  firme.receiveShadow = true;
  t.escena.add(firme);
}
