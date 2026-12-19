import * as T from 'three';
import type { Taller } from '../maqueta';
import { pintarOceano } from '../horizonte';
import { terreno } from './terreno';
import { ejeSendero } from './sendero-plano';
import { lomoSalmor } from './roques';
import { rebajarMaceta } from './maceta-plano';

/** Hacia Salmor la entrada del mar se estrecha entre las dos puntas.
 * La costa de lava vuelve a abrirse en el camino de El Cantadal. */
function puntaSalmor(x: number) {
  if (x < 97) return 2.45 + 2.194 * (97 - x);
  if (x < 105) return 2.45 + .405 * (x - 97);
  if (x < 111) return 5.69 - 1.074 * (x - 105);
  if (x < 119) return -.754 + .44 * (x - 111);
  return 2.766 - 1.49 * (x - 119) - 3.03 * Math.sin(.993 * (x - 119));
}

/** Altura natural antes de encajar el sendero. Dos ensenadas flanquean el
 * antiguo embarcadero. Los salientes cortos son coladas, no playas de arena. */
export function cotaGolfo(x: number, z: number) {
  const diente = 0.75 * Math.sin(2.4 * x) + 1.1 * Math.sin(x * 0.93);
  const orilla = x < -62 ? 7 + 4 * Math.sin(x * 0.31) : x > 89 ? puntaSalmor(x)
    : x > 54 ? Math.min(20, 0.93 * (x - 55)) : 0.25 + 2.4 * Math.sin(0.3 * x);
  // El perfil se adelanta en las puntas, se retira en las calas y
  // cae a plomo cuando se acaba la colada.
  const camino = x >= -62 && x <= 20 ? ejeSendero(x) : null;
  const punta = camino ? 2 * Math.cos(x * 0.53 - 0.3) + Math.cos(x * 1.16) : 0;
  const borde = z - (camino ? camino.z - 5.3 + punta : orilla) - diente;
  const colada = 0.31 * Math.sin(0.84 * x + 0.37 * z) + 0.19 * Math.cos(1.63 * z - 0.8 * x);
  const falda = Math.max(0, z - 11 - 0.1 * x) * 0.067;
  const surco = Math.sin(0.39 * x + 0.16 * z) + 0.57 * Math.sin(x * 0.91);
  const pared = Math.max(0, z - 43 + 0.043 * x + 1.2 * surco);
  // El piedemonte enlaza con la pared pintada. A distancia predominan
  // los lomos anchos sobre los dientes pequeños de la orilla.
  const lomo = Math.sin(0.106 * x + 0.041 * z) + 0.35 * Math.cos(0.177 * x);
  const roca = 0.21 + colada + falda + pared * (0.367 + 0.069 * lomo + 0.024 * surco);
  if (!camino) return Math.min(0.5 + 0.98 * borde, roca);
  const cota = Math.max(0, 1 - Math.abs(z - camino.z) / 18) * (camino.y - 0.29);
  return Math.max(-4.3, Math.min(0.4 + 2.4 * borde, roca + cota));
}

export function armarGolfo(t: Taller) {
  const { pieza, azar, formas: { esfera, poste } } = t;
  const lava = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const altura = terreno(t, 'frontera', [-121, -17, 120, 71], cotaGolfo, lava, 1.32,
    (x, y, z) => {
      const colada = Math.sin(x * 0.23 + Math.sin(z * 0.51)) + 0.42 * Math.sin(0.27 * z);
      const color = y > 3
        ? new T.Color(colada < -0.5 ? '#806360' : colada > 0.5 ? '#69715a' : '#66545a')
        : new T.Color(colada < -0.5 ? '#664d48' : colada > 0.5 ? '#4d4448' : '#474048');
      return color.multiplyScalar((0.79 + 0.43 * azar()) * (y < -0.2 ? 0.67 : 1));
    }, (x, z, y) => {
      // La escalera se apoya en el muelle. La colada se queda a su pie
      // para que la interpolación del terreno no invada los dos laterales.
      if (x > 77 && x < 84 && z > 7 && z < 13.5) return Math.min(y, 0.3);
      return rebajarMaceta(x, z, y);
    });

  // Bolos y crestas de lava oscura a los lados del muelle. Bajo la casa,
  // un espolón estrecho que asoma por ambos extremos.
  const roca = (x: number, y: number, z: number, a: number, h: number, d: number) => {
    const color = ['#393741', '#413b40', '#4b4243', '#5a4a49'][Math.floor(4 * azar())];
    const rx = 0.14 * azar(), ry = 0.35 * azar(), rz = -0.2 * azar();
    // Abrigo de la falúa. También hay que librar los extremos de los bolos.
    if (x + a > 77.5 && x - a < 82.4 && z - d < -2.87) return;
    pieza(esfera, color, x, y, z, a, h, d, rx, ry, rz);
  };
  for (let i = 0; i < 180; i++) {
    const x = 70 + 23 * azar(), z = -4.7 + 22 * azar();
    const centro = z < 11 ? 81 : 82, radio = z < 10 ? 6.5 : 4.3;
    if (Math.abs(x - centro) > radio + 1.5 * Math.sin(3 * z)) continue;
    const r = 0.45 + 1.1 * azar();
    roca(x, -0.91, z, r, 0.49 + 0.65 * azar(), r * 1.31);
  }
  for (let i = 0; i < 470; i++) {
    const x = -102 + 212 * azar(), z = -9 + 24 * azar(), y = altura(x, z);
    if (y < -2.35 || y > -0.12 || (x > -91 && x < -68 && z > -5 && z < 12)) continue;
    const r = 0.43 + 1.05 * azar();
    roca(x, y - 0.07, z, r, 0.39 + 0.36 * azar(), 0.85 * r);
  }
  for (let i = 0; i < 250; i++) {
    const x = -100 + 205 * azar(), z = 14 + 31 * azar(), y = altura(x, z);
    if (y < 0.52 || (x > 53 && z < 26) || (x < -60 && z < 25)) continue;
    const r = 0.37 + 0.52 * azar();
    pieza(esfera, i % 2 ? '#7a813f' : '#9d994f', x, y + 0.07, z, r, r * 0.58, r * 0.8);
    if (i % 5) continue;
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4, h = 0.35 + (k === 0 ? 1 : azar());
      pieza(poste, k % 2 ? '#679457' : '#748a4b', x + 0.21 * Math.cos(a), y + h * 0.4,
        z + 0.21 * Math.sin(a), 0.15, h, 0.16);
    }
  }
  lomoSalmor(t, lava, cotaGolfo);
  return { altura, lava };
}

/** El escarpe de El Golfo se cierra en arco sobre el valle. Fotografía
 * y mapas sirven de referencia visual. El lienzo se pinta una vez, con
 * la misma semilla desde Las Puntas y desde La Maceta. */
export function horizonteGolfo() {
  const cielo = document.createElement('canvas');
  cielo.width = 1536;
  cielo.height = 448;
  const c = cielo.getContext('2d')!;
  pintarOceano(c);
  let semilla = 1457;
  const azar = () => (semilla = Math.imul(1664525, semilla) + 1013904223 >>> 0) / 4294967296;
  const { sin, cos, max } = Math;
  const cima = (x: number) => 347 - 206 * max(0, sin(Math.PI * (x - 81) / 1380)) ** 0.53
    + 9 * sin(x / 54) + 5.8 * cos(x / 22) + 3 * sin(x * 0.18) + 1.53 * cos(x * 0.74);
  const base = (x: number) => 342 - 52 * max(0, sin(Math.PI * (x - 110) / 1330)) ** 0.63
    + 5.21 * cos(x / 32) + 2.45 * sin(x / 17);
  function plano(tono: string, ...p: number[]) {
    c.fillStyle = tono;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fill();
  }
  c.save();
  c.beginPath();
  c.moveTo(81, 347);
  for (let i = 83; i < 1459; i += 3) c.lineTo(i, cima(i));
  c.lineTo(1461, 347);
  c.lineTo(1449, 349);
  c.lineTo(1244, 385);
  c.lineTo(305, 385);
  c.lineTo(96, 349);
  c.closePath();
  c.clip();
  const bruma = c.createLinearGradient(0, 123, 0, 363);
  bruma.addColorStop(0, '#797c74');
  bruma.addColorStop(0.42, '#857276');
  bruma.addColorStop(0.78, '#977c76');
  bruma.addColorStop(1, '#7f838b');
  c.fillStyle = bruma;
  c.fillRect(0, 87, cielo.width, 316);
  // Estratos rojizos y gradas de roca. Los barrancos abren un abanico
  // en la base de las paredes, con una cara a la sombra en cada arista.
  for (let j = 0; j < 17; j++) {
    const color = j % 3 === 1 ? '#c28a685e' : '#6a58603c';
    const h = 132 + j * 11.84;
    for (let x = 70; x < 1461; x += 68) {
      const nivel = (u: number) => h + 14 * sin(u / 135 + 0.28 * j) + 2 * cos(u / 33);
      plano(color, x, nivel(x), x + 68, nivel(x + 68), x + 68, nivel(x + 68) + azar() * 8, x, nivel(x) + 3);
    }
  }
  for (let x = 99; x < 1455; x += 15 + azar() * 32) {
    const y = cima(x) - 6, z = base(x) + 5 + 13 * sin(x / 37.5);
    const u = x + sin(x * 0.32) * 11 + 31 * cos(x * 0.036) + 22 * cos(x * 0.0062);
    const v = (u + x) * 0.5 + 13 * (azar() - 0.5), w = (y + z) / 2;
    const luz = 15 + azar() * 24;
    plano('#55476364', x, y, v, w, u, z, u - 53, z + 4, v - 21, w - 3, x - 13, y);
    plano('#614d5d54', x - 6, y, v - 11, w + 9, u - 27, z, u - 8, z, v - 4, w);
    plano('#e7c59245', x, y, x + luz, y, v + luz * 0.43, w + 5, u + luz, z, u, z, v, w);
    const bosque = w + azar() * 7 - 17 * sin(x * 0.116);
    plano('#778a5e78', x - luz, y - 9, x + luz, y - 15, v + 16, bosque - 11, v, bosque + 7, v - 4, bosque - 6, x - 13, y + 22);
    for (let j = 0; j < 16; j++) {
      const f = azar(), a = x + f * (u - x) + (azar() - 0.5) * 28, b = y + f * (z - y);
      plano(j % 4 ? '#dccfa647' : '#543c4766', a, b, a + 1.5, b + azar() * 7, a + 5 + azar() * 8, b - 1.5);
      if (f < 0.51) plano('#788056c5', a - 5, b - 12, a + 6, b - 6, a + 3, b, a - 6, b - 2);
    }
  }
  // Piedemonte. Conos de derrubios, terrazas de cultivo y caseríos.
  for (let x = 40; x < 1480; x += 12 + Math.round(azar() * 36)) {
    const y = base(x) + 8 - azar() * 33;
    plano('#756c69', x - 65, 400, x, y, x + 69, 400);
    plano(x % 3 ? '#898563' : '#9d9067', x, y, x + 69, 400, x - 30 + azar() * 45, 400);
  }
  for (let j = 0; j < 9; j++) {
    for (let x = 73 + azar() * 16; x < 1463; x += 14 + azar() * 12) {
      const y = base(x) + 7 + j * 9 + azar() * 5;
      const gris = ['#867469', '#807d58', '#7b815d', '#a28e67', '#a29d71'][Math.floor(azar() * 5)];
      plano(gris, x, y, x + 23, y + 1, x + 26, y + 8, x - 3, y + 10);
      c.fillStyle = '#65576789';
      c.fillRect(x - 1, y + 8, 24, 1.3);
      if (azar() < 0.61) {
        c.fillStyle = '#565d48ae';
        for (let i = 0; i < 7; i++) c.fillRect(x + i * 2.85, y + 6 - azar() * 1.67, 2.17, 1.3);
      }
      if (j === 1 && azar() > 0.68) {
        for (let i = 0; i < 5; i++) {
          const a = x + azar() * 28, b = y - azar() * 8;
          c.fillStyle = i % 2 ? '#f5daa8' : '#fff1db';
          c.fillRect(a, b, 4.3, 3.2);
          c.fillStyle = '#b5694f';
          c.fillRect(a, b - 1, 4.3, 1.4);
        }
      }
    }
  }
  c.fillStyle = '#b7b6cc2f';
  c.fillRect(0, 60, 1536, 355);
  c.restore();
  // Los alisios vierten jirones de nube sobre el borde de la cumbre.
  for (let i = 0; i < 84; i++) {
    const x = 235 + 12.57 * i;
    const y = cima(x) - 5 + 13 * sin(x * 0.031) + azar() * 10;
    if (sin(x / 73) < -0.78) continue;
    const r = 15 + azar() * 37;
    const tono = c.createRadialGradient(0, 0, 0.11, 0, 0, 1);
    tono.addColorStop(0, i % 3 ? '#fffaeeaf' : '#dee9faaf');
    tono.addColorStop(0.69, '#fff5e396');
    tono.addColorStop(1, '#fff6e200');
    c.save();
    c.translate(x, y);
    c.scale(r, r * (0.25 + 0.28 * azar()));
    c.fillStyle = tono;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  const mapa = new T.CanvasTexture(cielo);
  mapa.colorSpace = T.SRGBColorSpace;
  return mapa;
}
