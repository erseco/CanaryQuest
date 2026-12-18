import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Taller } from '../maqueta';
import { ALTA, BAJA, VASOS, type Punto } from './caleta-plano';

/** Vasos independientes del océano. La luz dibuja cáusticas sobre el fondo
 * y la lámina permite ver tanto el revestimiento como la escalera. */
export function piscinas(
  t: Taller, reloj: { value: number },
  losa: (p: Punto[], y: number, b: number, huecos?: Punto[][]) => T.BufferGeometry,
  margen: (p: Punto[], d: number) => Punto[],
) {
  const { pieza, superficie } = t;
  const { caja, poste } = t.formas;
  const fondo = new T.MeshStandardMaterial({ color: '#47c1e3', emissive: '#105779', roughness: 0.63 });
  const agua = new T.MeshStandardMaterial({
    color: '#70ddfb', emissive: '#064454', roughness: 0.18,
    transparent: true, opacity: 0.48, depthWrite: false,
  });
  const bordillo = new T.MeshStandardMaterial({ color: '#514d4d', roughness: 0.74 });
  agua.onBeforeCompile = (s) => {
    s.uniforms.reloj = reloj;
    s.vertexShader = 'varying vec3 vPiscina;\n' + s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvPiscina = position;',
    );
    s.fragmentShader = 'varying vec3 vPiscina;\nuniform float reloj;\n' + s.fragmentShader.replace(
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
      diffuseColor.rgb += vec3(0.056,0.18,0.16) * suave + reflejo * vec3(0.9,1.1,1.2);
      diffuseColor.a = 0.35 + reflejo * 0.48 + 0.07 * suave;`,
    );
  };
  const pisos: T.BufferGeometry[] = [], labios: T.BufferGeometry[] = [], laminas: T.BufferGeometry[] = [];
  VASOS.forEach((v, i) => {
    const y = i ? BAJA : ALTA;
    const cota = y - [0.76, 0.61, 0.33][i];
    const nivel = y - (i === 2 ? 0.055 : 0.13);
    const hueco = margen(v, -0.035);
    pisos.push(losa(v, cota, cota - 0.13), losa(v, y + 0.026, cota - 0.053, [hueco]));
    labios.push(losa(margen(v, 0.196), y + 0.082, y - 0.085, [margen(v, -0.053)]));
    const forma = new T.Shape(v.map(([x, z]) => new T.Vector2(x, -z)));
    const geo = new T.ShapeGeometry(forma).toNonIndexed();
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, nivel, 0);
    laminas.push(geo);
  });
  function juntar(lista: T.BufferGeometry[], mate: T.MeshStandardMaterial) {
    const geo = mergeGeometries(lista);
    const m = superficie(geo, mate, 0, 0, 0, 1, 1, 1, 1);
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

  // Peldaños sumergidos paralelos al paño recto del vaso junto al mirador.
  const [a, b] = [VASOS[0][8], VASOS[0][9]];
  const giro = Math.atan2(a[1] - b[1], b[0] - a[0]) + Math.PI;
  for (let k = 0; k < 4; k++) {
    const d = 0.116 + k * 0.232;
    const x = (a[0] + b[0]) / 2 - Math.sin(giro) * d;
    const z = (a[1] + b[1]) / 2 - Math.cos(giro) * d;
    const y = ALTA - 0.16 - k * 0.153;
    pieza(caja, ['#9ec3bd', '#75c1c6', '#53b5cf', '#319dbe'][k], x, y - 0.102, z, 2.36, 0.204, 0.237, 0, giro);
    pieza(caja, '#296a80', x - Math.sin(giro) * 0.096, y + 0.007, z - Math.cos(giro) * 0.096, 2.37, 0.016, 0.038, 0, giro);
  }
  // Las patas sumergidas de las escalas se ven a través del agua.
  for (const [i, ladoVaso] of [[0, 13], [0, 6], [1, 13], [2, 3]]) {
    const [xa, za] = VASOS[i][ladoVaso], [xb, zb] = VASOS[i][ladoVaso + 1];
    const x = (xa + xb) * 0.5, z = (za + zb) * 0.5, y = i ? BAJA : ALTA;
    const giro = Math.atan2(za - zb, xb - xa);
    const fx = Math.sin(giro), fz = Math.cos(giro);
    const largo = i === 2 ? 1.11 : 1.4;
    for (const lado of [-0.24, 0.24]) {
      const px = x - fz * lado, pz = z + fx * lado;
      pieza(poste, '#cad5d8', px - fx * 0.15, y + 0.43, pz - fz * 0.15, 0.061, 0.86, 0.061);
      pieza(caja, '#ecf4ec', px + fx * 0.1, y + 0.86, pz + fz * 0.1, 0.066, 0.064, 0.57, 0, giro);
      pieza(poste, '#cfd6d8', px + fx * 0.36, y + 0.856 - largo / 2, pz + fz * 0.36, 0.064, largo, 0.064);
    }
    for (let k = 0; k < (i === 2 ? 2 : 3); k++)
      pieza(caja, '#738e96', x + fx * 0.36, y - 0.231 * k, z + fz * 0.36, 0.52, 0.062, 0.11, 0, giro);
  }
}
