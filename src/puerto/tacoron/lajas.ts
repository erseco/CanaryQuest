import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TACORON as t } from '../../data/dialogos';
import { COTA } from '../sitios/tacoron-plano';
import { NIVEL_MAR } from '../oleaje';

const { cos, sin, PI } = Math;
export function lajas(o: Obras) {
  const {
    t: {
      pieza,
      formas: { esfera, poste, caja },
    },
    barra,
    tocar,
  } = o;
  const { codo, oeste, este, ramal: h } = COTA;
  // Lámina arrugada en arcos, con surcos oscuros y bordes de
  // espesor decreciente. Las dos corrientes se abren al pie.
  for (const [x, z, r, angulo] of [
    [-12.324, 2.61, 1.336, -0.24],
    [-14.157, 2.831, 0.924, 0.381],
    [-11.193, 1.678, 0.695, 0.05],
  ]) {
    const f = (u: number, y: number, v: number) => [
      x + r * (u * cos(angulo) - v * sin(angulo)),
      codo + y * r,
      z + r * (v * cos(angulo) + u * sin(angulo)),
    ];
    const p = f(0, -0.268, 0);
    tocar(t.cuerda.nombre, '#473c41', p[0], p[1], p[2], r * 1.52, r * 0.696, r * 1.183, esfera);
    const v: number[] = [],
      c: number[] = [];
    const color = new T.Color();
    const pt = (i: number, j: number) => {
      const u = i / 9 - 1,
        d = j / 48;
      const final = 1 - 0.34 * d + 0.048 * sin(18 * d);
      const y = 0.42 - 0.137 * u * u + 0.058 * cos((PI * j) / 3 + u * 0.884) - 0.091 * d;
      return f(u * final, y, (d - 0.5) * 1.316 - 0.481 * u * u + 0.041 * sin(u * 8 + d * 1.108));
    };
    for (let j = 0; j < 48; j++)
      for (let i = 0; i < 18; i++) {
        const a = pt(i, j),
          b = pt(i, j + 1),
          q = pt(i + 1, j + 1),
          d = pt(i + 1, j);
        color.set(j % 6 === 2 || j % 6 === 3 ? '#3e343c' : j % 6 < 1 ? '#796968' : '#655757');
        for (const p of [a, b, q, a, q, d]) {
          v.push(...p);
          c.push(color.r, color.g, color.b);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.886 }));
    m.castShadow = m.receiveShadow = true;
    o.t.escena.add(m);
    o.marcar(t.cuerda.nombre, m);
  }

  // El aro es amarillo. El cabo queda recogido en varias vueltas
  // sobre el mismo poste, fuera de la zona de paso.
  const px = -15.029,
    pz = 16.247,
    y = oeste + 1.488;
  pieza(esfera, '#4e3e3b', px - 0.26, oeste - 0.172, pz, 1.076, 0.956, 1.354);
  pieza(esfera, '#7b5541', px - 0.31, oeste + 0.539, pz - 0.245, 0.644, 0.866, 0.773, 0.336, -0.46, -0.177);
  pieza(poste, '#784a34', px, oeste + 0.698, pz, 0.136, 1.953, 0.136);
  const anillo = new T.TorusGeometry(0.381, 0.103, 8, 32);
  const salvavidas = tocar(t.calmas.nombre, '#ffc22e', px + 0.17, y, pz + 0.061, 1, 1, 1, anillo);
  salvavidas.rotation.y = 0.982;
  anillo.dispose();
  for (let j = 0; j < 4; j++) {
    const a = PI * (j * 0.5 + 0.25),
      r = 0.395 * cos(a);
    pieza(
      esfera,
      '#fff5ce',
      px + 0.174 + 0.556 * r,
      y + 0.391 * sin(a),
      pz + 0.067 - 0.831 * r,
      0.144,
      0.123,
      0.144,
      a,
      0.982,
    );
  }
  for (let j = 0; j < 4; j++) {
    const x = px + 0.203 + j * 0.036,
      r = 0.282 + j * 0.021;
    for (let i = 0; i < 14; i++) {
      const q = (a: number) => [
        x + 0.071 * cos(a),
        y - 0.689 + r * sin(a),
        pz + 0.116 * cos(a) + 0.11 * sin(a + j * 0.27),
      ];
      barra(j % 2 ? '#81a499' : '#c6c79c', q((2 * PI * i) / 14), q((2 * PI * (i + 1)) / 14), 0.018);
    }
  }
  // Accesos de acero en las dos orillas, con los peldaños inferiores
  // bajo el agua. La superficie deja ver el fondo al asomarse.
  for (const [x, z, h, signo, nombre] of [
    [-7.941, 19.012, oeste, 1, t.paso.nombre],
    [5.461, 18.097, este, -1, t.banco.nombre],
  ] as const) {
    const gris = '#c5d6d5';
    for (const u of [-0.495, 0.495]) {
      const v = z + u;
      const puntos = [
        [x - 0.623 * signo, h, v],
        [x - 0.623 * signo, h + 0.756, v],
        [x - 0.57 * signo, h + 0.905, v],
        [x - 0.457 * signo, h + 0.981, v],
        [x + 0.211 * signo, h + 0.981, v],
        [x + 0.319 * signo, h + 0.914, v],
        [x + 0.382 * signo, h + 0.801, v],
        [x + 0.382 * signo, NIVEL_MAR, v],
      ];
      for (let i = 1; i < puntos.length; i++) barra(gris, puntos[i - 1], puntos[i], 0.069);
      pieza(poste, '#778991', x - 0.628 * signo, h + 0.04, v, 0.166, 0.064, 0.166);
    }
    for (let i = 0; i < 4; i++) {
      const h1 = h - (i + 0.55) * 0.288;
      if (h1 < NIVEL_MAR) break;
      tocar(nombre, i % 2 ? '#7b9da7' : '#9dabaa', x + 0.373 * signo, h1, z, 0.237, 0.064, 1.075);
    }
    bajoAgua(o, nombre, x + 0.382 * signo, z);
  }
  const n = t.lapillas.nombre;
  tocar(n, '#514246', 15.284, -0.014, 17.546, 1.575, 1.06, 1.376, esfera);
  for (let i = 0; i < 12; i++) {
    const u = i * 0.322;
    pieza(
      caja,
      i % 2 ? '#534144' : '#5d5050',
      15.832 + 1.12 * cos(u),
      -0.176,
      17.967 + 1.23 * sin(u),
      0.583,
      1.281 + 0.331 * cos(3 * u),
      0.669,
      0.14,
      u,
      0.364,
    );
  }
  // Un palito de madera protege el extremo del pretil.
  tocar(t.punta.nombre, '#77452b', 1.246, h + 0.854, 7.194, 0.229, 1.112, 0.229, poste);
  pieza(poste, '#a97143', 1.246, h + 1.427, 7.194, 0.275, 0.064, 0.275);
}

/** Proyección aparente del peldaño al mirar el agua desde el aire.
 * El rayo se acerca a la normal bajo la superficie. */
function bajoAgua(o: Obras, nombre: string, x: number, z: number) {
  const g = new T.BoxGeometry();
  const piezas = [
    [-0.495, 0.068, 0.715, 0.068],
    [0.495, 0.068, 0.715, 0.068],
    [0, 0.192, 0.061, 1.053],
    [0, 0.192, 0.061, 1.053],
  ];
  const v: number[] = [];
  for (const [j, [a, w, h, d]] of piezas.entries()) {
    const b = g
      .toNonIndexed()
      .scale(w, h, d)
      .translate(x, NIVEL_MAR - (j < 2 ? 0.357 : j === 2 ? 0.231 : 0.555), z + a);
    v.push(...b.attributes.position.array);
    b.dispose();
  }
  g.dispose();
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ color: '#86c8bc', roughness: 0.471 });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
   #include <begin_vertex>
   vec3 mirar = normalize(cameraPosition - transformed);
   float profundidad = max(0., ${NIVEL_MAR.toFixed(3)} - transformed.y);
   float c = clamp(mirar.y, .0, 1.);
   transformed.y += profundidad * (1.-.75*c/sqrt(.4375+.5625*c*c));
   `,
    );
  };
  const escalones = new T.Mesh(geo, mat);
  o.t.escena.add(escalones);
  o.marcar(nombre, escalones);
}
