import * as T from 'three';
import type { Obras } from './pinar-taller';
import { terreno } from './terreno';
import { SUELOS } from './julan-plano';

const { sin, cos, min, max, exp, abs } = Math;
const { smoothstep } = T.MathUtils;
const pino = ['#384b38', '#405d3e', '#59713e', '#73873e', '#74924e'];
const ceniza = ['#594748', '#71615a', '#684d4b', '#564846', '#926858', '#59484a', '#7f6d5f'];
const verde = ['#736d3d', '#75763c', '#71673c', '#9c973f', '#69652f', '#686b42', '#947d43', '#a18e53'];
const cauce = (x: number, z: number) => x - 26.181 - 2.67 * cos(0.186 * z) - z * 0.187;
const cima = (x: number) => 12.611 + 7.437 * smoothstep(x, 14, 24.56);

/** La vaguada va de la cabecera del aparcamiento al mar. El corte en la
 * tosca queda al otro lado de la carretera, por debajo de los pinos. */
function perfil(x: number, z: number) {
  const d = z - cima(x),
    u = cauce(x, z);
  const volcan = sin(x * 0.173 + z * 0.116) + 0.462 * sin(0.561 * x - z * 0.39) + 0.673 * cos(x * 0.339 + z * 0.204);
  const roca = 5.76 * smoothstep(d + volcan * 0.363, 1.617, 6.011) + 0.172 * max(0, d);
  const corte = (0.62 + 0.256 * volcan) * max(0, min(5, -x - 28.665)) * smoothstep(z, -14, 2);
  const fondo = min(0, z - 2) * 0.347 - 0.25 * abs(x) * 0.088 + volcan * 0.839;
  const sur = 7.455 * exp(-((u / (3.16 - 0.089 * min(0, z))) ** 2)) * (1 - smoothstep(z, -31, -2));
  return fondo + roca + corte - sur;
}

// Tras la salida al Pinar, el asfalto sigue la ladera hacia el este.
// El mismo arco guía los vértices del terraplén y las marcas de la curva.
const radio = 15.45,
  ox = -24.523 - radio,
  oz = -15.86,
  longitud = (radio * Math.PI) / 2;
function distancia(x: number, z: number) {
  const u = max(0, x - ox),
    v = oz - z;
  return abs(Math.hypot(u, v) - radio);
}
const rasante = (s: number) => -2.678 - 0.119 * s;
export function carreteraEste(o: Obras, asfalto: string, raya: string) {
  const { t, barra } = o;
  function p(s: number, r: number, h = 0) {
    const a = min(s / radio, Math.PI / 2);
    return [ox + cos(a) * (radio + r) - max(0, s - longitud), rasante(s) + h, oz - sin(a) * (radio + r)];
  }
  const vs: number[] = [];
  for (let i = 0; i < 54; i++) {
    const s = i * 1.155,
      b = s + 1.155;
    const a0 = p(s, -3.097),
      a1 = p(s, 3.097),
      b0 = p(b, -3.097),
      b1 = p(b, 3.097);
    vs.push(...a0, ...a1, ...b0, ...a1, ...b1, ...b0);
    if (i % 3 === 0) barra(raya, p(s, -2.636, 0.017), p(b, -2.636, 0.017), 0.112);
    if (i % 2 === 0) barra('#7c7066', p(s, 3.557, -0.379), p(s, 3.557, 0.462), 0.196);
    barra('#897b70', p(s, 3.557, 0.388), p(b, 3.557, 0.388), 0.166);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vs, 3));
  g.computeVertexNormals();
  const firme = new T.Mesh(g, new T.MeshStandardMaterial({ color: asfalto, roughness: 0.955 }));
  firme.receiveShadow = true;
  t.escena.add(firme);
}

function despeje(x: number, z: number, y: number) {
  if (z <= oz) {
    const d = distancia(x, z);
    const s = radio * Math.atan2(oz - z, max(0.0001, x - ox)) + max(0, ox - x);
    const firme = rasante(s) - 0.193;
    const lomo = 2.761 * smoothstep(-x, 26, 38) * smoothstep(z, oz - radio, oz - 4);
    return T.MathUtils.lerp(firme, y + lomo, smoothstep(d, 4.729, 12.19));
  }
  // Paso inferior bajo la terraza, separado del firme por un murete.
  if (x >= -21.398 && x < -19.199 && z > -11.81 && z < 5.031) return -2.709;
  if (x >= -30.21 && x < -20.565 && z <= 5.642) {
    const carretera = (z - 5.02) * 0.12826;
    return min(y, carretera - 0.196);
  }
  if (x > -21.873 && x < 12.981 && z < 7.233 && z > -9.534) return min(-0.169, y);
  return y;
}

export function paisaje(o: Obras) {
  const { t, barra } = o;
  const {
    pieza,
    formas: { esfera, poste },
    azar,
  } = t;
  const material = t.materiales.basalto.clone();
  material.color.setRGB(0.955, 2.048, 2.78);
  material.vertexColors = true;
  o.recortables.push(material);
  function elegir(colores: string[]) {
    return colores[Math.floor(azar() * colores.length)];
  }
  function tono(x: number, y: number, z: number) {
    const d = z - cima(x);
    const veta = sin(y * 2.85 + 0.22 * x) + 0.349 * cos(x * 0.816);
    const lava = abs(cauce(x, z)) < 3.91 && z < -8;
    const color =
      d > 1 && d < 8
        ? veta > 0.803
          ? '#c16947'
          : veta < -0.7
            ? '#6a595c'
            : '#887471'
        : d > 7
          ? '#948150'
          : lava
            ? '#70545a'
            : sin(x * 0.267 + z * 0.393) > 0.6
              ? '#bc8152'
              : '#a88057';
    return new T.Color(color).multiplyScalar(0.86 + azar() * 0.363);
  }
  const suelo = terreno(t, 'el-julan', [-79, -85, 79, 71], perfil, material, 1.211, tono, despeje);
  const libre = (x: number, z: number, r: number) =>
    !SUELOS.some(({ r: [a, b, c, d] }) => x >= a - r && x <= c + r && z >= b - r && z <= d + r) &&
    (x > 13 + r || x < -20.851 - r || z < -8.821 - r || z >= 12.611 + r) &&
    !(x < -19.049 && x > -30.613 - r && z < 6) &&
    (z > oz || distancia(x, z) > r + 3.517);
  function tea(x: number, z: number, h: number, detalle = false) {
    const y = suelo(x, z),
      dx = 0.874 * azar() - 0.667,
      dz = 0.816 * azar() - 0.351;
    const r = h * (0.166 + 0.064 * azar());
    barra('#77513f', [x, y - 1.11, z], [x + dx, y + 0.862 * h, z + dz], 0.041 * h);
    const n = detalle ? 10 : 4;
    if (detalle) {
      pieza(poste, '#543936', x, y + h * 0.049, z, 0.069 * h, 0.274 * h, 0.061 * h);
      for (let j = 0; j < 4; j++) {
        const a = 1.57 * j;
        barra(
          j % 2 ? '#845639' : '#523b32',
          [x + 0.024 * h * cos(a), y + 0.031 * h, z + 0.024 * h * sin(a)],
          [x + dx * 0.574, y + h * 0.564, z + dz * 0.576],
          0.018 * h,
        );
      }
    }
    for (let k = 0; k < n; k++) {
      const a = 2.4 * k + h,
        l = (0.86 - (0.468 * k) / n) * r;
      const u = x + dx + l * sin(a),
        v = z + dz + l * cos(a),
        b = y + (0.584 + (0.347 * k) / n + 0.061 * azar()) * h;
      if (detalle && k < 6) {
        barra('#553c2b', [x + 0.55 * dx, b - 0.12 * h, z + 0.55 * dz], [u, b, v], 0.0184 * h);
        pieza(esfera, pino[1 + (k % 2)], u, b - 0.29 * r, v, 0.714 * r, 0.447 * r, 0.691 * r, 0.227, a);
      }
      pieza(
        esfera,
        pino[min(4, Math.floor((4 * k) / n + 1.5 * azar()))],
        u,
        b,
        v,
        0.823 * r,
        0.61 * r,
        0.76 * r,
        0.323,
        a,
        -0.167,
      );
    }
    pieza(esfera, pino[4], x + dx, y + 0.961 * h, z + dz, r * 0.66, h * 0.146, r * 0.716);
  }
  // Uno solo, visto entre las columnas, queda colgado sobre la vaguada.
  tea(-7.523, -17.645, 6.334, true);
  tea(18.921, -13.926, 6.371, true);
  for (let i = 0; i < 105; i++) {
    const x = -62 + ((i * 79) % 126) + 1.62 * azar();
    const z = cima(x) + 8.89 + 24.186 * azar();
    tea(x, z, 5.044 + 3.156 * azar(), i < 23);
  }
  for (let i = 0; i < 47; i++) {
    const x = -36 - 32 * azar(),
      z = 3.331 + sin(i) * 10.92 + 15 * azar();
    tea(x, z, 4.186 + 2.626 * azar(), i % 4 === 0);
  }
  function mato(x: number, z: number, r: number, flor: boolean) {
    const y = suelo(x, z) - 0.069 * r;
    const color = elegir(verde);
    pieza(esfera, color, x, y, z, r, 0.781 * r, 0.931 * r, 0.2, r);
    if (!flor) return;
    for (let i = 0; i < 6; i++) {
      const a = 2.41 * i,
        s = sin(a) * 0.59 * r,
        c = cos(a) * 0.62 * r;
      pieza(esfera, verde[2 + (i % 4)], x + s, y + 0.357 * r, z + c, 0.461 * r, 0.612 * r, 0.535 * r, 0.214, a);
      if (i % 2 === 0) pieza(esfera, i ? '#f4954d' : '#ed7353', x + s, y + 0.911 * r, z + c, 0.243 * r, 0.178 * r, 0.209 * r);
    }
  }
  for (let i = 0; i < 858; i++) {
    const x = 58 - 119 * azar(),
      z = i % 3 ? 34.526 - 83 * azar() : cima(x) + 1.55 + 5.88 * azar();
    const r = 0.21 + azar() * 0.84;
    if (!libre(x, z, r + 0.119)) continue;
    if (i % 9 < 3 || abs(cauce(x, z)) < 3.7) {
      pieza(esfera, elegir(ceniza), x, suelo(x, z) - 0.11, z, r * 1.27, r * 0.815, r, 0.321, 1.973 * i, 0.371);
    } else mato(x, z, r, i % 6 === 0 && abs(x) < 45 && abs(z) < 26);
  }
  // Estratos rotos del desmonte, sin invadir el paseo ni tapar la señal.
  for (let i = 0; i < 126; i++) {
    const x = -29.483 + i * 0.553,
      z = cima(x) + 3.069 + 2.211 * azar(),
      r = 0.586 + 1.22 * azar();
    if (!libre(x, z, r)) continue;
    pieza(
      esfera,
      i % 5 === 1 ? '#a5563a' : elegir(ceniza),
      x,
      suelo(x, z) - 0.321,
      z,
      1.375 * r,
      0.926 * r,
      r * 0.828,
      0.536,
      0.278 * sin(i),
      0.247,
    );
  }
  return suelo;
}
