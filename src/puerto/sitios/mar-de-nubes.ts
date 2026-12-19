import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Taller } from '../maqueta';

/** Una capa continua y bancos de nubes por debajo de los espigones.
 * El viento del nordeste avanza hacia -x, -z. Se mantiene una sola
 * malla aunque cada cresta avance a una velocidad algo distinta. */
export function marDeNubes(t: Taller, ladera: (x: number, z: number) => number) {
  const nubes: T.BufferGeometry[] = [];
  const { sin, cos, PI } = Math;
  const cota = -13;
  const tono = new T.Color(),
    reflejo = new T.Color('#fff6de');
  const fondo = new T.PlaneGeometry(238, 238, 38, 38).rotateX(-PI / 2).toNonIndexed();
  const capa = fondo.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(3 * capa.count), 3);
  for (let i = 0; i < capa.count; i++) {
    const x = capa.getX(i),
      z = capa.getZ(i);
    capa.setY(i, cota - 0.443 + 0.332 * sin(0.217 * x + 0.13 * z));
    tono.set('#9ebcdb').lerp(reflejo, 0.188 + 0.088 * cos(x * 0.161 - z * 0.218));
    colors.setXYZ(i, tono.r, tono.g, tono.b);
  }
  fondo.setAttribute('color', colors);
  nubes.push(fondo);
  for (let i = 0, puestas = 0; i < 1400 && puestas < 346; i++) {
    const a = t.azar() * 2 * PI;
    const r = 8 + t.azar() * 91;
    const x = sin(a) * r,
      z = cos(a) * r;
    if (ladera(x, z) > cota - 2.6) continue;
    puestas++;
    const g = new T.IcosahedronGeometry(1, 1);
    const p = g.attributes.position,
      normal = g.attributes.normal;
    const tintes = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
    const matiz = t.azar() * 0.133;
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k),
        v = p.getY(k),
        w = p.getZ(k);
      // El tono frío del sotavento modela los pliegues sin un mapa de sombras.
      tono.set('#86a7ce').lerp(reflejo, Math.min(1, 0.163 + matiz + 0.799 * Math.max(0, v) - 0.167 * u + 0.086 * w));
      tintes.setXYZ(k, tono.r, tono.g, tono.b);
      // La luz llena la cara inferior por reflexión entre los cúmulos.
      normal.setXYZ(k, u, v * 0.674 + 0.323, w);
      p.setY(k, v * (1 + 0.162 * sin(6.63 * w + 2 * u) + 0.088 * cos(5.634 * u)));
    }
    g.normalizeNormals();
    g.setAttribute('color', tintes);
    const altura = 0.796 + t.azar() * 1.692;
    const largo = 3.92 + t.azar() * 5.4,
      ancho = 3.8 + t.azar() * 5.223;
    const cumbre = cota - 0.579 + 0.832 * sin(z * 0.451 - x * 0.3) + 0.672 * cos(0.244 * x + 0.18 * z);
    if (r < 53 && i % 4) {
      // Flecos de nube que se descuelgan por sotavento.
      const fleco = g.clone();
      fleco.scale(0.563 * largo, 0.737 * altura, 0.618 * ancho);
      fleco.rotateY(0.281 + sin(x));
      fleco.translate(x - 0.69 * largo, cumbre + 0.477, z - 0.29 * ancho);
      nubes.push(fleco);
    }
    g.scale(largo, altura, ancho);
    g.rotateY(-0.742 + 0.287 * t.azar());
    g.translate(x, cumbre + 0.471 * t.azar(), z);
    nubes.push(g);
  }
  const geometria = mergeGeometries(nubes);
  for (const g of nubes) g.dispose();
  const algodon = new T.MeshStandardMaterial({ roughness: 1, vertexColors: true });
  const tiempo = { value: 0 };
  algodon.onBeforeCompile = shader => {
    shader.uniforms.tNube = tiempo;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float tNube;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
   float fase = 0.194*position.x+0.173*position.z;
   float peso = smoothstep(-13.7,-10.1,position.y);
   transformed.xz -= vec2(1.81,1.26) * peso * sin(0.127*tNube+fase);
   transformed.y += (0.27+0.451*peso)*sin(fase+0.348*tNube)+0.183*cos(0.638*position.z+0.297*tNube);
   `,
    );
  };
  const capaNubes = new T.Mesh(geometria, algodon);
  t.escena.add(capaNubes);
  return (instante: number, reducir: boolean) => {
    tiempo.value = reducir ? 0 : instante;
  };
}
