import * as T from 'three';
import { VEGA } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
import type { Taller } from '../maqueta';
import { ALTO as y } from './pasos';

type Cubierta = (x: number, y: number, z: number, ancho: number, fondo: number, alto: number) => void;
const { sin, cos, PI, atan2, hypot, sqrt } = Math;
const sillares = ['#c5a17b', '#bb9168', '#ae8163', '#d8b48e', '#c69b71', '#d4a675'];
const piedra = ['#6c4a3f', '#815949', '#9a6651', '#986553', '#ae7661', '#85513d'];
const cal = '#fff5e0',
  sombra = '#bd9a7a',
  hierro = '#372731',
  madera = '#733f27';
const sur = -57.444;
const oeste = -18.539;

/** Dos naves paralelas, cada una con su tejado a cuatro aguas. Al
 * estribo del lado sur le queda el hueco, sin reconstruir la campana. */
export function sanDiego(t: Taller, tejado: Cubierta) {
  const { pieza: p, cubo, bola, reunir } = tallerDePiezas();
  const eje = new T.CylinderGeometry(0.5, 0.5, 1, 7);
  function limatesa(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    const largo = hypot(x1 - x0, y1 - y0, z1 - z0),
      n = Math.ceil(largo / 0.277);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      p(
        ['#b45330', '#d77040', '#ab492a', '#dc7841'][(n + i) % 4],
        x0 + u * (x1 - x0),
        y0 + u * (y1 - y0),
        z0 + u * (z1 - z0),
        0.145,
        largo / n + 0.025,
        0.154,
        eje,
        Math.acos((y1 - y0) / largo),
        atan2(x1 - x0, z1 - z0),
      );
    }
  }
  function nave(x: number, z: number, w: number, d: number, h: number, alto: number) {
    p(cal, x, y + (h - 0.51) / 2, z, w, h + 0.51, d);
    p('#dccabc', x, y + h - 0.183, z, w + 0.067, 0.214, d + 0.074);
    p('#fffae8', x, y + h - 0.063, z, w + 0.206, 0.158, d + 0.174);
    p('#6a3b2e', x, y + h + 0.038, z, w + 0.224, 0.092, d + 0.217);
    const a = w + 0.443,
      b = d + 0.424,
      B = y + h + 0.063,
      A = B + alto;
    tejado(x, B, z, a, b, alto);
    const l = (a - b) / 2;
    limatesa(x - l, A, z, x + l, A, z);
    for (const lado of [-1, 1]) {
      for (const s of [-1, 1]) limatesa(x + (lado * a) / 2, B, z + (s * b) / 2, x + lado * l, A, z);
      for (let i = 0; i < Math.floor(a / 0.193); i++) {
        const paso = a / Math.floor(a / 0.193);
        p(
          i % 3 ? '#a64527' : '#ca6036',
          x - a / 2 + paso * (i + 0.48),
          B + 0.01,
          z + lado * (b * 0.5 - 0.064),
          0.167,
          0.21,
          0.115,
          eje,
          PI * 0.5 + lado * 0.322,
        );
      }
      for (let i = 0; i < 7; i++) {
        const u = x + lado * (w / 2 - 0.117);
        p(
          piedra[i % 6],
          u,
          y + 0.163 + i * 0.295,
          z + d / 2,
          0.286 + (i % 2 ? 0.13 : 0),
          0.26,
          0.038,
          bola,
          0.071,
          i * 0.019 - 0.05,
          0.036,
        );
      }
    }
  }
  nave(-14.931, sur - 1.621, 7.216, 3.242, 3.308, 1.259);
  nave(-14.54, sur - 5.068, 7.998, 3.69, 3.785, 1.484);
  nave(-10.221, sur - 2.139, 2.38, 1.956, 2.632, 0.787);
  // Molduras de piedra clara y los tablones de madera bajo el dintel curvo.
  function portada(x: number, z: number, frente: boolean, punta: boolean, r: number, h: number) {
    const u = frente ? 0 : -PI / 2;
    const g = new T.Group();
    function tabla(c: string, a: number, b: number, q: number, w: number, h: number, d: number) {
      p(c, a, b, q, w, h, d);
    }
    const altura = (a: number, R: number) =>
      sqrt(Math.max(0, (punta ? 4 : 1) * R ** 2 - (Math.abs(a) + (punta ? R : 0)) ** 2));
    function hueco(color: string, R: number, s: number) {
      const arco = new T.Shape();
      arco.moveTo(-R, 0);
      arco.lineTo(-R, h);
      for (let i = -16; i <= 16; i++) arco.lineTo((R * i) / 16, h + altura((R * i) / 16, R));
      arco.lineTo(R, 0);
      arco.closePath();
      const perfil = new T.ExtrudeGeometry(arco, { depth: 0.054, bevelEnabled: false });
      p(color, 0, 0, s, 1, 1, 1, perfil);
      perfil.dispose();
    }
    hueco('#75513e', r + 0.208, 0.008);
    hueco('#351d16', r, 0.064);
    for (let i = 0; i < 12; i++) {
      const a = ((i - 5.5) * r) / 6,
        hp = h + altura(Math.abs(a) + r / 12, r) - 0.031;
      tabla(i % 3 === 0 ? '#874526' : i % 3 === 1 ? madera : '#683421', a, hp / 2 + 0.011, 0.115, r / 6 - 0.009, hp, 0.038);
    }
    for (const s of [-1, 1]) {
      const n = 6;
      for (let i = 0; i < n; i++)
        tabla(
          sillares[(3 + i * 5 + s) % 6],
          s * (r + 0.114),
          ((i + 0.5) * h) / n,
          0.119,
          0.215 + sin(i * 4) * 0.016,
          h / n - 0.014,
          0.189,
        );
      tabla('#dab88b', s * (r + 0.11), h - 0.022, 0.106, 0.328, 0.109, 0.338);
      tabla(sombra, s * (r + 0.117), 0.12, 0.121, 0.32, 0.231, 0.256);
      tabla('#432d1b', s * r * 0.513, 0.354, 0.146, r * 0.917, 0.085, 0.054);
      for (let n = 0; n < 3; n++) {
        tabla(hierro, s * r * 0.764, 0.552 + n * 0.453, 0.15, 0.254, 0.052, 0.044);
        p('#dcaa5f', s * r * 0.694, 0.552 + n * 0.453, 0.184, 0.058, 0.056, 0.034, bola);
      }
      tabla('#372023', s * 0.111, 0.925, 0.153, 0.127, 0.195, 0.037);
      const tirador = new T.TorusGeometry(0.051, 0.012, 4, 10);
      p('#e6ab55', s * 0.111, 0.91, 0.193, 1, 1, 1, tirador);
      tirador.dispose();
    }
    for (const s of [-1, 1]) {
      const radio = (punta ? 2 : 1) * r + 0.112;
      const grados = punta ? PI / 3 : PI / 2;
      for (let i = 0; i < 7; i++) {
        const a = (grados * (i + 0.5)) / 7;
        p(
          sillares[(i + 2 + s) % 6],
          s * (cos(a) * radio - (punta ? r : 0)),
          h + sin(a) * radio,
          0.123,
          0.213,
          (radio * grados) / 7 - 0.009,
          0.181,
          cubo,
          0,
          0,
          s * a,
        );
      }
    }
    if (punta) p('#c7a77e', 0, h + sqrt(3) * r + 0.115, 0.127, 0.242, 0.241, 0.194, cubo, 0, 0, PI / 4);
    p('#b49074', 0, 0.014, 0.134, 2 * r + 0.638, 0.155, 0.618);
    reunir(g);
    g.rotation.y = u;
    g.position.set(x, y, z);
    t.escena.add(g);
    return g.children[0] as T.Mesh;
  }
  const g = new T.Group();
  reunir(g);
  t.escena.add(g);
  const superficies = [
    g.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
    portada(-16.847, sur, true, false, 0.653, 1.663),
    portada(-13.163, sur, true, true, 0.529, 1.456),
    portada(oeste, -62.417, false, false, 0.674, 1.873),
  ];

  // Estribo con un pequeño paso de luz abierto sobre la teja.
  const a = -14.978;
  p(cal, a, y + 1.654, sur + 0.231, 0.531, 3.717, 0.644);
  p('#d7b49c', a, y + 2.812, sur + 0.252, 0.642, 0.166, 0.708);
  for (let i = 0; i < 8; i++) {
    p(
      piedra[i % 6],
      a + 0.038 * sin(4 * i),
      y + 0.251 + i * 0.311,
      sur + 0.555,
      0.427 + 0.192 * sin(i * 3),
      0.312,
      0.082,
      bola,
      0.01,
      0,
      0.114 * cos(i * 4),
    );
  }
  for (const s of [-1, 1]) p(cal, a + s * 0.289, y + 3.719, sur + 0.31, 0.212, 1.119, 0.354);
  p('#ae8162', a, y + 4.321, sur + 0.311, 0.894, 0.207, 0.421);
  p('#ddc09e', a, y + 4.483, sur + 0.318, 0.692, 0.131, 0.389);
  // Trozos de mampostería al pie del muro y ventanucos de la cabecera.
  for (let i = 0; i < 68; i++) {
    const x = -18.253 + (6.684 * i) / 67;
    if (Math.min(Math.abs(x + 16.847), Math.abs(x + 13.163)) < 1.064) continue;
    p(
      piedra[(i * 7) % 6],
      x,
      y + 0.061 + 0.201 * sin(18 * i) ** 4,
      sur + 0.017,
      0.26,
      0.154 + 0.179 * sin(i * 7) ** 2,
      0.039,
      bola,
      0.24,
      0.13,
      0.11,
    );
  }
  for (const x of [-15.838, -12.125]) {
    p('#c29671', x, y + 2.027, -64.372, 0.643, 0.93, 0.153);
    p('#452a22', x, y + 2.027, -64.448, 0.387, 0.716, 0.058);
  }
  const estribo = new T.Group();
  reunir(estribo);
  t.escena.add(estribo);
  superficies.push(estribo.children[0] as T.Mesh);
  cubo.dispose();
  bola.dispose();
  eje.dispose();
  return { hito: { nombre: VEGA.ermita.nombre, superficies }, material: superficies[0].material as T.MeshStandardMaterial };
}
