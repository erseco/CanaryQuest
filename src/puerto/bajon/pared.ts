import * as T from 'three';
import { BOCA, corte, type Perfil } from '../../sistemas/Crestas';
import { tallerSalon, type TallerSalon } from '../pena/madera';
const { sin, cos, PI, max, min } = Math;
const piedras = ['#364759', '#484559', '#2d354c', '#4f4a57', '#514254', '#393451', '#485464'];
const vivas = ['#c34338', '#e88b22', '#cc5644', '#be4752', '#fd793c', '#d7a940', '#fbbe51'];
function reflejos(m: T.MeshStandardMaterial, t: { value: number }) {
  m.onBeforeCompile = shader => {
    shader.uniforms.segundos = t;
    shader.vertexShader =
      'varying vec3 fisura;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 fisura=(modelMatrix*vec4(transformed,1.)).xyz;`,
      );
    shader.fragmentShader =
      'varying vec3 fisura;\nuniform float segundos;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec2 p=vec2(fisura.x+.067*fisura.z,fisura.y-.653*fisura.z)*3.58;
 float t=segundos;
 vec2 q=p+.59*sin(p.yx*1.188+vec2(.381,-.528)*t)+.38*cos(p.xy*.74-p.yx*.27+.437*t);
 float trazo=sin(q.x-q.y*.61+.651*t)+.64*cos(q.y+.462*t)+.58*sin(q.x+q.y*1.17-.425*t);
 float destello=1.-smoothstep(.007,.343,abs(trazo));
 float h=smoothstep(-3.85,3.2,fisura.y);
 float pulso=.33+.25*sin(p.x*.319-p.y*.193+t*.491);
 outgoingLight*=vec3(.895,.956,1.)*(.852+.341*h+pulso*.296+destello*(.151+.262*h));
 outgoingLight+=vec3(.023,.16,.17)*(destello*pulso*h+.126*h);
 #include <opaque_fragment>`,
      );
  };
}
function esponjas(o: TallerSalon, x: number, y: number, z: number, r: number, k: number) {
  const { azar, p, bola, viga } = o;
  const color = vivas[k % vivas.length];
  const tubo = o.rama;
  const clase = k % 5;
  if (clase === 2 || clase === 4) {
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.207 + azar() * 0.161,
        l = r * (0.556 + azar());
      const xx = x + r * (i - 2) * 0.293,
        zz = z + azar() * 0.23;
      p(i === 2 ? '#ff8b38' : color, xx, y + 0.284 * l, zz, l * 0.389, l, l * 0.394, tubo, 0, 0, -a);
      p(
        '#802938',
        xx + 0.489 * l * sin(a),
        y + (0.28 + 0.493 * cos(a)) * l,
        zz,
        l * 0.261,
        0.061 * l,
        l * 0.286,
        bola,
        0,
        0,
        -a,
      );
    }
  } else if (clase === 1) {
    // Pólipos entre las rocas.
    p('#f79e3f', x, y, z, 0.893 * r, 0.875 * r, 0.78 * r, bola);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 2 * PI,
        u = sin(a) * 0.59 * r,
        v = cos(a) * 0.36 * r,
        h = r * (0.53 + 0.5 * azar());
      viga(
        i % 2 ? '#f67652' : '#f1996c',
        [x + 0.24 * u, y, z + 0.23 * v],
        [x + u, y + 0.57 * h, z + v],
        0.158 * r,
        0.128 * r,
        o.rama,
      );
      p('#fff4bb', x + u, y + 0.57 * h, z + v, 0.169 * r, 0.229 * r, 0.17 * r, bola);
    }
  } else if (clase === 3) {
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.346;
      const h = (1.552 + azar() * 0.72) * r;
      const fin = [x + sin(a) * h, y + cos(a) * h, z + r * azar() * 0.352];
      viga(color, [x, y - 0.377 * r, z], fin, 0.155 * r, 0.142 * r, o.rama);
      for (let u = 0; u < 3; u++) {
        const t = 0.32 + 0.211 * u,
          k = a + 0.468 * (u % 2 ? 1 : -1);
        const nace = [x + t * (fin[0] - x), y + t * (fin[1] - y), z + t * (fin[2] - z)];
        const punta = [nace[0] + sin(k) * r * 0.951, nace[1] + cos(k) * r * 0.951, nace[2]];
        viga(color, nace, punta, 0.101 * r, 0.094 * r, o.rama);
        p('#ffcd8b', punta[0], punta[1], punta[2], r * 0.14, r * 0.151, r * 0.145, bola);
      }
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const a = (i - 3.5) * 0.352,
        l = r * (0.65 + azar() * 0.665);
      p(
        i % 2 ? '#3dac89' : '#267773',
        x + 0.37 * l * sin(a),
        y + 0.363 * l * cos(a),
        z + 0.21 * azar(),
        0.238 * l,
        l,
        0.241 * l,
        bola,
        0,
        0.131,
        -a,
      );
    }
  }
}
function frente(o: TallerSalon, perfil: Perfil) {
  const { p, azar, bola } = o;
  const contorno = new T.Shape(perfil.map(([x, y]) => new T.Vector2(x, y)));
  const macizo = new T.ExtrudeGeometry(contorno, {
    depth: 2.55,
    bevelSegments: 1,
    bevelSize: 0.038,
    bevelThickness: 0.063,
  });
  p('#252a43', 0, 0, -2.613, 1, 1, 1, macizo);
  macizo.dispose();
  let k = 0;
  for (let i = 0; i < perfil.length; i++) {
    const [x0, y0] = perfil[i],
      [x1, y1] = perfil[(i + 1) % perfil.length];
    const u = x1 - x0,
      v = y1 - y0,
      d = Math.hypot(u, v),
      n = Math.ceil(d / 0.475);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n,
        x = x0 + u * t,
        y = y0 + v * t;
      if (y < -5.9 || Math.abs(x) > 8.92) continue;
      const l = 0.443 + azar() * 0.486;
      for (let a = 0; a < 3; a++) {
        const ancho = a ? 0.99 : 0.39;
        const r = l * (1 + 0.47 * a);
        p(
          piedras[Math.floor(azar() * piedras.length)],
          x + (v / d) * (0.034 + a * 0.469),
          y - (u / d) * (0.034 + a * 0.469),
          0.116 + azar() * 0.124,
          r * 1.291,
          r * ancho,
          0.93 + 0.42 * azar(),
          a === 0 ? bola : o.cubo,
          0.27 * azar(),
          0.097 * azar(),
          Math.atan2(v, u) + (azar() - 0.5) * 0.169,
        );
      }
      if (azar() < 0.618) {
        const xs = x + (v / d) * 0.137,
          ys = y - (u / d) * 0.178;
        esponjas(o, xs, ys, 0.754, 0.154 + azar() * 0.194, k++);
      }
    }
  }
  const xmin = min(...perfil.map(q => q[0])),
    xmax = max(...perfil.map(q => q[0])),
    ymax = max(...perfil.map(q => q[1]));
  for (let i = 0; i < 131; i++) {
    const x = xmin + (xmax - xmin) * azar(),
      y = -5.4 + (5.4 + ymax) * azar();
    const interior = perfil.every(([a, b], k) => {
      const [c, d] = perfil[(k + 1) % perfil.length];
      return (c - a) * (y - b) - (d - b) * (x - a) < -0.964;
    });
    if (!interior) continue;
    const tam = 0.45 + azar() * 0.718;
    p(
      piedras[Math.floor(azar() * piedras.length)],
      x,
      y,
      0.309,
      tam * 1.44,
      tam,
      0.71 + azar() * 0.347,
      bola,
      azar(),
      0.15,
      azar() * 0.943,
    );
    if (i % 4 === 0) {
      for (let j = 0; j < 7; j++) {
        const r = 0.084 + azar() * 0.219;
        p(
          vivas[(i + (j % 3)) % vivas.length],
          x + r * cos(j * 2.35),
          y + r * sin(j * 2.35),
          0.792,
          r,
          r * 0.79,
          0.083,
          bola,
          0.11,
          0.015,
          j,
        );
      }
    }
  }
}
function grieta(o: TallerSalon) {
  const { x, y } = BOCA;
  const { p, bola, taza } = o;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2;
    p(
      piedras[(i + 4) % piedras.length],
      x + 0.671 * cos(a),
      y + 0.536 * sin(a),
      0.918,
      0.713,
      0.421,
      0.768,
      bola,
      0.115,
      0.22,
      a + PI / 2,
    );
  }
  p('#0d172e', x, y, 1.128, 1.29, 0.993, 0.316, taza);
  p('#030b23', x, y, 1.215, 1.086, 0.81, 0.266, taza);
  esponjas(o, x + 0.461, y - 0.511, 1.331, 0.242, 3);
  esponjas(o, x - 0.149, y - 0.687, 1.246, 0.173, 2);
}
export function escarpe(g: T.Group, n: number) {
  const o = tallerSalon(false),
    tiempo = { value: 0 };
  for (const perfil of corte(n).rocas) frente(o, perfil);
  if (n === 0) grieta(o);
  const superficie = o.unir(g);
  reflejos(superficie.material, tiempo);
  o.cerrar();
  return (t: number) => {
    tiempo.value = t;
  };
}
/** Las dos cumbres que se pierden al otro lado de la cresta. */
export function lejanias(g: T.Group) {
  const o = tallerSalon(false),
    { p, azar, bola } = o;
  for (let i = 0; i < 2; i++) {
    const c = i ? ['#0b4770', '#12446e', '#12466b'] : ['#1f7395', '#1c718e', '#106688'];
    for (const [x, y, w] of i
      ? [
          [1.81, -2.67, 2.1],
          [-5.49, -1.92, 1.5],
          [-2.8, -3.96, 2.48],
          [6.62, -1.31, 1.95],
        ]
      : [
          [2.83, 0.285, 1.38],
          [-2.459, 0.956, 1.48],
          [-0.936, -1.069, 2.8],
          [-7.16, -0.05, 2.678],
          [6.05, -1.625, 2.63],
        ]) {
      const z = i ? -5.91 : -9.951;
      for (let k = 0; k < 8; k++) {
        const dx = (k / 7 - 0.5) * w * 2,
          alto = y - Math.abs(dx) * (1 + azar() * 0.5) + azar() * 0.37;
        p(
          c[k % 3],
          x + dx,
          alto - 2.836,
          z,
          1.656 + azar() * w,
          5.94,
          1.82,
          bola,
          0.058,
          0.051,
          (azar() - 0.5) * 0.51,
        );
        for (let j = 0; j < 4; j++)
          p(
            c[k % 3],
            x + dx + (azar() - 0.5) * 0.763,
            alto - 0.446 - j * 0.621,
            z + 0.395 + azar() * 0.348,
            1.186 + azar() * 0.644,
            0.816 + azar(),
            1.827,
            bola,
            0.161,
            azar(),
            azar() - 0.5,
          );
      }
    }
  }
  const m = o.unir(g);
  m.material.flatShading = true;
  m.material.onBeforeCompile = shader => {
    shader.vertexShader =
      'varying vec3 punto;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
 punto=position;`,
      );
    shader.fragmentShader =
      'varying vec3 punto;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float h=smoothstep(-5.96,1.482,punto.y);
 vec3 mar=mix(vec3(.002,.021,.086),vec3(.014,.319,.405),h);
 outgoingLight=mix(mar,outgoingLight,.235+.199*smoothstep(-9.,-4.,punto.z));
 #include <opaque_fragment>`,
      );
  };
  o.cerrar();
}
