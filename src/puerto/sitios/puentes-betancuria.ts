import * as T from 'three';
import { BETANCURIA } from '../../data/dialogos';
import { PUEBLOS } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';

const { abs, sin, cos, PI, hypot, atan2 } = Math;
const cal = '#fff5db',
  piedra = ['#825b46', '#764e3c', '#927461', '#a17355', '#947056'];
const tabla = ['#a66a42', '#ad7248', '#c38a55', '#a96a41'],
  tea = '#713d25',
  testa = '#d79a5c';

export function pasosDelBarranco(t: Taller, fondo: number) {
  const { pieza, cubo, bola, reunir } = tallerDePiezas();
  const { caja } = t.formas;
  const hitos: { nombre: string; superficies: T.Mesh[] }[] = [];
  const recortables: T.MeshStandardMaterial[] = [];
  function mirar(nombre: string) {
    const g = new T.Group();
    reunir(g);
    const m = g.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    t.escena.add(g);
    hitos.push({ nombre, superficies: [m] });
    if (!recortables.includes(m.material)) recortables.push(m.material);
  }

  // Roberto Roldán. El ojo atraviesa el tablero de lado a lado.
  const ojo = new T.Shape();
  ojo.moveTo(12.236, fondo - 0.47);
  ojo.lineTo(14.98, fondo - 0.47);
  ojo.absarc(17, fondo, 2.02, PI, 0, true);
  ojo.lineTo(19.02, fondo - 0.47);
  ojo.lineTo(21.764, fondo - 0.47);
  ojo.lineTo(21.764, -0.054);
  ojo.lineTo(12.236, -0.054);
  ojo.closePath();
  const puente = new T.ExtrudeGeometry(ojo, { depth: 2.928, bevelEnabled: false, curveSegments: 12 });
  pieza('#695143', 0, 0, 3.786, 1, 1, 1, puente);
  puente.dispose();
  for (let i = 0; i < 15; i++) {
    const a = (PI * (i + 0.5)) / 15,
      r = 2.14;
    const c = piedra[(i * 3) % 5];
    pieza(c, 17 + cos(a) * r, fondo + sin(a) * r, 5.25, 0.243, 0.449, 3.082, cubo, 0, 0, a);
    for (const s of [-1, 1])
      pieza(
        i === 7 ? '#d7ad79' : '#b1987e',
        17 + cos(a) * r,
        fondo + sin(a) * r,
        5.25 + s * 1.548,
        0.317,
        0.437,
        0.141,
        cubo,
        0,
        0,
        a,
      );
  }
  for (const s of [-1, 1]) {
    const z = 5.25 + s * 1.397;
    for (let i = 0; i < 7; i++) {
      const y = fondo + 0.176 + 0.331 * i,
        borde = Math.sqrt(Math.max(0, 2.32 ** 2 - (0.331 * i) ** 2));
      for (const lado of [-1, 1]) {
        const n = Math.max(3, Math.floor((4.666 - borde) * 2.46) + (i % 2)),
          w = (4.661 - borde) / n;
        for (let k = 0; k < n; k++) {
          const x = 17 + lado * (borde + (k + 0.5) * w);
          pieza(
            piedra[(k + 3 * i) % 5],
            x,
            y,
            z + s * 0.082,
            w - 0.021,
            0.315,
            0.104 + 0.03 * sin(i + 2 * k),
            cubo,
            0,
            0,
            0.027 * cos(i + k),
          );
          if (s === 1 && k > 0) {
            pieza('#d8b484', x + 0.37 * w, y - 0.147, z + 0.14, 0.108, 0.073, 0.052, bola, 0, 0, k * 0.683);
            pieza('#c59266', x + 0.484 * w, y + 0.058, z + 0.121, 0.077, 0.11, 0.081, bola, 0, 0, i * 0.426);
          }
        }
      }
    }
    pieza('#694f3f', 17, -0.135, z, 9.538, 0.21, 0.337);
    pieza(cal, 17, 0.323, z, 9.258, 0.642, 0.266);
    for (let i = -6; i <= 6; i++) pieza('#99795d', 17 + i * 0.706, 0.689, z, 0.692, 0.105, 0.339);
    for (const l of [-1, 1]) {
      pieza(cal, 17 + 4.381 * l, 0.394, z, 0.535, 0.793, 0.354);
      pieza('#bda182', 17 + 4.381 * l, 0.829, z, 0.571, 0.093, 0.373);
    }
  }
  t.pieza(caja, '#887463', 17, -0.099, 5.25, 10, 0.143, 2.819);
  for (let i = -9; i <= 9; i++) {
    t.pieza(caja, i % 2 ? '#b6997d' : '#bda48a', 17 + 0.525 * i, -0.039, 5.25, 0.518, 0.078, 2.776);
  }
  mirar(BETANCURIA.barranco.nombre);

  // Cantos y lenguas de grava siguen la parte baja del cauce seco.
  for (let i = 0; i < 36; i++) {
    const z = 1.236 + i * 0.53;
    const x = 17.32 + 0.676 * sin(z * 0.514) + 0.216 * cos(i * 0.39);
    t.pieza(t.formas.esfera, i % 3 ? '#ae906d' : '#ad8e6e', x, fondo + 0.002, z, 0.749 + 0.158 * cos(i), 0.019, 0.847, 0, i);
    for (const s of [-1, 1]) {
      const m = x + s * (0.463 + 0.216 * cos(i * 3.351) + 0.369 * sin(i * 1.331 + s));
      const l = 0.061 + 0.127 * abs(cos(i * 2.174));
      t.pieza(
        t.formas.esfera,
        ['#806349', '#dbc4a2', '#98785e', '#9c8773'][(i + s + 2) % 4],
        m,
        fondo + 0.026,
        z + sin(i) * 0.178,
        l,
        l * 0.471,
        l * 1.341,
        0,
        i * 1.179,
      );
    }
    if (i % 3) continue;
    const l = 14.144 + 4.995 * (i % 2) + 0.443 * cos(0.717 * i);
    for (let k = 0; k < 8; k++) {
      const a = k * 2.38;
      t.pieza(
        t.formas.esfera,
        k % 3 ? '#97903c' : '#c3ab5c',
        l + 0.128 * sin(a),
        fondo + 0.138,
        z + 0.145 * cos(a),
        0.068,
        0.235 + 0.127 * cos(k),
        0.051,
        -0.547,
        a,
        cos(a) * 0.336,
      );
    }
  }

  // La Almena. Tres bancales de mampostería en la orilla de poniente.
  for (let k = 0; k < 3; k++) {
    const x = 12.843 + 0.422 * (2 - k),
      y = fondo + k * 0.766;
    pieza(piedra[k], x, y + 0.433, 10.204, 0.822, 1.367, 6.238);
    for (let l = 0; l < (k === 2 ? 4 : 2); l++) {
      const n = 10 + ((l + k) % 3),
        w = 6.081 / n;
      for (let i = 0; i < n; i++) {
        const z = 7.141 + (i + 0.5) * w;
        pieza(
          piedra[(i + 2 * l + k) % 5],
          x + 0.445,
          y + 0.172 + l * 0.335,
          z,
          0.117 + 0.093 * abs(sin(i + l)),
          0.324,
          w - 0.026,
          cubo,
          0.026 * cos(i * l + z),
        );
      }
    }
    pieza('#b49372', x, y + (k === 2 ? 1.384 : 0.744), 10.202, 1.057, 0.115, 6.152);
  }
  for (let i = 0; i < 7; i++) {
    const z = 7.406 + i * 0.927;
    pieza('#895c47', 12.798, 0.751, z, 0.506, 0.528, 0.437);
    pieza('#bd9368', 12.803, 1.026, z, 0.526, 0.078, 0.469);
  }
  // Senda del lado del museo. El pretil deja abiertas las dos entradas.
  for (let i = 0; i < 11; i++) {
    const z = 7.398 + i * 0.517;
    pieza('#927668', 21.505, 0.171, z, 0.354, 0.482, 0.527);
    pieza('#efdaac', 21.505, 0.426, z, 0.421, 0.084, 0.524);
  }
  mirar(BETANCURIA.almena.nombre);
  // Alcalde Carmelo Silveira. Los tablones se apoyan a la cota exacta
  // de las dos rampas y el tramo central, con las barandas fuera del paso.
  const cent = 14.8;
  const suelo = PUEBLOS.betancuria.plano.suelos!.filter(({ r }) => r[0] >= 12 && r[2] <= 22 && r[1] > 13);
  for (const {
    r: [x0, , x1],
    y = 0,
    y2 = y,
  } of suelo) {
    const n = Math.round((x1 - x0) * 4),
      a = atan2(y2 - y, x1 - x0);
    const l = hypot(x1 - x0, y2 - y);
    const mitad = (x0 + x1) / 2,
      cota = (y + y2) / 2;
    t.pieza(caja, '#4e301e', mitad, cota - 0.158, cent, l + 0.028, 0.123, 2.658, 0, 0, a);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const x = x0 + (x1 - x0) * u,
        h = y + (y2 - y) * u;
      t.pieza(caja, tabla[(i + 2) % 4], x + 0.061 * sin(a), h - 0.061 * cos(a), cent, l / n - 0.011, 0.122, 2.81, 0, 0, a);
      for (const s of [-1, 1]) t.pieza(caja, '#583621', x, h + 0.003, cent + 1.02 * s, 0.034, 0.01, 0.042);
    }
    for (const s of [-1, 1]) {
      const z = cent + s * 1.272;
      pieza('#603821', mitad, cota - 0.249, z, l + 0.034, 0.316, 0.187, cubo, 0, 0, a);
      for (const h of [0.31, 0.619, 1.016])
        pieza(
          h < 1 ? tea : tabla[1],
          mitad - 0.192 * Math.sign(mitad - 17),
          cota + h + (mitad === 17 ? 0 : 0.016),
          z,
          l + (mitad === 17 ? 0.051 : -0.327),
          h < 1 ? 0.09 : 0.123,
          h < 1 ? 0.059 : 0.147,
          cubo,
          0,
          0,
          a,
        );
      for (let i = 0; i < n / 4; i++) {
        const x = x0 + i + (x0 + i === 12 ? 0.383 : 0),
          h = y + ((y2 - y) * i) / (x1 - x0);
        pieza('#78472b', x, h + 0.396, z, 0.156, 1.347, 0.151);
        pieza(testa, x, h + 1.128, z, 0.17, 0.109, 0.174);
        pieza('#3e352c', x, h + 0.876, z, 0.173, 0.07, 0.159);
        if (s === 1) pieza('#9d6138', x, h - 0.259, cent, 0.196, 0.222, 2.941);
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const l of [-1, 1]) {
      const x = 17 + l * 4.235,
        z = cent + s * 1.474;
      pieza('#e6d3b6', x, -0.74, z, 0.899, 2.941, 0.536);
      pieza(cal, x, 0.791, z, 0.973, 0.13, 0.588);
      pieza('#977454', x, 0.897, z, 0.981, 0.092, 0.592);
      for (let i = 0; i < 5; i++) {
        pieza(
          piedra[i],
          x + 0.19 * sin(i * 1.325),
          0.532 - 0.26 * i,
          z + s * 0.234,
          0.25 + 0.17 * abs(cos(i)),
          0.212,
          0.159,
          bola,
          0,
          i,
          0.251,
        );
      }
    }
    pieza('#62361f', 21.617, 0.424, cent + s * 1.271, 0.158, 1.4, 0.155);
    pieza(testa, 21.617, 1.127, cent + s * 1.271, 0.177, 0.109, 0.173);
  }
  for (const s of [-1, 1]) {
    const x = 17 + 4.282 * s;
    pieza('#715746', x, -1.308, cent, 0.626, 2.44, 2.809);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++)
        pieza(piedra[(i + j) % 5], x - 0.292 * s, -0.376 - 0.364 * i, cent + (j - 1.5) * 0.694, 0.174, 0.339, 0.67);
  }
  mirar(BETANCURIA.madera.nombre);
  return { hitos, recortables };
}
