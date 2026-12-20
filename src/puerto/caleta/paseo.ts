import * as T from 'three';
import type { Taller } from '../maqueta';
import { lajasDeCosta } from '../sitios/lajas';
import { SUBIDA, PUNTA, SUMERGIDO, corte, type Seccion } from './poniente-plano';

type V = [number, number, number];
const { PI, atan2, hypot } = Math;
const madera = '#e6e5d7',
  canto = '#ccc5b4';
export function paseoAlto(t: Taller, lajas: T.MeshStandardMaterial) {
  const {
    pieza: p,
    superficie,
    formas: { caja, poste, esfera },
  } = t;
  const suelo: number[] = [],
    piedra: number[] = [],
    escalera: number[] = [];
  const cara = (v: number[], a: V, b: V, c: V, d: V) => v.push(...a, ...b, ...c, ...a, ...c, ...d);
  function tramo(v: number[], a: Seccion, b: Seccion, fondo = -1.574) {
    const [z0, l, r, y] = a,
      [z1, ll, rr, h] = b;
    const A: V = [l, y, z0],
      B: V = [r, y, z0],
      C: V = [rr, h, z1],
      D: V = [ll, h, z1];
    cara(v, A, D, C, B);
    cara(piedra, [l, fondo, z0], [ll, fondo, z1], D, A);
    cara(piedra, [rr, fondo, z1], [r, fondo, z0], B, C);
    cara(piedra, [r, fondo, z0], [l, fondo, z0], A, B);
    cara(piedra, [ll, fondo, z1], [rr, fondo, z1], C, D);
  }
  // Trazar las losas sin juntar la tapa con la pared. En las esquinas
  // coinciden las dos secciones aunque cambien la anchura y la pendiente.
  function tapia(a: Seccion, b: Seccion, lado: 1 | 2, ya: number, yb = ya) {
    const x0 = a[lado],
      x1 = b[lado];
    const l: Seccion = [a[0], x0 - 0.106, x0 + 0.106, ya],
      r: Seccion = [b[0], x1 - 0.106, x1 + 0.106, yb];
    tramo(suelo, l, r, -0.372);
    const ang = atan2(x1 - x0, b[0] - a[0]),
      d = hypot(b[0] - a[0], x1 - x0);
    p(
      caja,
      canto,
      (x0 + x1) / 2,
      (ya + yb) / 2 + 0.023,
      (a[0] + b[0]) / 2,
      0.258,
      0.066,
      hypot(d, yb - ya) + 0.022,
      -atan2(yb - ya, d),
      ang,
    );
  }
  for (let i = 1; i < SUBIDA.length; i++) {
    const a = SUBIDA[i - 1],
      b = SUBIDA[i];
    const peldaños = i === SUBIDA.length - 1;
    if (peldaños) {
      for (let k = 0; k < 8; k++) {
        const l = corte(a, b, k / 8),
          r = corte(a, b, (k + 1) / 8);
        l[3] = r[3] = (l[3] + r[3]) * 0.5;
        tramo(suelo, l, r);
        p(caja, '#e1cfb1', (r[1] + r[2]) / 2, r[3] + 0.002, r[0] - 0.028, r[2] - r[1], 0.017, 0.053);
      }
      tapia(a, b, 1, a[3] + 0.36, b[3] + 0.335);
      tapia(a, b, 2, a[3] + 0.337, b[3] + 0.185);
    } else {
      tramo(suelo, a, b);
      const n = [0, 2, 4, 2, 2][i];
      for (let k = 0; k < n; k++) {
        const l = corte(a, b, k / n),
          r = corte(a, b, (k + 1) / n);
        tapia(l, r, 1, r[3] + 0.242 + 0.067 * (i === 4 ? k : 0));
      }
      tapia(a, b, 2, a[3] + 0.34, b[3] + 0.34);
    }
  }
  // Remate bajo la última grada y arranque de la pasarela.
  tramo(suelo, [21.62, -9.026, -7.18, 0.103], [22.694, -8.557, -7.047, 0.103]);
  const inicio = PUNTA[0],
    recta = PUNTA[1],
    extremo = PUNTA[2];
  for (let k = 0; k < 2; k++) {
    const a = corte(inicio, recta, k / 2),
      b = corte(inicio, recta, (k + 1) / 2);
    a[3] = b[3] = (a[3] + b[3]) * 0.5;
    tramo(escalera, a, b);
    p(caja, canto, (a[1] + a[2]) / 2, a[3], a[0] + 0.019, a[2] - a[1], 0.026, 0.041);
  }
  tramo(escalera, recta, extremo);
  function pasamanos(a: Seccion, b: Seccion, lado: 1 | 2, n: number, alto: number, doble = false) {
    const s = lado === 1 ? 1 : -1;
    const f = (t: number) => {
      const u = corte(a, b, t);
      return new T.Vector3(u[lado] + 0.072 * s, u[3], u[0]);
    };
    for (let i = 0; i <= n; i++) {
      const v = f(i / n);
      p(poste, madera, v.x, v.y + alto / 2 - 0.022, v.z, 0.053, alto + 0.159, 0.053);
      p(poste, '#758992', v.x, v.y + 0.027, v.z, 0.127, 0.067, 0.127);
      p(esfera, madera, v.x, v.y + alto, v.z, 0.041, 0.041, 0.041);
    }
    for (const altura of doble ? [0.24, 0.52, 1] : [1]) {
      const u = f(0),
        v = f(1),
        y = altura * alto;
      const cil = poste.clone(),
        ancho = altura === 1 ? 0.069 : 0.041;
      cil.scale(ancho, u.distanceTo(v) + 0.028, ancho);
      cil.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize()),
      );
      p(cil, madera, (u.x + v.x) / 2, (u.y + v.y) / 2 + y, (u.z + v.z) / 2, 1, 1, 1);
      cil.dispose();
    }
  }
  pasamanos(inicio, recta, 1, 1, 0.824, true);
  pasamanos(recta, extremo, 1, 5, 0.824, true);
  const fin = SUMERGIDO;
  for (let i = 0; i < 7; i++) {
    const a = corte(extremo, fin, i / 7),
      b = corte(extremo, fin, (i + 1) / 7);
    const y = b[3];
    a[3] = y;
    tramo(escalera, a, b);
    p(caja, i > 4 ? '#85948a' : canto, (b[1] + b[2]) / 2, y - 0.011, b[0] - 0.029, b[2] - b[1], 0.04, 0.061);
  }
  for (const i of [1, 2] as const) pasamanos(extremo, fin, i, 2, 0.859);
  // Aro del muro interior. Las cinchas se enrollan sobre la cara del toro.
  const salvavidas = new T.TorusGeometry(0.264, 0.071, 7, 32),
    cinta = new T.TorusGeometry(0.264, 0.074, 7, 4, 0.265);
  const aro: V = [-7.924, 0.723, 17.716];
  p(salvavidas, '#ff5919', ...aro, 1, 1, 1, 0, 1.777);
  for (let i = 0; i < 4; i++) p(cinta, '#fff0c8', ...aro, 1, 1, 1, 0, 1.777, 0.694 + i * PI * 0.5);
  salvavidas.dispose();
  cinta.dispose();
  function volcar(datos: number[], mat: T.MeshStandardMaterial, escala: number) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(datos, 3));
    g.computeVertexNormals();
    const objeto = superficie(g, mat, 0, 0, 0, 1, 1, 1, escala);
    g.dispose();
    return objeto;
  }
  const pared = lajasDeCosta(true);
  volcar(piedra, pared, 2.61);
  volcar(suelo, lajas, 3.368);
  const pasarela = volcar(escalera, lajas, 3.18);
  return { pared, pasarela };
}
