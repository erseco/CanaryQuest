import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BANCO, COTA_PLAYA, orilla } from '../sitios/estaca-plano';
import { ESTACA as t, PASEO_ESTACA as s } from '../../data/dialogos';
import { cinta, barraMetal, farola } from './muelles';
import { NIVEL_MAR } from '../oleaje';
import { aparcar } from '../sitios/coches';

const { PI, cos, sin, atan2 } = Math;
const fresno = '#ad6736',
  hierro = '#354654',
  crema = '#efe5cf';

function paseo(o: Obras) {
  const {
    t: {
      pieza,
      azar,
      formas: { esfera },
    },
    bloque,
  } = o;
  function franja(a: number, b: number, x: number, u: number, y: number, d: number, h: number, color: string) {
    const g = new T.BoxGeometry(d, h, b - a);
    const v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const f = v.getZ(i) / (b - a) + 0.5;
      v.setX(i, v.getX(i) + x + (u - x) * f);
    }
    o.anadir(g.translate(0, y - h * 0.5, (a + b) * 0.5), color);
  }
  const dir = [-15, -9, -3, 3, 6, 7.5, 9, 10.5, 12, 17, 22, 27, 34, 41];
  for (let i = 1; i < dir.length; i++) {
    const a = dir[i - 1],
      b = dir[i],
      x = orilla(a),
      u = orilla(b);
    franja(a, b, x, u, -0.031, 3.271, 1.976, '#b4a994');
    franja(a, b, x - 3.31, u - 3.31, -0.069, 3.552, 1.712, '#555665');
    franja(a, b, x - 5.342, u - 5.342, 0.244, 0.627, 1.695, '#504744');
    for (const e of [-1, 1]) {
      cinta(o, '#fbedd1', x - 3.27 + e * 1.396, a, u - 3.27 + e * 1.396, b, -0.058, 0.064, 0.013);
      cinta(o, '#d7c7a6', x + e * 1.529, a, u + e * 1.529, b, -0.024, 0.174, 0.046);
    }
    for (let k = a; k < b; k += 1.2) {
      const l = Math.min(b, k + 0.651);
      cinta(o, crema, orilla(k) - 3.292, k, orilla(l) - 3.292, l, -0.058, 0.059, 0.011);
      cinta(o, '#81796f', orilla(k) - 1.427, k, orilla(k) + 1.426, k, -0.022, 0.03, 0.015);
    }
  }
  // Borde del paseo, con la única salida al agua frente a la pequeña plataforma.
  for (const [a, b] of [
    [6.833, 8.603],
    [8.603, 10.397],
    [10.397, 12],
    [12, 14.618],
    [17.083, 33],
  ])
    barraMetal(o, orilla(a) + 1.531, a, orilla(b) + 1.531, b);
  for (let i = 0; i < 6; i++) {
    const z = 8.09 + i * 4.482;
    const x = orilla(z) - 1.659;
    farola(o, x, z, 3.666, -1);
    const v = orilla(z + 1.763) - 1.866;
    bloque('#eadcb8', v, -0.036, z + 1.763, 0.475, 0.149, 2.573);
    bloque('#73513a', v, 0.043, z + 1.763, 0.415, 0.053, 2.366);
    for (let k = 0; k < 8; k++) {
      pieza(
        esfera,
        i % 3 === 0 ? '#ab4550' : '#62823c',
        v,
        0.197 + azar() * 0.057,
        z + 0.787 + k * 0.274,
        0.209,
        0.242 + azar() * 0.188,
        0.273,
        0,
        i + k * 2.39,
      );
    }
    if (i % 2 === 0) {
      bloque('#704020', v, 0.478, z + 1.92, 0.1, 1.014, 0.1);
      pieza(esfera, '#8ba43a', v - 0.052, 1.22, z + 1.92, 0.346, 0.485, 0.56, 0.452);
      pieza(esfera, '#628742', v - 0.042, 1.055, z + 2.165, 0.318, 0.418, 0.379, 0.014);
    }
  }
  for (const z of [-8.219, -2.116, 5.746, 34.298]) {
    const x = orilla(z) - 1.797;
    farola(o, x, z, 3.83, -1);
  }
  aparcar(o.t, '#328292', orilla(-2.187) - 4.116, -0.053, -2.187, -0.615);
  aparcar(o.t, '#efe5d3', orilla(19.75) - 4.084, -0.053, 19.75, PI, true);
  for (const z of [11.662, 19.342, BANCO.z, 29.418]) {
    const x = BANCO.x;
    for (let j = 0; j < 4; j++) bloque(fresno, x - 0.188 + 0.124 * j, 0.483, z, 0.112, 0.087, 1.91);
    for (const d of [-1, 1]) {
      bloque(hierro, x, 0.219, z + 0.744 * d, 0.31, 0.448, 0.081);
      bloque(hierro, x - 0.236, 0.656, z + 0.744 * d, 0.073, 0.639, 0.081);
    }
    for (const y of [0.743, 0.912]) {
      if (z === BANCO.z) o.tocar(t.balsas.nombre, fresno, x - 0.262, y, z, 0.049, 0.142, 1.936);
      else bloque(fresno, x - 0.262, y, z, 0.05, 0.142, 1.936);
    }
  }
}
function playa(o: Obras) {
  const {
    bloque,
    t: {
      pieza,
      formas: { esfera, caja },
      azar,
    },
  } = o;
  for (let z = 6.38; z <= 43; z += 0.551) {
    const x = orilla(z) + 1.574;
    const w = 4.021 + cos(z * 0.51) * 0.531 + 0.311 * sin(1.38 * z);
    pieza(caja, '#4e4b54', x + w * 0.48, -0.77, z, w + 0.927, 0.522, 0.953, 0, 0, -0.196);
    for (let i = 0; i < 13; i++) {
      const u = azar(),
        v = x + w * u,
        r = 0.109 + azar() * 0.251;
      if (z > 14.144 && z < 17.509 && v < -17.044) continue;
      pieza(
        esfera,
        ['#3d3f48', '#585157', '#726966', '#9b8b7b', '#575661', '#71615a'][i % 6],
        v,
        -0.144 - w * u * 0.181,
        z + 0.54 * azar(),
        r * 1.416,
        r * (1.008 - u * 0.46),
        r * 1.262,
        0.136,
        i,
        0.061,
      );
    }
  }
  // Callaos más pequeños, la banda húmeda llega hasta los últimos
  // peldaños. La base está hundida para dejar ver los cantos.
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 20; j++) {
        const u = (j + azar()) / 20,
          x = -22.276 + 5.262 * u;
        const z = 15.872 + lado * (1.349 + 0.169 * i + 0.169 * azar());
        const mojado = u > 0.639;
        const r = 0.079 + 0.097 * azar();
        const c = mojado ? ['#34404a', '#494756', '#4f5963'] : ['#686771', '#8f7a6e', '#524f5a'];
        pieza(esfera, c[(i + j) % 3], x, -0.173 - 0.551 * u, z, r * 1.351, r * 0.744, r, 0, i + j, azar() * 0.383);
      }
  }
  // Bajada sobre la grava. Las ranuras conservan la pendiente continua.
  const a = atan2(COTA_PLAYA, 2.809);
  pieza(caja, '#d8c6a9', -20.333, COTA_PLAYA / 2 - 0.229, 15.872, 2.937, 0.469, 2.239, 0, 0, a);
  for (let i = 0; i < 9; i++) {
    const f = i / 9;
    pieza(caja, '#b6a387', -21.682 + 2.809 * f, COTA_PLAYA * f + 0.004, 15.872, 0.037, 0.018, 2.219, 0, 0, a);
    bloque(
      i % 2 ? '#c1ab96' : '#cbb49f',
      -21.682 + 2.809 * (f + 1 / 18),
      COTA_PLAYA * f - 0.011,
      15.872,
      0.311,
      0.09,
      2.218,
    );
  }
  bloque('#d6bea0', -22.137, -0.793, 15.872, 1.363, 1.585, 2.238);
  o.tocar(t.varadero.nombre, '#b79e82', -18.024, COTA_PLAYA - 0.347, 15.872, 1.731, 0.691, 2.669);
  for (const z of [14.769, 16.991]) {
    for (const x of [-22.331, -21.682, -18.874, -17.251])
      bloque('#a4babc', x, x < -20 ? 0.353 : COTA_PLAYA + 0.354, z, 0.081, 0.732, 0.081);
    o.barra('#c8dedb', [-22.331, 0.716, z], [-21.682, 0.716, z], 0.085);
    o.barra('#c8dedb', [-21.682, 0.716, z], [-18.873, COTA_PLAYA + 0.716, z], 0.085);
    o.barra('#c8dedb', [-18.873, COTA_PLAYA + 0.716, z], [-17.237, COTA_PLAYA + 0.716, z], 0.085);
  }
  bloque(hierro, -22.432, 0.823, 14.257, 0.091, 1.686, 0.08);
  o.rotulo(t.varadero.nombre, s.balsa, -22.493, 1.642, 14.257, 1.678, 0.438, '#efffd5', '#136886', -PI / 2);
}

const BALSAS = [
  [-13.65, 13.07],
  [-13.28, 23.726],
  [-15.46, 30.28],
];
function balizar(o: Obras) {
  const n = 47;
  const boyas = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ roughness: 0.543 }),
    n,
  );
  const piezas = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ roughness: 0.713 }),
    BALSAS.length * 18,
  );
  const p = new T.Object3D(),
    q = new T.Object3D(),
    mat = new T.Matrix4(),
    tono = new T.Color();
  for (const objeto of [boyas, piezas]) {
    objeto.frustumCulled = false;
    objeto.instanceMatrix.setUsage(T.DynamicDrawUsage);
    o.t.escena.add(objeto);
  }
  o.marcar(t.balsas.nombre, piezas);
  for (let i = 0; i < n; i++) boyas.setColorAt(i, tono.set(i % 6 === 0 ? '#ffbf2c' : '#f4f3d9'));
  let nueva = true;
  return (t: number, reducir: boolean) => {
    let cuenta = 0;
    const onda = (z: number) =>
      reducir ? 0 : 0.044 * sin(1.953 * t - 0.827 * z) + 0.039 * sin(1.387 * t - 0.388 * z);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        z = 7.691 + 28.6 * u;
      const x = -10.64 - 5.917 * (2 * u - 1) ** 6 + 0.125 * sin(5.3 * z);
      p.position.set(x, NIVEL_MAR + 0.058 + onda(z), z);
      p.scale.setScalar(i % 6 === 0 ? 0.332 : 0.092);
      p.updateMatrix();
      boyas.setMatrixAt(i, p.matrix);
    }
    function caja(color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
      q.position.set(x, y, z);
      q.scale.set(w, h, d);
      q.updateMatrix();
      mat.multiplyMatrices(p.matrix, q.matrix);
      piezas.setMatrixAt(cuenta, mat);
      if (nueva) piezas.setColorAt(cuenta, tono.set(color));
      cuenta++;
    }
    for (const [x, z] of BALSAS) {
      p.position.set(x, NIVEL_MAR + 0.059 + onda(z), z);
      p.scale.setScalar(1);
      p.rotation.set(onda(z + 1.231) * 0.94, 0.127 + 0.61 * onda(z - 0.89), onda(z + 0.371) * 0.527);
      p.updateMatrix();
      caja('#285eae', 0, -0.077, 0, 2.067, 0.384, 2.826);
      caja('#fffcdf', 0, 0.139, 0, 2.122, 0.141, 2.857);
      for (let j = 0; j < 7; j++) caja('#b3d4d1', 0, 0.211, j * 0.359 - 1.08, 2.051, 0.016, 0.018);
      for (const lado of [-1, 1]) {
        caja('#c1dcdf', -0.709, 0.461, lado * 0.36, 0.058, 0.484, 0.063);
        caja('#e7ecd9', -1.043, 0.713, lado * 0.36, 0.724, 0.07, 0.07);
        caja('#d9e7dc', -1.39, 0.277, lado * 0.36, 0.067, 0.916, 0.068);
      }
      for (let j = 0; j < 3; j++) caja('#62a5c2', -1.401, 0.048 + j * 0.183, 0, 0.079, 0.047, 0.73);
    }
    nueva = false;
    boyas.instanceMatrix.needsUpdate = piezas.instanceMatrix.needsUpdate = true;
  };
}
export function varadero(o: Obras) {
  paseo(o);
  playa(o);
  return balizar(o);
}
