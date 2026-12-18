import * as T from 'three';
import type { Taller } from '../maqueta';
import { pintarOceano } from '../horizonte';
import { terreno } from './terreno';
import { ejeSendero } from './sendero-plano';
import { rebajarMaceta } from './maceta-plano';

/** Altura natural antes de encajar el sendero. Dos ensenadas flanquean el
 * antiguo embarcadero. Los salientes cortos son coladas, no playas de arena. */
export function cotaGolfo(x: number, z: number) {
  const diente = 0.75 * Math.sin(2.4 * x) + 1.1 * Math.sin(x * 0.93);
  const orilla = x < -62 ? 7 + 4 * Math.sin(x * 0.31) : x > 89 ? 16 + 4 * Math.sin(0.65 * x)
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
  const roca = 0.21 + colada + falda + pared * (0.63 + 0.15 * surco);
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
  // Siluetas de Salmor hacia el nordeste.
  for (const [x, z, h, ancho] of [[108, -29, 6, 6.4], [101, -32, 3.2, 3.8]]) {
    for (let i = 0; i < 17; i++) {
      const u = azar() - 0.48;
      roca(x + ancho * u, -0.74, z + azar() * 2, 1.36 + azar(), h * (1.1 - u * u * 2) * (0.89 + 0.18 * azar()), 1.9);
    }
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
  return { altura, lava };
}

/** El escarpe de El Golfo se cierra en arco y una hilera de nubes
 * desborda la crestería. Los extremos enlazan con el océano. */
export function horizonteGolfo() {
  const cielo = document.createElement('canvas');
  cielo.width = 1536;
  cielo.height = 448;
  const c = cielo.getContext('2d')!;
  pintarOceano(c);
  const cima = (x: number) => 350 - 202 * Math.max(0, Math.sin(Math.PI * (x - 110) / 1320)) ** 0.48
    + 7 * Math.sin(x / 47) + 3 * Math.sin(x / 12);
  for (let x = 110; x < 1420; x += 16) {
    const y = cima(x);
    c.fillStyle = x % 48 === 14 ? '#847789' : '#817685';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 16, cima(x + 16));
    c.lineTo(x + 34, 366);
    c.lineTo(x - 24, 366);
    c.fill();
    c.fillStyle = '#6e696c84';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 6, (y + 388) / 2);
    c.lineTo(x - 25, 352);
    c.lineTo(x - 42, 352);
    c.fill();
    c.fillStyle = '#647b72';
    c.fillRect(x, 311 + 7 * Math.sin(x * 0.06) + 0.1 * Math.abs(x - 725), 17, 51);
  }
  c.fillStyle = '#fff6e2a8';
  for (let i = 0; i < 29; i++) {
    const x = 315 + 34 * i;
    c.beginPath();
    c.ellipse(x, cima(x) + 5 * Math.sin(i * 0.74), 39 + 9 * Math.sin(i), 14 + 7 * Math.sin(1.87 * i), 0, 0, 2 * Math.PI);
    c.fill();
  }
  const mapa = new T.CanvasTexture(cielo);
  mapa.colorSpace = T.SRGBColorSpace;
  return mapa;
}
