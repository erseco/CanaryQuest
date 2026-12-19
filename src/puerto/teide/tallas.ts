import * as T from 'three';
import type { IslaDeLuz } from '../../sistemas/AgujaTeide';
import { tallerDePiezas } from '../piezas';
const { PI, sin, cos } = Math;
const tinta = '#15223c',
  crema = '#fff2cd',
  dorado = '#f4b24e',
  miel = '#bd6634',
  lino = '#ffe0a2';
const blanco = '#fff9e2',
  mar = '#177287',
  cobre = '#d55935';

/** Siete figuras talladas para el plato exterior de la brújula.
 * Cada una se mueve de una pieza sobre su propio alojamiento. */
export function talla(isla: IslaDeLuz, fija: boolean) {
  const g = new T.Group();
  const { pieza: p, bola: b, reunir } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, fija ? 8 : 16);
  const ovo = new T.IcosahedronGeometry(0.5, fija ? 0 : 1);
  const punta = new T.CylinderGeometry(0.153, 0.5, 1, 8);
  const aro = new T.TorusGeometry(0.426, 0.073, 5, 16);
  switch (isla) {
    case 'el-hierro': {
      // Tizón, con su llave a la espalda, lagarto de madera y latón.
      const azul = '#337697',
        piel = '#345262';
      p(piel, -0.015, 0.335, 0.043, 1.043, 0.603, 0.627, ovo);
      p('#2d8e94', 0.494, 0.474, 0.048, 0.719, 0.566, 0.631, ovo);
      p('#1995a4', 0.733, 0.435, 0.048, 0.418, 0.367, 0.437, b);
      p(lino, 0.696, 0.358, 0.053, 0.541, 0.205, 0.415, ovo);
      for (const s of [-1, 1]) {
        for (const lado of [-1, 1]) {
          const x = lado * 0.311;
          p(azul, x, 0.195, 0.298 * s, 0.199, 0.23, 0.473, ovo, 0, -s * lado * 0.389);
          p(piel, x + lado * 0.099, 0.086, 0.499 * s, 0.321, 0.143, 0.174, b);
          for (let k = -1; k <= 1; k++)
            p(dorado, x + lado * 0.099 + k * 0.074, 0.076, 0.57 * s, 0.049, 0.043, 0.144, cilindro, PI / 2, -k * 0.238);
        }
        p(dorado, 0.575, 0.601, s * 0.252, 0.233, 0.236, 0.093, ovo);
        p(tinta, 0.609, 0.592, s * 0.294, 0.119, 0.162, 0.065, ovo);
        p(blanco, 0.629, 0.643, s * 0.319, 0.056, 0.06, 0.035, b);
        for (let i = 0; i < 5; i++)
          p(
            s === 1 ? dorado : lino,
            0.3 - i * 0.135,
            0.442 + cos(i * 0.964 - 1.6) * 0.051,
            0.235 * s,
            0.093,
            0.116,
            0.085,
            b,
          );
      }
      for (let i = 0; i < 10; i++) {
        const a = i / 9,
          r = 0.311 - 0.177 * a;
        p(
          i % 3 ? piel : azul,
          -0.452 - 0.419 * sin(a * 2.52),
          0.274 - 0.17 * a,
          0.033 - 0.686 * a * a,
          r * 1.35,
          r,
          r,
          b,
          0,
          0.659 * i,
        );
      }
      p(miel, -0.075, 0.719, 0, 0.077, 0.367, 0.077, cilindro);
      p(dorado, -0.075, 0.814, 0, 0.29, 0.097, 0.192, cilindro);
      for (const s of [-1, 1]) p(dorado, -0.075 + s * 0.153, 0.948, 0, 0.41, 0.42, 0.49, aro);
      break;
    }
    case 'la-palma': {
      p(mar, 0, 0.105, 0, 1.057, 0.211, 0.897, cilindro);
      p(lino, 0, 0.214, 0, 0.941, 0.116, 0.832, cilindro);
      for (const s of [-1, 1]) {
        p('#427494', 0, 0.587, s * 0.286, 0.267, 0.746, 0.164, undefined, 0, 0, -0.183);
        p(dorado, 0.053, 0.797, s * 0.378, 0.236, 0.055, 0.236, cilindro, PI / 2);
      }
      const a = 0.831;
      const tubo = (c: string, f: number, r: number, h: number) => {
        p(c, sin(a) * f, 0.824 + cos(a) * f, 0, r, h, r, cilindro, 0, 0, -a);
      };
      tubo(tinta, -0.745, 0.244, 0.348);
      tubo(miel, -0.614, 0.356, 0.139);
      tubo(crema, 0.034, 0.435, 1.256);
      tubo('#194c72', 0.57, 0.498, 0.217);
      tubo(dorado, 0.718, 0.613, 0.153);
      tubo(tinta, 0.806, 0.506, 0.053);
      tubo('#48c2cc', 0.842, 0.389, 0.036);
      tubo(dorado, -0.424, 0.456, 0.082);
      p(blanco, 0.746, 1.305, 0.129, 0.126, 0.069, 0.069, b);
      break;
    }
    case 'la-gomera': {
      p(miel, 0, 0.45, 0, 0.237, 0.814, 0.247, punta, 0, 0, -0.103);
      for (let i = 0; i < 6; i++) {
        const a = (PI * i) / 3;
        p(
          '#773429',
          0.162 * sin(a),
          0.183,
          0.162 * cos(a),
          0.154,
          0.497,
          0.176,
          punta,
          sin(a + PI / 2) * -0.961,
          0,
          sin(a) * 0.783,
        );
        p(miel, 0.213 * sin(a), 0.593, 0.213 * cos(a), 0.132, 0.693, 0.136, punta, cos(a) * 0.885, 0, -sin(a) * 0.811);
        const y = 0.926 + 0.227 * sin(a + 0.28);
        p(i % 2 ? '#2a7660' : '#448745', 0.454 * sin(a), y, 0.406 * cos(a), 0.764, 0.662, 0.648, ovo, 0.2, a * 0.51);
        for (let j = 0; j < 4; j++) {
          const u = a + (j - 2) * 0.199;
          p(
            ['#61a442', '#85bd4d', '#d5d950', '#53964c'][j],
            0.749 * sin(u),
            y + 0.123 * sin(i + 3 * j),
            0.692 * cos(u),
            0.189,
            0.109,
            0.264,
            b,
            0.346,
            u,
            0.317,
          );
        }
      }
      p('#95b546', 0, 1.284, 0, 0.911, 0.514, 0.773, ovo);
      p('#b5d250', 0.187, 1.412, 0.048, 0.577, 0.352, 0.521, b);
      // Las dos notas talladas sobre el fruto.
      for (let i = 0; i < 2; i++) {
        const x = -0.239 + i * 0.316,
          y = 1.074 + 0.128 * i;
        p(dorado, x + 0.076, y + 0.197, 0.749, 0.057, 0.439, 0.059);
        p('#ffbe3c', x, y, 0.749, 0.231, 0.169, 0.138, ovo, 0, 0, 0.376);
      }
      p(dorado, -0.011, 1.577, 0.749, 0.394, 0.097, 0.057, undefined, 0, 0, 0.365);
      break;
    }

    case 'gran-canaria': {
      const cafe = '#97492b';
      p(crema, -0.147, 0.639, 0.018, 1.127, 0.731, 0.614, ovo);
      p('#dc853a', -0.326, 0.693, -0.06, 0.573, 0.627, 0.547, ovo);
      p(blanco, -0.648, 0.884, 0, 0.457, 0.267, 0.191, b, 0, 0, -0.839);
      for (const s of [-1, 1]) {
        for (const lado of [-1, 1]) {
          const x = -0.145 + lado * 0.327;
          p(lado === s ? lino : cafe, x, 0.335, s * 0.166, 0.181, 0.573, 0.159, cilindro, 0, 0, 0.045 * s);
          p('#372331', x + 0.014, 0.102, s * 0.166, 0.191, 0.167, 0.171, cilindro);
        }
      }
      p(cafe, 0.311, 0.931, 0.03, 0.472, 0.743, 0.483, ovo, 0, 0, -0.294);
      p('#d34731', 0.271, 0.827, 0.052, 0.508, 0.139, 0.545, cilindro, 0, 0, -0.337);
      p(dorado, 0.328, 0.724, 0.309, 0.173, 0.221, 0.177, punta);
      p(lino, 0.465, 1.202, 0.037, 0.613, 0.581, 0.574, ovo, 0, 0, -0.368);
      p(crema, 0.683, 1.139, 0.074, 0.452, 0.347, 0.391, ovo, 0, 0, -0.367);
      p('#7d3b2e', 0.834, 1.126, 0.076, 0.172, 0.137, 0.267, b);
      p(crema, 0.758, 0.992, 0.076, 0.143, 0.279, 0.206, punta, 0, 0, 3.346);
      for (const s of [-1, 1]) {
        p(cafe, 0.274, 1.263, s * 0.317, 0.327, 0.153, 0.177, b, 0, -0.674 * s, 0.413);
        p(tinta, 0.601, 1.296, 0.036 + s * 0.229, 0.127, 0.144, 0.078, ovo);
        p(blanco, 0.623, 1.327, 0.037 + s * 0.264, 0.042, 0.049, 0.021, b);
        for (let i = 0; i < 6; i++) {
          const a = 0.307 * i;
          const d = 0.168 - 0.017 * i;
          p(
            i < 2 ? miel : '#452c31',
            0.374 - 0.391 * (1 - cos(a)),
            1.408 + 0.324 * sin(a),
            0.183 * s,
            d,
            d * 1.215,
            d,
            ovo,
            0,
            0,
            a,
          );
        }
      }
      break;
    }
    case 'fuerteventura': {
      // Una rueda entera. La pleita deja el dibujo en la corteza.
      p(miel, 0, 0.097, 0, 1.824, 0.151, 1.824, cilindro);
      p('#894133', 0, 0.227, 0, 1.68, 0.169, 1.68, cilindro);
      p('#ffb537', 0, 0.482, 0, 1.598, 0.543, 1.598, cilindro);
      p('#f79b1a', 0, 0.773, 0, 1.614, 0.082, 1.614, cilindro);
      p('#ffde82', 0, 0.824, 0, 1.486, 0.041, 1.486, cilindro);
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12;
        for (const s of [-1, 1])
          p(
            '#b45b18',
            0.791 * sin(a),
            0.498 + 0.092 * s,
            0.791 * cos(a),
            0.067,
            0.181,
            0.067,
            undefined,
            0,
            a,
            s * 0.521 * cos(a),
          );
        if (i % 2) continue;
        p('#ed9933', 0.482 * sin(a), 0.849, 0.482 * cos(a), 0.073, 0.022, 0.359, undefined, 0, a);
      }
      p('#923927', 0, 0.863, 0, 0.554, 0.061, 0.554, cilindro);
      p('#ffd970', 0, 0.914, 0, 0.407, 0.074, 0.407, punta);
      for (let i = 0; i < 3; i++) p(cobre, 0.419 + i * 0.139, 0.198, 0.776 - i * 0.08, 0.257, 0.244, 0.261, ovo);
      break;
    }
    case 'lanzarote': {
      p('#1f8985', 0, 0.479, 0, 1.296, 0.946, 1.264, ovo);
      p('#4ad9ce', 0, 0.503, 0, 1.231, 0.632, 1.214, cilindro);
      p('#d4fff0', 0, 0.947, 0, 0.734, 0.449, 0.743, punta);
      p('#35a7ba', 0, 1.136, 0, 0.419, 0.319, 0.419, cilindro);
      p('#89e5e9', 0, 1.292, 0, 0.637, 0.159, 0.637, cilindro);
      p('#a1502c', 0, 1.447, 0, 0.406, 0.175, 0.406, cilindro);
      p(miel, 0, 1.549, 0, 0.477, 0.076, 0.477, cilindro);
      p(dorado, 0, 0.216, 0, 1.302, 0.122, 1.302, cilindro);
      p('#f6fff4', 0.29, 0.551, 0.517, 0.142, 0.433, 0.135, ovo, 0, 0, 0.291);
      p('#ee7037', -0.287, 0.691, 0.55, 0.457, 0.471, 0.229, ovo);
      p('#ffe06b', -0.287, 0.691, 0.644, 0.311, 0.323, 0.124, ovo);
      p(blanco, 0.179, 0.743, 0.539, 0.137, 0.122, 0.121, b);
      break;
    }
    case 'la-graciosa': {
      p(mar, 0, 0.228, 0, 1.871, 0.463, 0.789, ovo);
      p('#63baba', 0, 0.294, 0, 2.117, 0.236, 1.248, b);
      for (let i = -4; i <= 4; i++) {
        const x = i * 0.196,
          r = (i * i) / 16;
        const w = 0.874 - 0.63 * r,
          y = 0.31 + 0.186 * r;
        p(i % 2 ? '#1965a2' : '#18609d', x, y, 0, 0.209, 0.391, w);
        p(blanco, x, y + 0.201, 0, 0.202, 0.187, w);
        p('#7d3a29', x, y + 0.271, 0, 0.205, 0.075, w * 0.783);
        for (const s of [-1, 1]) p('#ff7536', x, y + 0.342, s * 0.452 * w, 0.223, 0.118, 0.074, undefined, 0, 0, x * 0.31);
        if (i % 3 === 0) p(dorado, x, y + 0.346, 0, 0.128, 0.045, w * 0.923);
      }
      p(miel, -0.248, 1.109, 0, 0.069, 1.211, 0.069, cilindro);
      p(crema, 0.136, 1.09, 0, 1, 1.146, 0.089, punta, 0, 0, 0.348);
      p(cobre, -0.054, 1.633, 0.019, 0.405, 0.198, 0.073, b);
      break;
    }
  }
  reunir(g, false);
  for (const geo of [cilindro, ovo, punta, aro]) geo.dispose();
  return g;
}
