import * as T from 'three';
import type { Taller } from '../maqueta';
import { GOLFO } from '../../data/dialogos';
import { posteSendero } from './puntagrande';
import { CALLE, GRAVA, GIRO, MIRA, PUNTA } from './salmor-plano';
import { roques } from './roques';
import { losa } from './terreno';

type Piedra = T.MeshStandardMaterial;
const blanco = '#ece3d1',
  oxido = '#974633';
const nivel = (x: number) => 0.4 + (MIRA - 0.4) * T.MathUtils.clamp((x - 88.4) / 7, 0, 1);

/** La marquesina se reconoce por el cajón de acero que se pliega sobre
 * el banco. Al otro lado de la entrada de mar asoma el hotel. */
function parada(t: Taller, muro: Piedra) {
  const {
    pieza: p,
    superficie,
    formas: { caja: box },
  } = t;
  const x = 91.52,
    y = nivel(x);
  for (const [k, s] of CALLE.entries()) {
    const [xa, , xb] = s.r;
    const w = xb - xa,
      dy = nivel(xb) - nivel(xa);
    const rz = Math.atan2(dy, w),
      cx = (xa + xb) / 2,
      cy = nivel(cx);
    losa(t, { ...s, r: [k ? xa : 86.431, 17.29, xb, 20.78] }, '#6c6565', 0.065);
    p(box, '#bab0a6', cx, cy - 0.024, 18.002, Math.hypot(w, dy), 0.072, 1.574, 0, 0, rz);
    p(box, blanco, cx, cy + 0.011, 18.74, Math.hypot(w, dy), 0.022, 0.143, 0, 0, rz);
    p(box, '#9b9189', cx, cy + 0.009, 18.025, Math.hypot(w, dy), 0.012, 0.025, 0, 0, rz);
  }
  for (let i = 0; i < 13; i++) {
    const x = 86.846 + 0.672 * i;
    p(box, '#948982', x, nivel(x) + 0.009, 18, 0.024, 0.021, 1.387);
    if (i % 3 === 0) p(box, '#e3cf9f', x, nivel(x) + 0.005, 20.34, 0.972, 0.012, 0.09, 0, 0, x < 88.4 ? 0 : 0.1);
  }
  for (const [a, b] of [
    [86.514, 89.462],
    [93.58, 95.219],
  ]) {
    for (let i = 0; i < 4; i++) {
      const w = (b - a) / 4,
        cx = a + w * (i + 0.5),
        h = nivel(cx) + 0.608;
      superficie(box, muro, cx, h - 0.79, 17.075, w + 0.016, 1.58, 0.365, 2.1);
      p(box, blanco, cx, h + 0.012, 17.075, w + 0.026, 0.106, 0.424);
    }
  }
  const acero = new T.MeshStandardMaterial({ color: oxido, roughness: 0.882 });
  superficie(box, muro, x, y - 0.415, 16.399, 4.163, 0.949, 1.66, 2.62);
  p(box, '#bbb2a1', x, y + 0.081, 16.398, 4.21, 0.097, 1.718);
  const pared = superficie(box, acero, x, y + 1.236, 15.683, 4.056, 2.36, 0.136, 1, -0.104);
  const techo = superficie(box, acero, x, y + 2.372, 16.479, 4.123, 0.091, 1.985, 1, -0.044);
  for (const lado of [-1, 1]) {
    p(box, oxido, x + lado * 1.973, y + 1.224, 16.146, 0.115, 2.315, 1.189, 0.093);
    p(box, '#ba5936', x + lado * 1.978, y + 1.224, 16.733, 0.119, 2.297, 0.043, 0.093);
    p(box, '#6b392f', x + lado * 1.026, y + 0.331, 16.349, 0.105, 0.492, 0.518);
  }
  p(box, '#bc5d3b', x, y + 2.417, 17.46, 4.153, 0.115, 0.08);
  p(box, '#672f24', x, y + 0.584, 16.31, 3.124, 0.142, 0.514);
  p(box, '#df9358', x, y + 0.677, 16.297, 3.155, 0.076, 0.552);
  p(box, '#eed0a6', x - 0.439, y + 1.581, 15.782, 1.122, 1.123, 0.034, -0.104);
  for (let i = 0; i < 6; i++)
    p(
      box,
      i === 0 ? '#266a64' : '#955245',
      x - 0.483,
      y + 1.972 - i * 0.155,
      15.774 + i * 0.016,
      i === 0 ? 0.97 : i % 2 ? 0.581 : 0.734,
      i === 0 ? 0.156 : 0.045,
      0.035,
      -0.104,
    );
  // Poste azul, un disco claro y la silueta frontal de la guagua.
  p(box, '#2d565d', x + 1.617, y + 1.27, 17.014, 0.097, 2.576, 0.104);
  p(box, '#1b7a89', x + 1.617, y + 2.592, 17.014, 0.766, 0.772, 0.103);
  p(box, blanco, x + 1.617, y + 2.592, 17.083, 0.424, 0.452, 0.057);
  p(box, '#1b5053', x + 1.617, y + 2.671, 17.123, 0.327, 0.157, 0.052);
  for (const lado of [-1, 1]) p(box, '#ead27b', x + 1.617 + lado * 0.134, y + 2.355, 17.118, 0.088, 0.087, 0.078);
  return { hito: { nombre: GOLFO.paradaSalmor.nombre, superficies: [pared, techo] }, acero };
}

function explanada(t: Taller) {
  const {
    pieza: p,
    formas: { caja: box, poste },
  } = t;
  for (const [k, s] of GRAVA.entries()) losa(t, { ...s, y: MIRA - 0.004 * k }, '#867b75', 0.236);
  for (const [k, s] of GIRO.entries()) losa(t, { ...s, y: (s.y ?? 0) - k * 0.006 }, '#b6aca1', 0.203);
  // Picón en una única capa de triángulos. Mantener el camino de losas despejado.
  const grano: number[] = [];
  for (let i = 0; i < 864; i++) {
    const x = 95.51 + t.azar() * 11.57,
      z = 9.19 + t.azar() * 11.37;
    if (!GRAVA.some(({ r }) => x > r[0] && x < r[2] && z > r[1] && z < r[3])) continue;
    const r = 0.017 + t.azar() * 0.057;
    grano.push(x - r, 0.003, z + r, x + r, 0.003, z, x, 0.003, z - r);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(grano, 3));
  geo.computeVertexNormals();
  p(geo, '#524951', 0, MIRA, 0, 1, 1, 1);
  geo.dispose();
  // Banda de losas claras siguiendo el cantil.
  p(box, '#b9afa9', 105.885, MIRA - 0.019, 13.967, 2.638, 0.069, 5.25);
  for (let i = 0; i < 8; i++) {
    p(box, '#8e8581', 105.886, MIRA + 0.016, 11.551 + i * 0.673, 2.634, 0.006, 0.023);
    p(box, '#786d66', 112.43, PUNTA + 0.002, 8.802 + i * 0.713, 3.126, 0.007, 0.034);
  }
  const giro = Math.atan2(PUNTA - MIRA, 3.65);
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.52) / 5;
    p(box, '#908679', 107.2 + 3.65 * u, MIRA + (PUNTA - MIRA) * u + 0.003, 12.67, 0.031, 0.009, 2.747, 0, 0, giro);
  }
  // Los senos de la maroma dejan un paso a cada lado.
  const origen = 100.061,
    paso = 1.214;
  for (let i = 0; i < 3; i++) {
    const x = origen + i * paso;
    p(poste, '#75462c', x, MIRA + 0.374, 17.345, 0.154, 0.894, 0.154);
    p(poste, '#c09867', x, MIRA + 0.827, 17.345, 0.167, 0.043, 0.167);
    if (i === 2) break;
    const y = (s: number) => MIRA + 0.675 - 0.732 * s * (1 - s);
    for (let j = 0; j < 6; j++) {
      const a = j / 6,
        b = (j + 1) / 6,
        d = y(b) - y(a);
      p(
        box,
        '#e1ba76',
        x + (paso * (a + b)) / 2,
        (y(a) + y(b)) / 2,
        17.345,
        Math.hypot(paso / 6, d) + 0.019,
        0.051,
        0.056,
        0,
        0,
        Math.atan2(d, paso / 6),
      );
    }
  }
  const cal = new T.MeshStandardMaterial({ color: blanco, roughness: 0.937 });
  const madera = new T.MeshStandardMaterial({ color: '#a86444' });
  function banco(x: number, z: number) {
    for (const lado of [-1, 1]) {
      p(box, blanco, x, MIRA + 0.241, z + lado * 0.815, 0.54, 0.558, 0.174);
      p(box, blanco, x + 0.203, MIRA + 0.712, z + lado * 0.815, 0.159, 0.581, 0.161, 0, 0, -0.116);
    }
    for (let i = 0; i < 4; i++) p(box, i % 2 ? '#864b36' : '#a66a45', x - 0.227 + i * 0.138, MIRA + 0.547, z, 0.127, 0.089, 2.117);
    const tabla = t.superficie(box, cal, x + 0.261, MIRA + 0.934, z, 0.12, 0.324, 2.141, 1);
    p(box, '#bfb0a0', x + 0.258, MIRA + 0.847, z, 0.138, 0.047, 2.145);
    const asiento = t.superficie(box, madera, x - 0.02, MIRA + 0.548, z, 0.558, 0.048, 2.13, 1);
    return [tabla, asiento];
  }
  return { tablas: [...banco(98.01, 12.459), ...banco(103.91, 16.638)], cal, madera };
}

export function miradorSalmor(t: Taller, muro: Piedra, altura: (x: number, z: number) => number) {
  const {
    pieza: p,
    superficie,
    formas: { esfera, caja: box },
  } = t;
  const senal = posteSendero(t, 86.064, 15.487, 0.411, false, GOLFO.aSalmor);
  const guagua = parada(t, muro);
  const bancos = explanada(t);
  const roca = (x: number, z: number, r: number) => {
    const y = altura(x, z);
    p(
      esfera,
      ['#423946', '#55464a', '#635353', '#473f47'][Math.floor(t.azar() * 4)],
      x,
      y + r * 0.22,
      z,
      r,
      r * (0.58 + 0.46 * t.azar()),
      0.85 * r,
      0.3 * t.azar(),
      1.5 * t.azar(),
      0.28 * t.azar(),
    );
  };
  for (let i = 0; i < 34; i++) {
    const x = 95.3 + t.azar() * 22,
      z = 0.34 + t.azar() * 4.807;
    if (altura(x, z) > -1.54) roca(x, z, 0.67 + t.azar() * 0.95);
  }
  for (let i = 0; i < 12; i++) roca(97.832 + i * 0.742, 8.314 + 0.153 * t.azar(), 0.436 + t.azar() * 0.325);
  for (let i = 0; i < 5; i++) {
    roca(95.716, 10.869 + i * 1.16, 0.65);
    roca(107.183 + i * 0.716, 10.337, 0.501 + t.azar() * 0.192);
  }
  // En el quiebro del sendero el último pretil es también el destino táctil.
  const remate = superficie(box, muro, 114.013, PUNTA - 0.19, 6.553, 2.127, 1.346, 0.451, 2.21);
  p(box, blanco, 114.013, PUNTA + 0.507, 6.553, 2.159, 0.12, 0.476);
  p(box, '#724431', 112.969, PUNTA + 0.767, 6.537, 0.182, 0.569, 0.16);
  const placa = t.superficie(
    box,
    new T.MeshStandardMaterial({ color: '#216563' }),
    112.969,
    PUNTA + 1.067,
    6.601,
    1.342,
    0.516,
    0.069,
    1,
  );
  for (let i = -1; i <= 1; i++) p(box, '#e1ddc2', 112.973, PUNTA + 1.067 + i * 0.091, 6.642, 0.714 + 0.182 * i, 0.044, 0.023);
  for (let i = 0; i < 18; i++) {
    const x = 96 + i * 1.263,
      z = 22.105 + 0.64 * Math.sin(i * 0.736);
    const y = altura(x, z);
    p(box, '#493f40', x, y - 0.517, z, 1.279, 2.082, 0.514, 0, -0.309 * Math.cos(0.736 * i));
    p(box, '#827264', x, y + 0.511, z, 1.31, 0.117, 0.554, 0, -0.309 * Math.cos(0.736 * i));
  }
  for (let i = 0; i < 91; i++) {
    const x = 89 + 29 * t.azar(),
      z = 6 + t.azar() * 20.3,
      y = altura(x, z);
    if (
      y < -0.07 ||
      (x < 96.6 && z > 14.45 && z < 21.49) ||
      (x > 95.1 && x < 108 && z > 8.04 && z < 21.55) ||
      (x > 106 && x < 115.9 && z < 14.93)
    )
      continue;
    const r = 0.203 + 0.462 * t.azar();
    p(esfera, i % 2 ? '#818742' : '#646939', x, y + 0.1, z, r, r * 0.79, r * 0.947);
    for (let j = 0; j < 4; j++)
      p(
        esfera,
        j % 2 ? '#a29d50' : '#a4a74b',
        x + r * 0.54 * Math.cos(j * 2.39),
        y + r * 0.583,
        z + r * 0.54 * Math.sin(j * 2.39),
        r * 0.203,
        r * 0.541,
        r * 0.16,
        0.611,
        j * 2.39,
        0.496,
      );
  }
  return {
    recortables: [senal.material, guagua.acero, bancos.cal, bancos.madera, placa.material as Piedra],
    hitos: [
      guagua.hito,
      { nombre: GOLFO.salmor.nombre, superficies: [senal, ...bancos.tablas, roques(t)] },
      { nombre: GOLFO.cantadal.nombre, superficies: [placa, remate] },
    ],
  };
}
