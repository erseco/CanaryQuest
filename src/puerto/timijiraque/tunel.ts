import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { cantera, type Cantera, type Punto } from './cantera';
import { CALLE, ESTATUA } from '../sitios/timijiraque-plano';
import { TIMIJIRAQUE as t, PASEO_TIMIJIRAQUE as s } from '../../data/dialogos';
const { sin, cos, PI } = Math;
export const ANGULO = 0.559;
const a = cos(ANGULO),
  b = sin(ANGULO);
export const boca = (x: number, y: number, z: number): Punto => [
  -4.083 + x * a - z * b,
  CALLE + y,
  -19.871 + x * b + z * a,
];
export function tunel(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { poste, caja, esfera },
  } = o.t;
  const nombre = t.tunel.nombre;
  const arco = (u: number, z: number, r = 0) =>
    boca(0.34 - (4.618 + r) * cos(u) + 0.211 * sin(2 * u), -0.106 + (6.153 + r) * sin(u), z - 0.522 * cos(u));
  const frente: number[] = [];
  // La galería descansa en una plataforma, también bajo los arcos.
  c.tramo(-3.61, -15.52, 10.736, -39.08, CALLE - 0.12, CALLE - 0.12, 15.175, '#a18772', 5.51);
  c.tramo(-4.312, -20.581, 8.272, -23.842, CALLE - 0.094, CALLE - 0.094, 8.515, '#aa8c73', 4.395);
  o.bloque('#a58a72', 0.232, CALLE - 2.316, -16.284, 10.637, 4.426, 5.038);
  for (let i = 0; i < 31; i++) {
    const z = -3.27 - i * 0.847;
    c.roca(...boca(-6.181, 2.139, z), 1.324, 3.535, 1.71, ['#5a443e', '#865740', '#876756'], 0.32);
    if (i > 4) c.roca(...boca(6.981, 1.569, z), 1.445, 3.097, 1.573, ['#54433b', '#765344', '#6e5346'], 0.49);
  }
  const boveda = cantera(o);
  const lados = [0.06, -2.681, -5.425, -8.163];
  // Tres vanos laterales, la pared de monte y la zona en sombra de la bóveda.
  for (let i = 0; i < 32; i++) {
    const u = (PI * i) / 32,
      v = (PI * (i + 1)) / 32;
    for (const [j, z] of lados.entries()) {
      const A = arco(u, z),
        B = arco(v, z),
        C = arco(v, z, 0.549),
        D = arco(u, z, 0.549);
      if (!j) frente.push(...A, ...D, ...C, ...C, ...B, ...A);
      else boveda.cara('#e9d4b8', A, B, C, D);
      boveda.cara('#b49f87', D, C, arco(v, z - 0.421, 0.549), arco(u, z - 0.421, 0.549));
      boveda.cara('#ad9b88', A, B, arco(v, z - 0.422), arco(u, z - 0.422));
      boveda.cara(
        '#ab937e',
        arco(u, z - 0.421),
        arco(u, z - 0.421, 0.549),
        arco(v, z - 0.421, 0.549),
        arco(v, z - 0.421),
      );
    }
    if (i < 25) {
      boveda.cara(
        i % 4 === 0 ? '#726359' : '#6d605b',
        arco(u, -0.237, 0.153),
        arco(v, -0.237, 0.153),
        arco(v, -8.473, 0.153),
        arco(u, -8.473, 0.153),
      );
      boveda.cara(
        '#bbaa92',
        arco(u, -0.257, 0.427),
        arco(v, -0.257, 0.427),
        arco(v, -8.626, 0.427),
        arco(u, -8.626, 0.427),
      );
    }
    if (i === 25)
      boveda.cara(
        '#dac4a5',
        arco(u, -0.26, 0.153),
        arco(u, -0.26, 0.432),
        arco(u, -8.473, 0.432),
        arco(u, -8.473, 0.153),
      );
    for (let j = 0; j < 7; j++) {
      const z = -8.31 - j * 3.165;
      boveda.cara(
        '#453c3c',
        arco(u, z, 0.079),
        arco(v, z, 0.079),
        arco(v, z - 3.17, 0.079),
        arco(u, z - 3.17, 0.079),
        1 - j * 0.149,
      );
    }
    boveda.cara('#161522', arco(u, -30.173, 0.14), arco(v, -30.173, 0.14), boca(0, -0.214, -30.173));
  }
  boveda.cerrar(nombre);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(frente, 3));
  g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ color: '#fff1d2', side: T.DoubleSide });
  const cara = o.marcar(nombre, new T.Mesh(g, m));
  cara.castShadow = cara.receiveShadow = true;
  o.t.escena.add(cara);
  const hueco = (x: number, y: number, z: number, w: number, h: number, l: number, color: string) =>
    pieza(caja, color, ...boca(x, y, z), w, h, l, 0, -ANGULO);
  hueco(0, -0.197, -14.389, 9.963, 0.317, 31.42, '#37323a');
  for (let i = 0; i < 11; i++) {
    const z = -1.38 - i * 2.675;
    hueco(0, -0.04, z, 9.459, 0.081, 2.677, i < 3 ? '#61585c' : i < 5 ? '#4c454c' : '#2d2731');
  }
  for (const x of [-3.212, -0.117, 0.117, 3.212]) hueco(x, 0.009, -14.29, 0.109, 0.012, 31.029, '#dbd2b4');
  const techo = new T.MeshStandardMaterial({ color: '#ffd28b', emissive: '#ffbc43', emissiveIntensity: 2 });
  const luces = new T.InstancedMesh(new T.BoxGeometry(0.324, 0.132, 0.791), techo, 13);
  for (let i = 0; i < 13; i++) {
    const z = -0.813 - i * 2.438;
    hueco(0.232, 5.932, z, 0.627, 0.187, 0.957, '#3f3839');
    luces.setMatrixAt(i, new T.Matrix4().makeRotationY(-ANGULO).setPosition(...boca(0.232, 5.802, z)));
  }
  o.t.escena.add(luces);
  hueco(4.052, 0.049, -14.392, 1.329, 0.161, 30.571, '#a29789');
  hueco(-3.937, 0.048, -14.654, 0.863, 0.17, 30.371, '#9b8b7b');
  for (let j = 0; j < 4; j++) {
    const z = -0.359 - j * 2.679;
    for (const x of [3.601, 4.369]) {
      for (let k = 0; k < 4; k++)
        pieza(poste, k % 2 ? '#e46550' : '#fff3ce', ...boca(x, 0.246 + k * 0.217, z), 0.086, 0.222, 0.086);
    }
    o.barra('#fef1d4', boca(3.606, 1.017, z), boca(4.364, 1.017, z), 0.092);
    o.barra('#d14639', boca(3.81, 1.017, z), boca(4.157, 1.017, z), 0.096);
  }
  o.rotulo(nombre, s.sos, ...boca(-4.178, 1.872, -0.199), 0.611, 0.473, '#fff6d2', '#cc532f', -ANGULO + 0.369);
  for (let i = 0; i < 6; i++) pieza(esfera, '#8a806d', ...boca(-4.573, 0.098, -i * 0.896), 0.395, 0.359, 0.51);
}

// Pequeño símbolo de la espera hecho de aros, sobre el extremo del pretil.
export function figura(o: Obras) {
  const { x, z } = ESTATUA;
  const y = CALLE + 0.753;
  const {
    pieza,
    formas: { esfera },
  } = o.t;
  const bronce = '#27625c',
    patina = '#62af99',
    sombra = '#25494d';
  const { nombre } = t.figura;
  const p = (u: number, h: number, v: number): Punto => [x + u, y + h, z + v];
  const base = o.tocar(nombre, '#746766', x, y - 0.414, z, 0.837, 0.824, 0.909);
  base.rotation.y = 0.237;
  o.tocar(nombre, '#dbc69e', x, y - 0.062, z, 0.901, 0.135, 0.976).rotation.y = 0.237;
  const barra = (a: Punto, b: Punto, w: number, t = bronce) => o.barra(t, a, b, w);
  function bola(u: number, h: number, v: number, w: number, r: number, d: number, tinte = patina) {
    pieza(esfera, tinte, ...p(u, h, v), w, r, d);
  }
  for (const i of [-1, 1]) {
    barra(p(-0.05, 0.679, 0.094 * i), p(0.03 + i * 0.105, 0.334, 0.112 * i), 0.125);
    barra(p(0.03 + i * 0.105, 0.334, 0.112 * i), p(0.049 + i * 0.14, 0.072, 0.118 * i), 0.093, patina);
    bola(0.094 + i * 0.134, 0.034, 0.121 * i, 0.126, 0.05, 0.071, bronce);
  }
  o.tocar(nombre, bronce, x, y + 0.818, z, 0.198, 0.348, 0.245, esfera);
  for (let i = 0; i < 5; i++) {
    const u = i * 0.067;
    const aro = new T.TorusGeometry(0.144 + 0.012 * i, 0.023, 4, 11);
    pieza(aro, i % 2 ? patina : bronce, ...p(0.023 - u * 0.166, 0.793 + u, 0), 0.724, 1, 1, PI / 2, -0.12);
    aro.dispose();
  }
  barra(p(0.014, 1.05, -0.187), p(-0.006, 1.012, 0.194), 0.105);
  barra(p(0.022, 1.028, 0), p(0.107, 1.26, 0), 0.103);
  o.tocar(nombre, patina, x + 0.093, y + 1.285, z, 0.141, 0.174, 0.124, esfera);
  bola(0.043, 1.392, -0.016, 0.134, 0.097, 0.129, sombra);
  bola(0.214, 1.254, 0.01, 0.054, 0.047, 0.034, bronce);
  barra(p(-0.007, 1.04, 0.164), p(0.277, 1.116, 0.229), 0.076, patina);
  barra(p(0.277, 1.116, 0.229), p(0.225, 1.36, 0.097), 0.064);
  bola(0.226, 1.364, 0.051, 0.081, 0.033, 0.091, patina);
  barra(p(0.013, 1.036, -0.176), p(-0.141, 0.791, -0.182), 0.076, patina);
  barra(p(-0.141, 0.791, -0.182), p(-0.012, 0.597, -0.153), 0.064);
  bola(-0.013, 0.598, -0.161, 0.043, 0.071, 0.061, patina);
}
