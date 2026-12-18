import * as T from 'three';
import type { Taller } from '../maqueta';

type Eje = { x: number; y: number; z: number; dx: number; dz: number };
type Punto = { x: number; y: number; z: number };

const hierro = '#232b33', claro = '#f6f0dc', amarillo = '#ffc122';
const borde = 2.595;
const fuera = (p: Eje, d: number) => ({ x: p.x - p.dz * d, y: p.y, z: p.z + p.dx * d });

/** El Horno sube hacia el cruce de la cancha. El pasamanos sigue el
 * borde del muro y el aparcamiento queda al lado de la ladera. */
export function calleDelHorno(t: Taller, via: Eje[]) {
  const { pieza, ventanas, formas: { caja, poste, esfera } } = t;
  const giro = new T.Euler();
  const sombrero = new T.CylinderGeometry(0.081, 0.254, 0.145, 12);
  const orientacion = (a: Punto, b: Punto) => {
    const dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y;
    giro.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ').reorder('XYZ');
    return Math.hypot(dx, dz, dy);
  };
  function banda(a: Punto, b: Punto, y: number, w: number, h: number, color: string, extra = 0.023) {
    const d = orientacion(a, b);
    pieza(caja, color, (a.x + b.x) / 2, (a.y + b.y) / 2 + y, (a.z + b.z) / 2, w, h, d + extra,
      giro.x, giro.y, giro.z);
  }
  function farola(p: Eje, doble: boolean) {
    const o = fuera(p, doble ? 2.427 : -2.526);
    const h = doble ? 4.72 : 3.86;
    const { x, z } = o, y = o.y + 0.088;
    pieza(poste, hierro, x, y + h / 2, z, 0.088, h, 0.088);
    pieza(poste, '#39424a', x, y + 0.284, z, 0.184, 0.707, 0.184);
    for (const alto of [0.09, 0.61, h - 0.254, h])
      pieza(poste, hierro, x, y + alto, z, alto > 1 ? 0.15 : 0.226, 0.075, alto > 1 ? 0.15 : 0.226);
    pieza(esfera, hierro, x, y + h + 0.128, z, 0.094, 0.163, 0.094);
    for (const l of doble ? [1, -1] : [1]) {
      const dx = (doble ? p.dx : -p.dz) * l, dz = (doble ? p.dz : p.dx) * l;
      const a = x + dx * 0.61, b = z + dz * 0.61;
      pieza(caja, hierro, x + dx * 0.324, y + h, z + dz * 0.324, 0.065, 0.071, 0.707, 0, Math.atan2(dx, dz));
      pieza(poste, hierro, a, y + h - 0.083, b, 0.079, 0.212, 0.079);
      pieza(sombrero, '#374349', a, y + h - 0.241, b, 1, 1, 1);
      pieza(poste, hierro, a, y + h - 0.319, b, 0.528, 0.041, 0.528);
      ventanas.push([a, y + h - 0.45, b, 0.246, 0.23, 0.246]);
      for (let k = 0; k < 4; k++)
        pieza(poste, hierro, a + 0.171 * Math.cos(k * Math.PI / 2), y + h - 0.457,
          b + 0.171 * Math.sin(k * Math.PI / 2), 0.024, 0.238, 0.024);
      pieza(poste, hierro, a, y + h - 0.584, b, 0.319, 0.044, 0.319);
    }
  }

  let postes = 0;
  for (let i = 1; i < via.length; i++) {
    const a = { ...via[i - 1] }, b = { ...via[i] };
    const tira = (d: number, y: number, w: number, h: number, color: string, extra?: number) =>
      banda(fuera(a, d), fuera(b, d), y, w, h, color, extra);
    if (b.x > 13.86) break;
    // Las plazas se abren al carril. El mismo tono blanco recorta el lado de monte.
    tira(-2.346, 0.046, 0.173, 0.207, claro);
    if (a.x > -19.1 && b.x < 11.6) {
      tira(-1.154, 0.047, 0.049, 0.016, claro);
      if (i % 5 === 1) banda(fuera(a, -2.28), fuera(a, -1.139), 0.049, 0.06, 0.018, claro);
    }
    if ([9, 31, 55].includes(i)) {
      // Sentido de bajada. La punta y la cola apoyan en el mismo plano.
      const origen = fuera(a, -0.162);
      const punto = (d: number, l: number) => ({
        x: origen.x + a.dx * d - a.dz * l, y: a.y + 0.057 * d, z: origen.z + a.dz * d + a.dx * l,
      });
      banda(punto(-0.49, 0), punto(0.7, 0), 0.063, 0.161, 0.025, claro);
      for (const l of [-1, 1]) banda(punto(-0.49, 0), punto(0.04, l * 0.386), 0.063, 0.15, 0.024, claro);
    }
    if (a.x < -18.96) continue;
    // Rebaje junto al paso de cebra.
    for (const p of [a, b]) p.y -= 0.153 * (1 - T.MathUtils.smoothstep(p.x, -18.81, -16.98));
    // Losetas crema con bordillo amarillo, cambios de tono y tapas de registros.
    tira(1.788, 0.023, 1.736, 0.116, '#ae9c82', 0.06);
    for (let j = 0; j < 3; j++)
      tira(1.247 + j * 0.539, 0.082, 0.532, 0.021, (j + i) % 4 === 1 ? '#dfccaa' : '#ecd8b7', -0.009);
    tira(0.958, 0.053, 0.12, 0.101, amarillo);
    if (i % 13 === 4) {
      tira(1.789, 0.097, 0.337, 0.013, '#705d55', -0.118);
      tira(1.789, 0.104, 0.281, 0.01, '#958675', -0.173);
      tira(1.789, 0.112, 0.124, 0.009, '#675e55', -0.297);
    }
    if (a.x < -16.738 || b.x > 12.98) continue;
    const u = fuera(a, borde), v = fuera(b, borde);
    const d = Math.hypot(v.x - u.x, v.z - u.z);
    const alto = Math.max(0.468, a.y - 0.34);
    pieza(caja, '#544c48', (u.x + v.x) / 2, (u.y + v.y - alto) / 2, (u.z + v.z) / 2,
      0.214, alto + 0.07, d + 0.073, 0, Math.atan2(v.x - u.x, v.z - u.z));
    tira(borde, 0.082, 0.204, 0.116, '#928a7a');
    for (const y of [0.255, 0.814, 1.008]) banda(u, v, y, 0.06, y > 1 ? 0.052 : 0.032, hierro);
    for (let j = 0; j < 3; j++) {
      const l = j / 3, ancho = i % 2 === 0 && !j ? 0.062 : 0.029;
      pieza(caja, hierro, u.x + l * (v.x - u.x), u.y + l * (v.y - u.y) + 0.561, u.z + l * (v.z - u.z),
        ancho, 0.917, ancho);
    }
    if (postes++ % 17 === 3) farola(a, true);
    if (i % 23 === 7) farola(a, false);
  }
  sombrero.dispose();
}

/** Hojas anchas en roseta y matas secas entre los callaos. Las hojas
 * tienen un pliegue a cada lado del nervio y una punta levantada. */
export function solarPedregoso(t: Taller, via: Eje[], suelo: (x: number, z: number) => number) {
  const { sin, cos } = Math;
  let s = 714;
  const azar = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const roca = new T.IcosahedronGeometry(0.5);
  const hoja = new T.BufferGeometry();
  hoja.setAttribute('position', new T.Float32BufferAttribute([
    0, 0, 0, -0.145, 0.36, 0.26, 0, 0.29, 0.32, 0.145, 0.36, 0.26,
    -0.093, 0.55, 0.69, 0, 0.506, 0.72, 0.093, 0.55, 0.69, 0, 0.72, 0.921,
  ], 3));
  hoja.setIndex([0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 5, 2, 5, 3, 3, 5, 6, 4, 7, 5, 5, 7, 6]);
  hoja.computeVertexNormals();
  const eje = new T.Object3D();
  const hojas: [T.Matrix4, string][] = [], piedras: [T.Matrix4, string][] = [];
  function colocar(destino: typeof hojas, color: string, x: number, y: number, z: number,
    w: number, h: number, d: number, giro: number, inclinacion = 0) {
    eje.position.set(x, y, z);
    eje.rotation.set(inclinacion, giro, 0, 'YXZ');
    eje.scale.set(w, h, d);
    eje.updateMatrix();
    destino.push([eje.matrix.clone(), color]);
  }
  for (let i = 0; i < 229; i++) {
    const p = via[Math.floor(azar() * via.length)];
    const { x, z } = fuera(p, -3.49 - 12.1 * azar() ** 1.53);
    if (x < -29 || x > 10 || z < -24 || (z < -15 && x < -22)) continue;
    const y = suelo(x, z);
    const r = 0.363 + 0.662 * azar();
    for (let j = 0; j < 5; j++) {
      const radio = (j ? 0.13 + azar() * 0.373 : 0.91) * r;
      const a = azar() * 6.28, u = x + sin(a) * j * 0.161, v = z + cos(a) * j * 0.161;
      const gris = ['#594c49', '#755d4d', '#56463f', '#3c383c', '#9c7757'][i % 5];
      colocar(piedras, gris, u, suelo(u, v) - 0.031, v, radio * 1.35, radio * 0.91, radio, a, azar() * 0.375);
    }
    if (i % 7 === 0) {
      for (let j = 0; j < 17; j++) {
        const a = j * 2.4 + i;
        colocar(hojas, ['#80ad8b', '#a8bd87', '#638e78', '#b0c987'][j % 4],
          x, y - 0.016, z, r * 1.17, r * 1.14, r * 0.951, a, j * -0.068 + 0.425);
      }
    } else if (i % 4 === 1) {
      for (let j = 0; j < 8; j++) {
        const a = j * 2.4 + i;
        colocar(piedras, j % 3 ? '#ad954f' : '#cbb779', x + sin(a) * r * 0.27, y + r * 0.183,
          z + cos(a) * r * 0.27, r * 0.233, r * 0.92, r * 0.193, a, 0.196 + azar() * 0.968);
      }
    }
  }
  const color = new T.Color();
  for (const [forma, lista] of [[hoja, hojas], [roca, piedras]] as const) {
    const material = new T.MeshStandardMaterial({ roughness: 1, side: forma === hoja ? T.DoubleSide : T.FrontSide });
    const grupo = new T.InstancedMesh(forma, material, lista.length);
    lista.forEach(([matriz, tono], i) => {
      grupo.setMatrixAt(i, matriz);
      grupo.setColorAt(i, color.set(tono));
    });
    grupo.receiveShadow = true;
    grupo.castShadow = forma === hoja;
    t.escena.add(grupo);
  }
}
