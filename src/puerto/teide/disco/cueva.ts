import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin } = Math;

/** El borde de la mesa es el corte de una galería basáltica. En el
 * norte hay columnas altas y en primer término apenas asoman las puntas. */
export function cueva(sala: number) {
  const marco = new T.Group();
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const pilar = new T.CylinderGeometry(0.445, 0.536, 1, 6);
  const hueco = new T.CylinderGeometry(0.453, 0.502, 1, 12);
  const paleta = [
    ['#423954', '#403343', '#3c4353', '#253851', '#504858', '#514659'],
    ['#213039', '#303f44', '#193944', '#384745', '#363a3e', '#433147'],
    ['#37192b', '#2d1f39', '#542438', '#531829', '#421f37', '#672f32'],
  ][sala];
  const lava = sala === 2,
    musgo = sala === 1;
  let semilla = 74192;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const piedra = () => paleta[Math.floor(azar() * paleta.length)];
  function basalto(x: number, z: number, r: number, y: number, a: number) {
    const f = piedra();
    p(f, x, (y - 1.11) * 0.5, z, r, y + 1.11, r, pilar, 0, a);
    p(piedra(), x, y + 0.061, z, r * 0.839, 0.155, r * 0.846, pilar, 0, a);
    if (y > 0.32 && azar() > 0.67) {
      const c = lava ? '#d94420' : musgo ? '#446437' : '#6d5064';
      p(c, x, y - 0.109, z, r * 0.962, 0.063, r * 0.963, pilar, 0, a);
      for (let i = 0; i < 4; i++) {
        const t = azar() * PI * 2,
          d = azar() * 0.41 * r;
        p(i % 2 ? piedra() : c, x + d * cos(t), y + 0.136, z + d * sin(t), 0.19, 0.124, 0.223, bola, t, a, 0.241);
      }
    }
  }
  for (let fila = 0; fila < 3; fila++) {
    for (let i = 0; i <= 26; i++) {
      const x = -5.821 + i * 0.906 + fila * 0.229;
      const r = 0.673 + azar() * 0.794,
        y = 0.137 + 1.517 * azar() + fila * 1.521;
      basalto(x, -1.67 - fila * 0.6 - 0.511 * azar(), r, y, i * 0.087);
      basalto(x, 9.74 + fila * 0.57 + 0.514 * azar(), r, 0.411 * azar() - 0.278 + fila * 0.716, i * 0.113);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const x = 6 + s * (7.755 + 0.761 * fila + 0.428 * azar());
        const z = -2.73 + i * 0.878;
        basalto(x, z, 1.076 + azar() * 0.612, 0.37 + 0.971 * azar() + fila * 1.221, i * 0.112);
      }
  }
  // Cristales, helechos o grietas al rojo. El centro queda libre para el disco.
  for (let i = 0; i < 105; i++) {
    const t = PI * 2 * azar(),
      u = 1 / Math.max(Math.abs(cos(t)), Math.abs(sin(t)));
    const x = 6 + cos(t) * u * (6.814 + 0.716 * azar()),
      z = 4 + sin(t) * u * (4.71 + 0.782 * azar());
    const r = 0.231 + azar() * 0.68;
    p(piedra(), x, -0.278, z, r, r * 0.733, r, bola, i, i, 0.31);
    if (i % 3 === 0) {
      for (let j = 0; j < 4; j++) {
        const b = t + j * 1.867;
        const c = lava
          ? ['#aa3620', '#f25620', '#9d3232']
          : musgo
            ? ['#458244', '#629c38', '#88b84d']
            : ['#58aeb3', '#3479a1', '#92d9c5'];
        p(
          c[j % 3],
          x + 0.105 * sin(b),
          -0.106,
          z + 0.136 * cos(b),
          0.091 + azar() * 0.142,
          0.189 + azar() * 0.65,
          0.179,
          bola,
          0.483 * cos(b),
          b,
          0.58 * sin(b),
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    if (musgo) {
      // Raíces y copas agrupadas como en una pequeña gruta bajo el monte.
      const x = 6 + s * 6.163;
      for (let i = 0; i < 9; i++) {
        const a = i / 8;
        p(
          '#613738',
          x + s * 0.736 * sin(a * 3.1),
          -0.28 + a * 3.491,
          -1.434,
          0.597 - a * 0.284,
          0.66,
          0.481,
          hueco,
          0.016,
          0,
          s * (a - 0.5) * 0.995,
        );
      }
      for (let k = 0; k < 19; k++) {
        const a = 2.411 * k,
          r = azar() * 1.8;
        p(
          ['#346348', '#56964b', '#325d54', '#7eac45'][k % 4],
          x + cos(a) * r,
          3.535 + 0.614 * sin(a),
          -1.618 + sin(a) * r,
          1.738,
          1.403,
          1.714,
          bola,
          0.128,
          a,
          0.345,
        );
      }
      for (let i = 0; i < 11; i++) {
        const f = 6 + (0.915 + 0.411 * i) * s;
        p('#2d4934', f, 2.095 + 0.722 * azar(), -2.117, 0.115, 0.876 + 1.773 * azar(), 0.057, hueco, 0.086, 0.128, s * 0.235);
      }
    } else {
      const x = 6 + s * 4.022,
        z = -1.876;
      // Un par de hornacinas con luz de aceite.
      p('#422743', x, 0.849, z, 1.147, 2.977, 1.128, pilar);
      for (const y of [0.775, 1.623, 2.218]) {
        p('#9d5336', x, y, z, 1.283, 0.174, 1.261, pilar);
        p('#e5983e', x, y + 0.095, z, 1.27, 0.048, 1.289, pilar);
      }
      p('#e47622', x, 1.194, z + 0.498, 0.427, 0.622, 0.211, bola);
      p('#ffcd45', x, 1.163, z + 0.583, 0.264, 0.51, 0.15, bola);
      p('#fff4aa', x, 1.149, z + 0.639, 0.114, 0.308, 0.085, bola);
    }
  }
  reunir(marco, false);
  pilar.dispose();
  hueco.dispose();
  return marco;
}
