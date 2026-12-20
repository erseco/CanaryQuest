import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { SABINAR } from '../../data/dialogos';
import { suelo, distanciaSendero } from './dehesa';

const { cos, sin, PI, floor, hypot, abs, max, min } = Math;

/** En el llano de tierra rojiza apenas hay árboles. Al nordeste de la
 * pista se apretujan las matas bajas por encima del muro. */
function matos(o: Obras) {
  const { t } = o;
  const {
    pieza,
    formas: { esfera },
    azar,
  } = t;
  const aceite = ['#476636', '#707d32', '#658041', '#5d803f', '#687235', '#879340'];
  const pardo = ['#6e594b', '#704533', '#755047', '#a16e51', '#583f3b'];
  const elegir = (c: string[]) => c[floor(c.length * azar())];
  const ocupado = (x: number, z: number, r: number) =>
    max(abs(x), abs(z)) < 6 + r || hypot(x - 18.5, z + 5.3) < 2.845 + r || hypot(x - 12.33, z - 4.9) < 1.746 + r;
  for (let i = 0; i < 1420; i++) {
    const cerca = i < 754;
    const x = cerca ? azar() * 52 - 25 : azar() * 126 - 66;
    const z = cerca ? azar() * 53 - 21 : azar() * 124 - 60;
    const d = distanciaSendero(x, z);
    const r = (0.324 + azar() ** 2 * 1.325) * (cerca ? 0.533 : 1.55);
    if (d < r + 0.854 || ocupado(x, z, r) || hypot(x + 7.13, z + 14.8) < 2.57 + r) continue;
    const y = suelo(x, z);
    if (i % 4 === 0) {
      pieza(esfera, elegir(pardo), x, y, z, 1.34 * r, r * 0.754, 0.96 * r, 0.146 * azar(), azar() * PI, 0.382 * azar());
      if (!cerca) continue;
      pieza(esfera, elegir(pardo), x + 0.819 * r, y + 0.146 * r, z + 0.379 * r, 0.592 * r, 0.469 * r, 0.686 * r);
      continue;
    }
    const h = r * (0.412 + 0.42 * azar());
    const paleta = elegir(aceite);
    pieza(esfera, '#435837', x, y + h * 0.127, z, r, h, r * 0.91, 0, azar() * PI, -0.162);
    for (let j = 0; j < (cerca ? 4 : 2); j++) {
      const a = j * 1.57 + i;
      pieza(
        esfera,
        j === 2 ? '#929c4b' : paleta,
        x + r * 0.394 * sin(a) - r * 0.14,
        y + h * (0.432 + 0.337 * azar()),
        z + r * 0.427 * cos(a) + r * 0.11,
        r * (0.57 + azar() * 0.45),
        h * 0.622,
        r * 0.673,
        0.168,
        0.655,
        0.14,
      );
    }
  }
  // Sabinas menores, expuestas en la vertiente occidental. Distintas
  // alturas y ángulos. Al abrigo del este asoman algunas copas verticales.
  for (const [x, z, r, abierta] of [
    [-9.43, 5.622, 0.813, 1],
    [-13.43, -3.39, 0.92, 1],
    [-17.13, 12.81, 1.19, 1],
    [-28.82, 21.32, 0.81, 1],
    [-18.72, -21.54, 0.748, 1],
    [-3.35, -19.77, 1.214, 1],
    [9.18, -21.311, 0.874, 0.8],
    [15.37, -12.15, 1.086, 0.6],
    [25.077, 9.34, 1.17, 0.54],
    [24.19, 17.92, 0.81, 0.39],
    [27.12, -6.451, 1.246, 0.44],
    [29.823, -16.153, 0.82, 0.39],
    [-5.346, 20.56, 0.914, 0.839],
    [0.547, 30.028, 1.255, 0.972],
    [2.468, 16.321, 0.739, 0.85],
    [17.71, 23.149, 0.773, 0.647],
    [10.824, 39.542, 1.36, 0.544],
    [-32.16, -21.433, 1.312, 1],
  ]) {
    const y = suelo(x, z),
      altura = 1.97 * r * (2 - abierta);
    o.barra('#816449', [x, y - 0.35, z], [x - 0.122 * r, y + altura * 0.621, z + 0.176 * r], r * 0.453);
    o.barra(
      '#b69272',
      [x - 0.122 * r, y + altura * 0.621, z + 0.176 * r],
      [x - 0.826 * r * abierta, y + altura * 0.837, z + 0.45 * r],
      r * 0.345,
    );
    for (let j = 0; j < 5; j++) {
      const e = j / 4,
        v = x - r * abierta * (0.741 + 1.236 * e),
        w = z + abierta * r * (0.421 + 1.107 * e);
      const alto = y + altura * (1 - 0.724 * abierta ** 2 * e);
      const color = elegir(aceite);
      o.barra(
        '#947455',
        [x - 0.704 * r * abierta, y + altura * 0.818, z + 0.381 * r],
        [v, alto - 0.095, w],
        r * (0.253 - e * 0.09),
      );
      pieza(esfera, '#254930', v, alto - 0.21 * r, w, r * 1.14, r * 0.67, r * 1.08, -0.32, 0.699, 0.416);
      for (const l of [-1, 0, 1])
        pieza(
          esfera,
          color,
          v + 0.558 * l * r,
          alto + 0.256 * r,
          w + 0.482 * l * r,
          r * 0.831,
          r * 0.612,
          r * 0.751,
          -0.1,
          0.69,
          0.43,
        );
    }
  }
  // Piedras volcánicas pequeñas a los márgenes de la pista.
  for (let i = 0; i < 716; i++) {
    const x = azar() * 49 - 24,
      z = azar() * 43 - 14;
    const d = distanciaSendero(x, z);
    if (d > 0.903 || d < 0.318 || ocupado(x, z, 0.1)) continue;
    const r = 0.046 + azar() * 0.135;
    pieza(esfera, elegir(pardo), x, suelo(x, z), z, r * 1.41, 0.626 * r, r, 0.129, azar() * PI);
  }
}

/** El viento avanza del NE al SO. Pies fijos, rodilla con poca
 * flexión y espiga casi horizontal al paso de la misma ráfaga. */
export function pastos(o: Obras) {
  matos(o);
  const { t } = o;
  const {
    azar,
    formas: { esfera },
  } = t;
  o.tocar(SABINAR.pastos.nombre, '#99725c', -7.42, suelo(-7.42, -14.53) + 0.213, -14.53, 0.859, 0.532, 0.594, esfera);
  return espigas(o, SABINAR.pastos.nombre, i => {
    const grupo = i < 220;
    const x = grupo ? -7.49 + azar() * 7.81 - 4 : azar() * 53.6 - 26.8;
    const z = grupo ? -13.45 - azar() * 4.21 : azar() * 49.4 - 20.7;
    const d = distanciaSendero(x, z);
    if (
      d < 0.376 ||
      d > 6.05 ||
      hypot(x - 12.31, z - 4.9) < 1.86 ||
      hypot(x, z) < 4.191 ||
      hypot(x - 18.5, z + 5.23) < 1.782
    )
      return;
    const nivel = suelo(x, z) - 0.087;
    return { x, z, grupo, nivel, d };
  });
}
type Mata = { x: number; z: number; grupo: boolean; nivel: number; d: number };

/** Un solo lote de tallos para cada paisaje de La Dehesa. */
export function espigas(o: Obras, nombre: string, sembrar: (i: number) => Mata | undefined) {
  const { t } = o, { azar } = t;
  const vertices: number[] = [],
    colores: number[] = [],
    indices: number[] = [],
    flexion: number[] = [];
  const verde = new T.Color('#667b27'),
    trigo = new T.Color('#da9d39'),
    sol = new T.Color('#ffe79c');
  const tallo = new T.Color();
  function lado(x: number, y: number, z: number, ancho: number, a: number, doble: number, brillo: number) {
    const u = ancho * cos(a),
      v = ancho * sin(a);
    vertices.push(x - u, y, z - v, x + u, y, z + v);
    flexion.push(doble, doble);
    for (let i = 0; i < 2; i++) colores.push(tallo.r * brillo, tallo.g * brillo, tallo.b * brillo);
  }
  for (let i = 0; i < 1044; i++) {
    const mata = sembrar(i);
    if (!mata) continue;
    const { x, z, grupo, nivel, d } = mata;
    const l = (0.248 + azar() * 0.495) * (grupo ? 1.42 : 1);
    const tam = min(1, d * 0.97);
    const tono = azar();
    for (let j = 0; j < 6; j++) {
      const h = l * tam * (0.72 + azar() * 0.541),
        a = j * PI * 0.347 + i;
      const ex = x + 0.091 * sin(a),
        ez = z + 0.091 * cos(a),
        b = flexion.length;
      const dx = h * (0.246 * sin(a) - 0.258),
        dz = h * (0.221 * cos(a) + 0.246);
      tallo.copy(verde).lerp(trigo, min(1, tono * 0.942 + azar() * 0.275));
      const u = h * 0.064 + 0.009;
      lado(ex, nivel, ez, u, a, 0, 0.42);
      lado(ex + dx * 0.326, nivel + h * 0.613, ez + dz * 0.326, u * 0.61, a, 0.24 * h, 0.917);
      if (j === 0 || (grupo && j === 3)) {
        const c = b + 4;
        tallo.lerp(sol, 0.467);
        lado(ex + dx * 0.63, nivel + h * 0.84, ez + dz * 0.63, u * 0.276, a, 0.614 * h, 1);
        indices.push(b + 2, b + 3, c, c, b + 3, c + 1);
        lado(ex + dx * 0.864, nivel + h * 0.964, ez + dz * 0.864, u * 0.806, a, 0.834 * h, 1.176);
        indices.push(c, c + 1, c + 2, c + 2, c + 1, c + 3);
      }
      const k = flexion.length;
      tallo.lerp(sol, 0.472);
      vertices.push(ex + dx, nivel + h * 1.099, ez + dz);
      colores.push(tallo.r, tallo.g, tallo.b);
      flexion.push(h);
      indices.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, k - 2, k - 1, k);
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.setAttribute('flexion', new T.Float32BufferAttribute(flexion, 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 0.74;
  const material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1, flatShading: true });
  const tiempo = { value: 0 };
  material.onBeforeCompile = shader => {
    shader.uniforms.uViento = tiempo;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
    uniform float uViento;
    attribute float flexion;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    float fase = dot(transformed.xz,vec2(-.52,.48)) - uViento*2.7;
    float a = .5+.5*sin(fase + .381*sin(transformed.z*.76));
    float racha = .273*a*a + .062*sin(3.887*fase) + .043*sin(transformed.x*3.32+uViento*5.7);
    transformed += flexion*vec3(-racha,-.47*racha,racha);`,
      );
  };
  const matas = new T.Mesh(g, material);
  matas.receiveShadow = true;
  matas.name = nombre;
  t.escena.add(matas);
  return (t: number, reducir: boolean) => {
    tiempo.value = reducir ? 0 : t;
  };
}
