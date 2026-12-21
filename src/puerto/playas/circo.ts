import * as T from 'three';
import { pintarOceano } from '../horizonte';
import type { Obras } from '../sitios/pinar-taller';
import { ALTO, BONANZA, costa, via } from '../sitios/playas-plano';
import { type Punto, type Cantera, cantera, negro, pardo, ocre, lava } from '../timijiraque/cantera';
import { piedra } from '../bonanza/roque';
import { PLAYAS as B } from '../../data/dialogos';
const { sin, cos, abs, PI, exp } = Math;
const { lerp } = T.MathUtils;

export function horizontePlayas() {
  const b = document.createElement('canvas');
  b.width = 1536;
  b.height = 448;
  const c = b.getContext('2d')!;
  pintarOceano(c);
  for (let i = 0; i < 4; i++) {
    const color = ['#cda99d', '#ae8883', '#976f70', '#714f55'][i];
    const cima = (t: number) =>
      352 -
      (238 - i * 35 - 43 * cos(9.4 * t) + 19 * cos(18 * t + i) + 29 * abs(sin(t * 37 - i)) + 9 * sin(145 * t)) *
        sin(t * PI) ** 0.57;
    c.beginPath();
    for (let j = 0; j <= 640; j++) c.lineTo(3 + (1530 * j) / 640, cima(j / 640));
    c.lineTo(1533, 355);
    c.lineTo(3, 355);
    c.fillStyle = color;
    c.fill();
    for (let j = 1; j < 133; j++) {
      const u = j / 133,
        x = 3 + 1530 * u,
        y = cima(u);
      c.beginPath();
      c.moveTo(x, y + 3);
      c.lineTo(x + 13 * cos(26 * u), 354);
      c.lineTo(x + 31 * cos(26 * u) + 21, 354);
      c.fillStyle = j % 3 ? '#40284423' : '#ffe3962e';
      c.fill();
    }
  }
  for (let i = 0; i < 37; i++) {
    const x = 127 + i * 31 + 17 * cos(i),
      y = 147 + 12 * sin(i * 0.238) + 7 * sin(i * 1.467);
    c.beginPath();
    c.ellipse(x, y, 74 + 24 * cos(i * 1.39), 13 + 7 * cos(i), -0.026, 0, 2 * PI);
    c.fillStyle = '#ffe8d841';
    c.fill();
  }
  const m = new T.CanvasTexture(b);
  m.colorSpace = T.SRGBColorSpace;
  return m;
}
const pajizo = ['#ad874e', '#997852', '#a47948', '#b48d62', '#bc985b', '#94724b'];
export function circo(o: Obras, c: Cantera) {
  const {
    t: {
      azar,
      pieza,
      formas: { esfera, caja },
    },
  } = o;
  const { cara, elige, roca } = c;
  const fondo = cantera(o),
    color = [
      '#997651',
      '#af8d55',
      '#af8150',
      '#bb9255',
      '#ae8358',
      '#986848',
      '#835345',
      '#8a5442',
      '#9a5c46',
      '#704646',
      '#785054',
      '#90614d',
      '#734948',
      '#684653',
      '#92604f',
      '#884f42',
      '#6f464d',
      '#694853',
      '#694b52',
      '#744b4e',
      '#966047',
      '#986850',
      '#76604d',
      '#a08661',
    ];
  // Abanicos ocres en la base. Las barranqueras inciden en varios
  // estratos y se abren al acercarse a la carretera.
  function punto(a: number, h: number): Punto {
    const v = h / color.length;
    const u = a + 4.87 * v * sin(a * 0.086 + 0.446) + v * v * 1.216 * sin(a * 0.393);
    const filo = sin(0.22 * a) + 0.434 * sin(0.815 * a) + 0.159 * cos(2.567 * a);
    const altura = 47.83 + 10.139 * cos(0.057 * a + 0.535) + 4.311 * cos(0.182 * a) + 2.032 * filo;
    const ladera = 34.78 * v ** 0.72;
    const fondo = via(a) - 4.012 - ladera + (5.424 * filo + azar() * 0.94) * v;
    const corte = 4.967 * exp(-(((a + 12.191) / 7) ** 2)) + 6.14 * exp(-(((a - 24.07) / 4.617) ** 2));
    const y =
      ALTO -
      0.127 +
      (0.74 * altura * v ** 1.126 + 0.24 * altura * v ** 2 - corte * sin(v * PI)) * (0.937 + 0.065 * filo) +
      0.435 * azar() * v;
    return [u, y, fondo];
  }
  let anterior: Punto[] = [];
  for (let i = 0; i <= 174; i++) {
    const fila: Punto[] = [];
    for (let j = 0; j <= color.length; j++) {
      const p = punto((i - 87) * 1.326, j);
      fila.push(p);
      if (!i || !j) continue;
      const tinte = i === 78 || i === 79 || i === 112 || i === 46 ? '#594352' : color[j - 1];
      const luz = 0.81 + 0.268 * azar() + 0.128 * sin(i * 0.725);
      fondo.cara(tinte, anterior[j - 1], fila[j - 1], p, undefined, luz);
      fondo.cara(tinte, anterior[j - 1], p, anterior[j], undefined, luz + 0.096 * azar());
    }
    anterior = fila;
  }
  const monte = fondo.cerrar(B.circo.nombre);
  monte.castShadow = false;
  // Junto a la vía se distinguen los matorrales redondos del pedregal.
  function mata(x: number, y: number, z: number, r: number) {
    const tono = elige(['#707940', '#7a884c', '#888c57', '#78a181', '#859656', '#86925c', '#628161']);
    for (let j = 0; j < 4; j++) {
      const a = 2.4 * j + z,
        s = r * (0.5 + 0.13 * azar());
      pieza(
        esfera,
        j === 0 ? '#697544' : tono,
        x + 0.376 * r * cos(a),
        y + (0.16 + j * 0.07) * r,
        z + 0.341 * r * sin(a),
        s,
        s * 0.838,
        s * 0.89,
        0,
        a,
        0.13,
      );
    }
    for (let j = 0; j < 3; j++)
      pieza(
        caja,
        elige(['#dba849', '#efe19c', '#c9bc73']),
        x + r * (j - 1) * 0.172,
        y + r * 0.628,
        z + 0.323 * r,
        0.031 * r,
        r * 0.461,
        0.054 * r,
        0.362,
        j * 1.3,
        0.428 * (j - 1),
      );
  }
  for (let i = 0; i < 286; i++) {
    const k = i % 6;
    const [x, y, z] = punto(azar() * 132 - 66, 0.23 + k * 0.841);
    if (i % 3 === 0)
      roca(x, y - 0.311, z, 0.729 + 1.383 * azar(), 0.481 + azar(), 0.418 + azar(), i % 2 ? pardo : ocre, azar(), 5);
    else mata(x, y, z, 0.391 + azar() * 0.884);
  }
  // La franja alta continúa detrás de los aparcamientos. Desde los
  // extremos desciende a la playa en vez de dejar a la vista su canto.
  for (let x = -110; x < 110; x += 1) {
    const a = via(x),
      b = via(x + 1);
    const linea = (u: number) =>
      u < -34.51 ? via(u) + 4.57 : u < -21.7 ? -15.599 : u < 3 ? -12.931 : u < 26 ? -13.294 : via(u) + 4.61;
    const z = linea(x),
      Z = linea(x + 1),
      Y = ALTO - 0.101;
    cara(x < 3 ? '#5c5456' : elige(pajizo), [x, Y, z], [x + 1, Y, Z], [x + 1, Y, b + 2.404], [x, Y, a + 2.404]);
    if (x >= -35 && x < 26) continue;
    const extremo = (u: number) => Math.min(costa(u) - 4, via(u) + 18);
    const pt = (s: number, k: number): Punto => [
      s,
      Y - 4.836 * k - 0.294 * sin(k * PI),
      lerp(linea(s), extremo(s), k) + 0.057,
    ];
    for (let j = 0; j < 4; j++) {
      const h = j * 0.25,
        g = h + 0.25;
      cara(elige(j > 2 ? pardo : pajizo), pt(x, h), pt(x, g), pt(x + 1, g), pt(x + 1, h));
      const [u, v, w] = pt(x + azar(), h + azar() * 0.25);
      if (azar() < 0.164) mata(u, v, w, 0.489 + azar());
      else if (azar() < 0.394) roca(u, v - 0.096, w, 0.967, 0.524, 1.125, negro, azar(), 5);
    }
    if (x % 4 === 0) roca(x, -0.275, costa(x), 2.602, 1.126, 1.792, lava, azar(), 5);
  }
  for (const [x, z, r] of [
    [-34.956, -10.475, 1.367],
    [-34.146, -4.112, 0.828],
    [-36.154, -1.23, 1.116],
    [6.291, -1.941, 1.16],
    [10.644, -1.97, 0.892],
    [7.122, 1.12, 0.713],
    [14.622, -2.671, 1.213],
    [19.43, -1.292, 0.895],
    [24.025, -2.21, 0.862],
  ]) {
    mata(x, 0.261, z, r);
    roca(x - 0.622, 0.191, z - 0.48, r * 0.757, 0.48 * r, 0.622 * r, negro);
  }
  const arco = piedra(o.t.escena);
  arco.scale.setScalar(0.594);
  arco.rotation.y = 1.937;
  arco.position.set(BONANZA.x, -0.84, BONANZA.z);
  arco.castShadow = false;
  o.marcar(B.curva.nombre, arco);
  // Fachadas claras y balcones del Parador, en el extremo suroeste.
  for (let i = 0; i < 5; i++) {
    const x = -72.82 - i * 3.822,
      z = -4.722 + i * 1.883,
      h = 3.776 + 1.293 * (i % 2);
    o.bloque('#fff1cd', x, h * 0.5 + 0.487, z, 4.237, h, 5.575);
    o.bloque('#b05b36', x, h + 0.579, z, 4.678, 0.438, 5.962);
    for (let k = 0; k < 2; k++) {
      o.bloque('#66493d', x, 1.452 + k * 1.867, z + 2.805, 3.376, 0.978, 0.134);
      o.bloque('#f4b77a', x, 1.205 + k * 1.867, z + 2.861, 3.696, 0.189, 0.25);
    }
  }
}
