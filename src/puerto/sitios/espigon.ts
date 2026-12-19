import * as T from 'three';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { ESPOLON, VISTAS, MIRADORES } from './espigon-plano';
import { losa } from './terreno';
const { sin, cos, hypot, PI, max, min } = Math;
const { clamp } = T.MathUtils;
const picon = '#b96339',
  ceniza = '#796d66',
  pizarra = '#514448',
  toba = '#9d7160',
  cobre = '#cd8845',
  piedra = '#685351';

/** Distancia al borde pisable del lomo, medida en planta. */
function distancia(x: number, z: number) {
  let d = 99;
  for (const {
    r: [a, b, c, k],
  } of ESPOLON) {
    d = min(d, hypot(x - clamp(x, a, c), z - clamp(z, b, k)));
  }
  return d;
}

/** Dos espolones en poniente y una fila de dientes más próxima y baja.
 * En el centro, la roca sostiene el lomo del camino por ambos lados. */
export function cantos(x: number, z: number) {
  if (x > 4 || x < -43 || z > 31 || z < -32) return -48;
  let y = -48;
  if (z > -2) {
    const d = distancia(x, z);
    y = 1.28 - 0.103 * (z - x) - 0.697 * (d + 0.31) ** 1.496 + 0.577 * cos(0.629 * x + 1.279 * z);
  }
  if (x > -3 || z > 4) return y;
  const punta = (x0: number, z0: number, ancho: number, alto: number, largo: number) => {
    const u = (x - x0) / largo;
    const filo = z0 + 3.46 * u + 0.621 * cos(x * 1.092 + z * 0.237);
    const v = Math.abs(z - filo) / ancho;
    return alto - u ** 4 * 16 - 10 * v ** 1.473 + 1.054 * sin(x * 2.821 + 0.733 * z) + 0.597 * cos(x * 0.916);
  };
  const diente = punta(-12.72, -0.621, 2.016, -5.398, 7.98) + 1.159 * cos(x * 2.047);
  return max(y, diente, punta(-11.13, -9.244, 3.126, 0.598, 10.664), punta(-15.27, -18.281, 3.816, 0.066, 15.879));
}

/** La franja del sendero se ensancha en los descansos. El tablero de
 * cada atril se reconoce en la distancia por su dibujo y por sus chinchetas. */
export function espigon(t: Taller, altura: (x: number, z: number) => number) {
  const {
    pieza: p,
    formas: { caja, esfera },
  } = t;
  const { pieza: dibujo, reunir, bola, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    labio = new T.CylinderGeometry(1, 1, 1, 32);
  let n = 7163;
  const azar = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const hitos: { nombre: string; superficies: T.Mesh[] }[] = [],
    recortables = new Set<T.MeshStandardMaterial>();
  const recoger = (g: T.Group) => {
    const superficies: T.Mesh[] = [];
    g.traverse(o => {
      if (o instanceof T.Mesh) {
        superficies.push(o);
        if (o.material instanceof T.MeshStandardMaterial) recortables.add(o.material);
      }
    });
    return superficies;
  };
  for (const [i, s] of ESPOLON.entries()) {
    const [a, b, c, k] = s.r;
    const y = s.y ?? 0,
      dy = (s.y2 ?? y) - y;
    // En el cruce al pie de los roques solo se pavimenta una vez.
    losa(t, i ? s : { r: [a, 3, c, 3.717], y }, i < 3 ? picon : i < 5 ? '#99644d' : ceniza, 0.073);
    const nx = Math.ceil((c - a) * 1.61),
      nz = Math.ceil((k - b) * 1.61);
    const rx = s.eje === 'z' ? -Math.atan2(dy, k - b) : 0,
      rz = s.eje === 'x' ? Math.atan2(dy, c - a) : 0;
    for (let j = 0; j < nx; j++)
      for (let l = 0; l < nz; l++) {
        const u = (j + 0.2 + 0.596 * azar()) / nx,
          v = (l + 0.2 + 0.596 * azar()) / nz;
        const x = a + u * (c - a),
          z = b + v * (k - b);
        if (z < 3.12 || (i === 5 && hypot(x + 8.698, z - 12.681) < 1.776)) continue;
        const h = y + dy * (s.eje === 'x' ? u : v);
        const r = 0.041 + 0.097 * azar();
        const tono = i < 4 ? (azar() < 0.5 ? '#94452c' : '#d28450') : azar() < 0.5 ? '#9b8b7b' : pizarra;
        p(esfera, tono, x, h + 0.006, z, r, 0.026, r * (0.5 + 0.54 * azar()), rx, 0, rz);
      }
  }
  // El tercero es circular, en el quiebro del pedregal.
  const [px, pz, py] = VISTAS[2];
  p(labio, piedra, px, py - 0.162, pz, 1.847, 0.344, 1.847);
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12;
    p(caja, i % 2 ? ceniza : toba, px + 1.658 * sin(a), py + 0.018, pz + 1.658 * cos(a), 0.413, 0.022, 0.34, 0, a);
  }
  p(labio, '#857a73', px, py + 0.011, pz, 1.487, 0.023, 1.487);
  // Mampuestos de borde. Dejar libre la unión entre tramos.
  function orilla(a: number, b: number, c: number, k: number, h = 0.369) {
    const l = hypot(c - a, k - b),
      pasos = Math.ceil(l / 0.465),
      ang = Math.atan2(c - a, k - b);
    for (let i = 0; i < pasos; i++) {
      const u = (i + 0.5) / pasos;
      const x = a + u * (c - a),
        z = b + u * (k - b);
      const y = altura(x, z) + 0.087;
      const alto = h * (0.829 + 0.327 * azar());
      p(
        caja,
        azar() > 0.5 ? pizarra : piedra,
        x,
        y + 0.5 * alto - 0.14,
        z,
        0.281,
        alto + 0.28,
        0.449 + azar() * 0.049,
        0.043 * (azar() - 0.5),
        ang + 0.178 * (azar() - 0.5),
        0.05 * azar(),
      );
      p(
        caja,
        azar() < 0.4 ? toba : ceniza,
        x,
        y + alto + 0.014,
        z,
        0.339,
        0.085,
        l / pasos - 0.018,
        0,
        ang,
        0.102 * (azar() - 0.5),
      );
    }
  }
  orilla(-1.781, 3.596, -1.781, 4.139);
  orilla(2.785, 3.583, 2.785, 7.86);
  orilla(2.785, 7.86, 1.316, 7.86);
  orilla(-0.483, 7.86, -4.31, 7.86, 0.211);
  orilla(-1.785, 4.132, -5.103, 4.132, 0.219);
  orilla(-8.224, 4.233, -8.224, 10.539);
  orilla(-4.463, 9.141, -4.463, 14.695);
  orilla(-4.463, 14.695, -13.447, 14.695);
  orilla(-10.417, 10.913, -17.16, 10.913);
  orilla(-17.16, 10.913, -17.16, 15.434);
  orilla(-13.447, 14.695, -13.447, 20.065);
  orilla(-13.447, 20.065, -18.723, 20.065, 0.612);
  orilla(-18.723, 20.065, -18.723, 18.963, 0.629);
  orilla(-18.723, 16.763, -18.723, 15.444, 0.629);
  orilla(-18.723, 15.444, -17.16, 15.444);
  // Retamas, pequeñas flores blancas y violetas, codesos y piedras de las laderas.
  for (let i = 0, puestos = 0; i < 1300 && puestos < 236; i++) {
    const x = -21 + azar() * 25,
      z = 2.93 + azar() * 20.7;
    const r = distancia(x, z);
    if (r < 0.818 || r > 2.758 || (x > 1 && z < 5)) continue;
    const y = altura(x, z);
    if (y < -5) continue;
    puestos++;
    const tam = 0.131 + 0.346 * azar();
    if (i % 5 < 2) {
      const color = azar() > 0.5 ? ceniza : z - x < 12 ? picon : pizarra;
      p(esfera, color, x, y + 0.142, z, tam, tam * 0.865, tam * 0.923, azar(), azar() * 3.141);
    } else {
      p(esfera, i % 2 ? '#7b8942' : '#697d49', x, y + 0.089, z, tam, 0.618 * tam, tam * 1.159, 0, i);
      if (i % 4 === 0) continue;
      for (let j = 0; j < 4; j++) {
        const a = j * 1.67 + i;
        const tono = i % 7 === 0 ? '#ab88dd' : i % 3 === 0 ? '#fff5cd' : '#edbc47';
        p(esfera, tono, x + 0.61 * tam * sin(a), y + 0.122 + 0.507 * tam, z + 0.61 * tam * cos(a), 0.063, 0.059, 0.071, 0, a);
      }
    }
  }

  const tiza = '#f7e9be',
    cielo = '#508ca3',
    noche = '#204057',
    oro = '#ffc85e',
    madera = '#733f31';
  for (const [i, [x, z, y, a, b]] of VISTAS.entries()) {
    const atril = new T.Group();
    atril.position.set(a, y, b);
    atril.rotation.y = Math.atan2(x - a, z - b);
    for (const signo of [-1, 1]) {
      dibujo(piedra, 0.417 * signo, -0.06, 0, 0.24, 0.68, 0.215);
      dibujo(madera, 0.417 * signo, 0.561, 0, 0.135, 0.885, 0.14);
      dibujo(cobre, 0.417 * signo, 0.382, 0, 0.153, 0.177, 0.155);
    }
    dibujo(madera, 0, 0.708, 0, 1.083, 0.095, 0.086);
    reunir(atril);
    const cara = new T.Group();
    cara.rotation.x = -0.689;
    cara.position.y = 1.066;
    dibujo(madera, 0, 0, 0, 1.257, 0.739, 0.098);
    dibujo(cobre, 0, 0, 0.042, 1.204, 0.692, 0.055);
    dibujo(noche, 0, 0, 0.071, 1.139, 0.63, 0.03);
    dibujo(cielo, 0, 0.046, 0.09, 1.069, 0.467, 0.02);
    // Las islas, los observatorios, los diques y la rosa de los vientos.
    if (i === 0) {
      dibujo(oro, 0.293, 0.177, 0.101, 0.121, 0.121, 0.017, disco, PI / 2);
      for (const [u, w, h] of [
        [-0.321, 0.243, 0.15],
        [-0.045, 0.427, 0.354],
        [0.271, 0.328, 0.13],
      ]) {
        dibujo('#356566', u, -0.118, 0.119, w * 1.41, h * 1.826, 0.05, bola, 0, 0, 0.085);
      }
      dibujo(tiza, -0.04, 0.115, 0.138, 0.152, 0.117, 0.038, bola);
      dibujo(noche, 0, -0.139, 0.148, 1.075, 0.127, 0.026);
    } else if (i === 1) {
      dibujo('#5a4143', 0, -0.123, 0.111, 1.058, 0.09, 0.019);
      for (const [u, w] of [
        [-0.308, 0.218],
        [0.011, 0.299],
        [0.321, 0.147],
      ]) {
        dibujo(tiza, u, w * 0.459 - 0.083, 0.126, w, w, 0.044, disco, PI / 2);
        dibujo(tiza, u, 0.219 * w - 0.081, 0.127, w, 0.49 * w, 0.042);
        dibujo(noche, u, w * 0.677 - 0.094, 0.153, 0.044, 0.466 * w, 0.024, cubo, 0, 0, -0.178);
      }
    } else if (i === 2) {
      for (let j = 0; j < 4; j++)
        dibujo([pizarra, piedra, toba, picon][j], 0, -0.127 + j * 0.081, 0.112, 1, 0.093, 0.017, cubo, 0, 0, -0.119);
      for (const u of [-0.314, 0.091, 0.397])
        dibujo(tiza, u, -0.008 - u * 0.123, 0.128, 0.037, 0.348, 0.022, cubo, 0, 0, 0.205 + u * 0.88);
    } else {
      dibujo(noche, 0, 0.052, 0.118, 0.414, 0.414, 0.017, disco, PI / 2);
      for (let j = 0; j < 4; j++) {
        const ang = j * PI * 0.5 + 0.372;
        dibujo(j ? tiza : oro, -0.112 * sin(ang), 0.052 + 0.112 * cos(ang), 0.133, 0.096, 0.219, 0.021, bola, 0, 0, ang);
      }
      dibujo(cobre, 0, 0.052, 0.152, 0.062, 0.062, 0.027, disco, PI * 0.5);
    }
    for (let k = 0; k <= i; k++) dibujo(oro, (k - i / 2) * 0.116, -0.249, 0.108, 0.071, 0.071, 0.026, disco, PI / 2);
    reunir(cara);
    atril.add(cara);
    t.escena.add(atril);
    hitos.push({ nombre: MIRADORES[i].nombre, superficies: recoger(atril) });
  }
  disco.dispose();
  labio.dispose();
  return { hitos, recortables: [...recortables] };
}

/** Las coladas siguen una misma línea en las facetas de la pared.
 * Los diques oscuros cruzan estos estratos en lugar de ir con ellos. */
export function diques(tierra: T.MeshStandardMaterial) {
  tierra.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec4 paredLava;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nparedLava=vec4(position,1.0-abs(normal.y));');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 paredLava;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float pared=smoothstep(.12,.77,paredLava.w)*(1.0-smoothstep(-1.5,.4,paredLava.y));
         if(pared>.002) {
           vec3 punto=paredLava.xyz;
           float cresta=dot(punto.xz,vec2(.427,.785));
           float capa=punto.y*.716+cresta*.087+.201*sin(cresta*.706)+.037*sin(cresta*3.4);
           float veta=fract(capa);
           float luz=.67+.56*smoothstep(.06,.095,veta)-.201*smoothstep(.26,.64,veta);
           float sesgo=cresta*.227+punto.y*.084+.027*sin(.621*cresta+1.213*punto.y);
           float filo=abs(fract(sesgo)-.5);
           float umbral=.025+.017*cos(1.17*cresta);
           vec3 roca=diffuseColor.rgb*luz;
           roca+=vec3(.143,.081,.033)*(1.0-smoothstep(.038,.081,abs(veta-.224)));
           roca=mix(roca,vec3(.395,.252,.189),.781*(1.0-smoothstep(umbral+.008,umbral+.018,filo)));
           roca=mix(roca,vec3(.066,.051,.073),.828*(1.0-smoothstep(umbral-.007,umbral,filo)));
           diffuseColor.rgb=mix(diffuseColor.rgb,roca,pared);
         }`,
      );
  };
}
