import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Taller } from '../maqueta';
import { nivelDelVaso, type Punto } from './vasos-plano';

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

/** Subdivisión baricéntrica con los mismos cortes a cada lado de una
 * arista. La distancia al borde se calcula solo al montar la maqueta.
 * El oleaje varía el reflejo sin alterar la superficie táctil del agua. */
export function laminaDeAgua(vaso: Punto[], y: number, calado: number, entrada?: Punto) {
  function alBorde(x: number, z: number) {
    let minimo = Infinity;
    for (let i = 0; i < vaso.length; i++) {
      const [u, v] = vaso[i], [a, b] = vaso[(i + 1) % vaso.length];
      const dx = a - u, dz = b - v;
      const l = dx * dx + dz * dz;
      const f = l ? T.MathUtils.clamp(((x - u) * dx + (z - v) * dz) / l, 0, 1) : 0;
      minimo = Math.min(minimo, (x - u - dx * f) ** 2 + (z - v - dz * f) ** 2);
    }
    return Math.sqrt(minimo);
  }
  const pos: number[] = [], datos: number[] = [], indices: number[] = [];
  const n = 9;
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(vaso.map(([x, z]) => new T.Vector2(x, -z)), [])) {
    const [u, v] = vaso[a];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const x = u + (i * (vaso[b][0] - u) + j * (vaso[c][0] - u)) / n;
      const z = v + (i * (vaso[b][1] - v) + j * (vaso[c][1] - v)) / n;
      const k = pos.length / 3, vecino = k + (n - i + 1);
      pos.push(x, y, z);
      datos.push(alBorde(x, z), calado, entrada ? Math.hypot(x - entrada[0], z - entrada[1]) : 32);
      if (i + j < n) indices.push(k, vecino, k + 1);
      if (i + j < n - 1) indices.push(vecino, vecino + 1, k + 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('ribera', new T.Float32BufferAttribute(datos, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** El contorno de colisión, la excavación y el borde comparten vértices.
 * Los brillos se resuelven en una única lámina para todo el conjunto. */
export function llenarVasos(t: Taller, reloj: { value: number }, vasos: Punto[][], cotas: number[],
  profundidades: number[], tonos: { fondo: string; fondoLuz: string; agua: string; borde: string; brillo?: number; entrada?: Punto }) {
  const fondo = new T.MeshStandardMaterial({ color: tonos.fondo, emissive: tonos.fondoLuz, roughness: 0.63 });
  const agua = new T.MeshStandardMaterial({
    color: tonos.agua, emissive: '#064454', roughness: 0.18,
    transparent: true, opacity: 0.48, depthWrite: false,
  });
  const bordillo = new T.MeshStandardMaterial({ color: tonos.borde, roughness: 0.74 });
  agua.onBeforeCompile = (s) => {
    s.uniforms.reloj = reloj;
    s.uniforms.brillo = { value: tonos.brillo ?? 1 };
    s.vertexShader = 'attribute vec3 ribera;\nvarying vec3 vPiscina, vRibera;\n' + s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvPiscina = position; vRibera = ribera;',
    );
    s.fragmentShader = 'varying vec3 vPiscina, vRibera;\nuniform float reloj, brillo;\n' + s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float hondo = smoothstep(0.26, 0.715, vRibera.y);
      float costa = 1.0 - smoothstep(0.03, 1.31, vRibera.x);
      float lejos = (1.0 - costa * 0.85) * hondo;
      vec2 p = vPiscina.xz * 5.62;
      float flujo = reloj * 0.81;
      vec2 ondula = p + vec2(sin(p.y * 0.7 + flujo), cos(p.x * 0.53 - flujo)) * 0.94;
      float u = sin(ondula.x + flujo) + cos(ondula.y - flujo);
      float v = sin(dot(ondula, vec2(0.61,0.87)) - flujo * 0.7);
      float red = abs(u + 0.61 * v);
      float ancho = max(0.07, fwidth(red));
      float reflejo = (1.0 - smoothstep(0.0, ancho + 0.06, red)) / (1.0 + 1.9 * ancho);
      float suave = sin((p.x + p.y) * 0.24 - flujo) * cos(p.y * 0.36 + flujo);
      // Destellos cortos de viento. Dos ondas se abren al caer la pleamar.
      float viento = sin(ondula.y * 1.91 + ondula.x * 0.38 + flujo * 2.15);
      float sol = smoothstep(0.784, 1.0, viento - fwidth(viento) * 0.18)
        * smoothstep(0.26, 0.94, suave);
      float t = mod(reloj, 12.0);
      float onda = vRibera.z - 1.49 * t + 0.11 * suave;
      float frente = 1.0 - smoothstep(0.03, 0.31, abs(onda + 3.2));
      frente += 0.58 * (1.0 - smoothstep(0.02, 0.26, abs(onda + 9.79)));
      frente *= 1.0 - smoothstep(0.2, 4.65, vRibera.z);
      float espuma = frente * (0.32 + 0.13 * viento) + costa * costa * (0.143 + suave * 0.076);
      reflejo *= brillo * (0.94 - lejos * 0.54 + suave * 0.31);
      diffuseColor.rgb *= mix(vec3(1.02, 1.05, 0.97), vec3(0.19, 0.27, 0.51), lejos);
      diffuseColor.rgb += vec3(0.031,0.09,0.084) * suave + vec3(0.72,1.04,1.08) * (reflejo + espuma + sol);
      diffuseColor.a = clamp(0.46 + reflejo * 0.44 + 0.06 * suave + 0.21 * lejos + espuma * 0.57 + sol * 0.32, 0.0, 0.93);`,
    );
  };
  const pisos: T.BufferGeometry[] = [], labios: T.BufferGeometry[] = [], laminas: T.BufferGeometry[] = [];
  vasos.forEach((v, i) => {
    const y = cotas[i];
    const cota = y - profundidades[i];
    const nivel = nivelDelVaso(y, i);
    const hueco = ensanchar(v, -0.035);
    pisos.push(losaPlana(v, cota, cota - 0.13), losaPlana(v, y + 0.026, cota - 0.053, [hueco]));
    labios.push(losaPlana(ensanchar(v, 0.196), y + 0.082, y - 0.085, [ensanchar(v, -0.053)]));
    laminas.push(laminaDeAgua(v, nivel, nivel - cota, i === 0 ? tonos.entrada : undefined));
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
