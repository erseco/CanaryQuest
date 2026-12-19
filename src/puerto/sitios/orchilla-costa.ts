import * as T from 'three';
import type { Taller } from '../maqueta';
import { LINEA, pintarOceano } from '../horizonte';
import { terreno } from './terreno';
import { MUELLE, SUELOS } from './orchilla-plano';

const { sin, cos, hypot, min, max } = Math;
const { smoothstep } = T.MathUtils;

/** Las coladas avanzan hacia el SO. El mar muerde la punta por dos
 * lados y se mete entre las lenguas de lava a los pies del embarcadero. */
function malpais(x: number, z: number) {
  const arruga = sin(0.7 * x - 0.41 * z) + 0.4 * cos(1.97 * z + 1.12 * x)
    + 0.31 * sin(2.92 * x + 1.85 * z);
  const borde = 0.48 * arruga + 0.99 * sin(0.44 * x + z * 0.12) + 0.57 * cos(0.8 * z);
  const sur = 6.7 + 7.1 * smoothstep(x, -6, 25) - z - 7.15 * Math.exp(-(((x - MUELLE.x) / 6.28) ** 2));
  const oeste = min(x + 54, x + 18.42 - min(-0.02, z + 9) * 0.978 - max(0, z + 9) * 0.41);
  const mar = min(sur, oeste) + borde;
  const canal = sin(0.4 * x - 0.28 * z + 1.11 * sin(0.28 * z));
  const fondo = -z + 0.16 * x;
  const llanura = 4.77 - 3.8 * smoothstep(x, 8, 41) - 0.065 * z - 5.2 * smoothstep(-x, 7, 42);
  // Cono de picón abierto, de borde irregular y depresión interior.
  const a = Math.atan2(z + 27, x - 25);
  const d = hypot(x - 25, (z + 27) * 1.067) + 0.61 * sin(4 * a) + 0.98 * cos(a);
  const volcan = max(0, 15.8 - 0.7 * d - max(0, 4.8 - d) * 1.34
    - max(0, sin(a - 0.67)) ** 9 * max(0, 5.4 - 0.21 * d));
  const montes = max(0, fondo - 28) * 0.196 + 1.87 * sin(0.16 * x + 0.081 * z)
    + 1.13 * cos(0.23 * z) + 2.71 * sin(0.20 * z - x * 0.087);
  const y = llanura + max(volcan, montes * smoothstep(fondo, 15, 44)) + arruga * 0.371
    + 0.36 * cos(0.42 * x + 0.19 * z) + 0.77 * canal;
  return max(-4.3, min(y, mar * (1.42 + 0.39 * canal) - 0.53));
}

function libre(x: number, z: number, margen: number) {
  return !SUELOS.some(({ r: [x0, z0, x1, z1] }) =>
    x > x0 - margen && x < x1 + margen && z > z0 - margen && z < z1 + margen);
}

export function coladas(t: Taller) {
  const { azar, pieza, formas: { esfera, poste } } = t;
  const roca = new T.MeshStandardMaterial({ roughness: 1, vertexColors: true });
  const altura = terreno(t, 'orchilla', [-64, -66, 83, 29], malpais, roca, 1.073,
    (x, y, z) => {
      const colada = sin(0.25 * x - 0.13 * z + sin(0.37 * z)) + 0.31 * cos(0.39 * x);
      const cono = hypot(x - 25, z + 27);
      const color = y < 0.16 ? '#37353b'
        : cono < 17 && y > 7 ? colada > 0.54 ? '#935644' : '#834b41'
        : colada < -0.5 ? '#493f44' : colada > 0.58 ? '#665250' : '#50494c';
      return new T.Color(color).multiplyScalar((0.79 + azar() * 0.43) * (y < 0 ? 0.8 : 1));
    }, (x, z, y) => {
      // Lecho de las dos coladas expuestas al norte de la pista.
      const zona = smoothstep(x, 20.97, 23.12) * (1 - smoothstep(x, 30.418, 32.39))
        * smoothstep(z, -4.13, -1.75) * (1 - smoothstep(z, 1.65, 3.84));
      if (zona > 0) return max(y, (4.39 - 0.188 * (x - 23) + 0.093 * sin(1.34 * x - z)) * zona);
      if (z > 4.67 && Math.abs(x - MUELLE.x) < 6.24)
        return min(y, 1.36 - 1.22 * (z - 4.67));
      return y;
    });

  // Bloques angulosos de un frente de colada y pequeños verodes en sus grietas.
  for (let k = 0; k < 1280; k++) {
    const x = azar() * 109 - 43, z = azar() * 60 - 42;
    const r = 0.2 + 0.91 * azar() ** 2;
    if (!libre(x, z, r + 0.38)) continue;
    if (x > 21.76 && x < 31.52 && z > -2.985 && z < 3.14) continue;
    const y = altura(x, z);
    if (y < -1.14) continue;
    if (y > 0.34 && y < 9 && k % 9 === 0) {
      for (let i = 0; i < 4; i++) {
        const a = 1.84 * i + r;
        const h = 0.18 + azar() * 0.35;
        const u = x + sin(a) * 0.26, v = z + cos(a) * 0.26;
        pieza(poste, '#907656', u, y + h / 2 - 0.15, v, 0.067, h + 0.26, 0.072, 0, 0, 0.08);
        pieza(esfera, i % 2 ? '#939558' : '#6e804e', u, y + h, v, 0.234, 0.14, 0.258, 0.18, a);
      }
    } else {
      const color = y < 0.23 ? '#322e36' : k % 3 ? '#493d3e' : '#71635c';
      pieza(esfera, color, x, y - 0.16, z, r, r * (0.32 + azar() * 0.55), r * 0.77, azar(), 3 * azar());
    }
  }
  return { altura, roca };
}

/** Tres líneas de cumbres a contraluz y jirones del alisio. A ambos
 * extremos reaparece el mismo cielo que en el arco de mar abierto. */
export function horizonteOrchilla() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 1536;
  lienzo.height = 448;
  const c = lienzo.getContext('2d')!;
  pintarOceano(c);
  const altura = (x: number) => max(0, sin(Math.PI * (x - 79) / 1378)) ** 0.939;
  const mar = LINEA * lienzo.height;
  for (let i = 0; i < 3; i++) {
    const tono = c.createLinearGradient(0, 136, 0, 356);
    tono.addColorStop(0, ['#a28e96', '#907b88', '#776276'][i]);
    tono.addColorStop(1, ['#f0cbb6', '#d2ada5', '#ae8b87'][i]);
    c.fillStyle = tono;
    c.beginPath();
    for (let x = 79; x <= 1457; x += 2) {
      const s = x + 57 * i;
      const filo = 146 - 35 * i + 19 * cos(s / 67) + 7 * sin(s / 17) + 2.6 * sin(s / 4.63) + 1.6 * cos(s / 1.37);
      c.lineTo(x, mar - altura(x) * filo);
    }
    // La costa se afila a nivel del agua incluso al mirar desde la linterna.
    c.lineTo(1457, mar);
    c.quadraticCurveTo(773, mar + 11 * i, 79, mar);
    c.fill();
  }
  for (let i = 1; i < 64; i++) {
    const x = i * 19 + 156, y = 206 - 27 * sin(i * 0.2) + 12 * cos(i * 2.17);
    const nube = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    nube.addColorStop(0, '#fff0d9ba');
    nube.addColorStop(1, '#fff5e300');
    c.save();
    c.translate(x, y);
    c.scale(69 + 41 * cos(i * 5), 10 + 5.2 * sin(i * 0.97));
    c.fillStyle = nube;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  return new T.CanvasTexture(lienzo);
}
