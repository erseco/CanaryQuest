import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Taller } from '../maqueta';
import type { Punto } from './vasos-plano';

/** Contorno desplazado hacia fuera: el bordillo de un vaso. */
function ensanchar(contorno: Punto[], d: number): Punto[] {
  let area = 0;
  contorno.forEach(([x0, z0], i) => {
    const [x1, z1] = contorno[(i + 1) % contorno.length];
    area += x0 * z1 - x1 * z0;
  });
  const s = area > 0 ? 1 : -1;
  return contorno.map(([x, z], i) => {
    const [ax, az] = contorno[(i + contorno.length - 1) % contorno.length],
      [bx, bz] = contorno[(i + 1) % contorno.length];
    const n1 = [z - az, ax - x].map((v) => (v * s) / Math.hypot(z - az, ax - x)),
      n2 = [bz - z, x - bx].map((v) => (v * s) / Math.hypot(bz - z, x - bx));
    const nx = n1[0] + n2[0],
      nz = n1[1] + n2[1],
      l = Math.hypot(nx, nz);
    const largo = d / Math.max(0.5, (nx * n1[0] + nz * n1[1]) / l);
    return [x + (nx / l) * largo, z + (nz / l) * largo];
  });
}
/** Losa horizontal con la forma del contorno, de `arriba` a `abajo`, con huecos opcionales. */
export function losaPlana(contorno: Punto[], arriba: number, abajo: number, huecos: Punto[][] = []) {
  const forma = new T.Shape(contorno.map(([x, z]) => new T.Vector2(x, -z)));
  for (const h of huecos) forma.holes.push(new T.Path(h.map(([x, z]) => new T.Vector2(x, -z))));
  const geo = new T.ExtrudeGeometry(forma, { depth: arriba - abajo, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, abajo, 0);
  return geo;
}

/** El contorno de colisión, la excavación y el borde comparten vértices.
 * Los brillos se resuelven en una única lámina para todo el conjunto. */
export function llenarVasos(t: Taller, reloj: { value: number }, vasos: Punto[][], cotas: number[],
  profundidades: number[], tonos: { fondo: string; fondoLuz: string; agua: string; borde: string; brillo?: number }) {
  const fondo = new T.MeshStandardMaterial({ color: tonos.fondo, emissive: tonos.fondoLuz, roughness: 0.63 });
  const agua = new T.MeshStandardMaterial({
    color: tonos.agua, emissive: '#064454', roughness: 0.18,
    transparent: true, opacity: 0.48, depthWrite: false,
  });
  const bordillo = new T.MeshStandardMaterial({ color: tonos.borde, roughness: 0.74 });
  agua.onBeforeCompile = (s) => {
    s.uniforms.reloj = reloj;
    s.uniforms.brillo = { value: tonos.brillo ?? 1 };
    s.vertexShader = 'varying vec3 vPiscina;\n' + s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvPiscina = position;',
    );
    s.fragmentShader = 'varying vec3 vPiscina;\nuniform float reloj, brillo;\n' + s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      vec2 p = vPiscina.xz * 6.1;
      float flujo = reloj * 0.81;
      vec2 ondula = p + vec2(sin(p.y * 0.7 + flujo), cos(p.x * 0.53 - flujo)) * 0.94;
      float u = sin(ondula.x + flujo) + cos(ondula.y - flujo);
      float v = sin(dot(ondula, vec2(0.61,0.87)) - flujo * 0.7);
      float red = abs(u + 0.61 * v);
      float ancho = max(0.07, fwidth(red));
      float reflejo = (1.0 - smoothstep(0.0, ancho + 0.06, red)) / (1.0 + 1.9 * ancho);
      float suave = sin((p.x + p.y) * 0.24 - flujo) * cos(p.y * 0.36 + flujo);
      reflejo *= brillo;
      diffuseColor.rgb += vec3(0.056,0.18,0.16) * suave + reflejo * vec3(0.9,1.1,1.2);
      diffuseColor.a = 0.35 + reflejo * 0.48 + 0.07 * suave;`,
    );
  };
  const pisos: T.BufferGeometry[] = [], labios: T.BufferGeometry[] = [], laminas: T.BufferGeometry[] = [];
  vasos.forEach((v, i) => {
    const y = cotas[i];
    const cota = y - profundidades[i];
    const nivel = y - (i === 2 ? 0.055 : 0.13);
    const hueco = ensanchar(v, -0.035);
    pisos.push(losaPlana(v, cota, cota - 0.13), losaPlana(v, y + 0.026, cota - 0.053, [hueco]));
    labios.push(losaPlana(ensanchar(v, 0.196), y + 0.082, y - 0.085, [ensanchar(v, -0.053)]));
    const forma = new T.Shape(v.map(([x, z]) => new T.Vector2(x, -z)));
    const geo = new T.ShapeGeometry(forma).toNonIndexed();
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, nivel, 0);
    laminas.push(geo);
  });
  function juntar(lista: T.BufferGeometry[], mate: T.MeshStandardMaterial) {
    const geo = mergeGeometries(lista);
    const m = t.superficie(geo, mate, 0, 0, 0, 1, 1, 1, 1);
    geo.dispose();
    for (const g of lista) g.dispose();
    return m;
  }
  juntar(labios, bordillo);
  juntar(pisos, fondo).castShadow = false;
  const espejo = juntar(laminas, agua);
  espejo.name = 'Agua de las piscinas';
  espejo.castShadow = false;
  espejo.renderOrder = 1;
  return espejo;
}
