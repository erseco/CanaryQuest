import * as T from 'three';
import type { Taller, Sitio } from '../maqueta';
import type { Motivo } from '../sitios/teror-plano';
import { TEROR } from '../../data/dialogos';

export interface Frente {
  d(
    forma: T.BufferGeometry,
    color: string,
    u: number,
    y: number,
    v: number,
    ancho: number,
    alto: number,
    fondo: number,
    rx?: number,
    rz?: number,
  ): void;
  luz(u: number, y: number, v: number, ancho: number, alto: number, fondo?: number): void;
}

export interface Manzana {
  frente(x: number, z: number, giro: number): Frente;
  tejado(x: number, y: number, z: number, w: number, d: number, alto: number, hastial?: string): void;
  tenido(base: T.MeshStandardMaterial, color: string): T.MeshStandardMaterial;
  farolPared(p: Frente, u: number, y: number): void;
  hitos: NonNullable<Sitio['hitos']>;
}

const piedra = '#798388',
  borde = '#ece0c7',
  hierro = '#294043',
  nogal = '#72442b',
  pino = '#ac6740',
  vidrio = '#49706d';
const laton = '#f3bd51',
  tinta = '#2c2324',
  hueso = '#ffefc9';
const flor = ['#ea3940', '#ce335b', '#fa7458'];

/** Fachadas hacia el empedrado. La normal de cada paño apunta a la calle.
 * La proyección de la bocacalle conserva la esquina de los Patronos. */
export function calleReal(t: Taller, { frente, tejado, tenido, farolPared, hitos }: Manzana) {
  const { caja, esfera, poste } = t.formas;
  const { cal, adoquin } = t.materiales;
  const moldura = new T.TorusGeometry(0.5, 0.074, 4, 10);
  const concha = new T.CylinderGeometry(0.5, 0.5, 1, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  const boleado = new T.CylinderGeometry(0.51, 0.42, 1, 6);
  const hoja = new T.IcosahedronGeometry(0.5, 0);
  const lados = [-1, 1];
  const fachadas: T.Mesh[] = [];
  function solar(motivo: Motivo | 'obrador', x0: number, x1: number, linea: number, alto: number, color: string, sur = false) {
    const ancho = x1 - x0,
      fondo = sur ? 5.8 : linea - 3.013;
    const x = (x0 + x1) / 2,
      z = linea + ((sur ? 1 : -1) * fondo) / 2;
    const muro = t.superficie(caja, tenido(cal, color), x, alto / 2, z, ancho - 0.014, alto, fondo, 2.4);
    if (motivo === 'obrador') fachadas.push(muro);
    else {
      const { nombre } = TEROR[motivo],
        h = hitos.find(h => h.nombre === nombre);
      if (h) h.superficies.push(muro);
      else hitos.push({ nombre, superficies: [muro] });
    }
    const p = frente(x, linea, sur ? Math.PI : 0);
    if (!sur) tejado(x, alto, z, ancho + 0.187, fondo + 0.257, 1.228, motivo === 'patronos' ? color : undefined);
    else {
      t.pieza(caja, borde, x, alto + 0.071, z, ancho + 0.073, 0.15, fondo + 0.16);
      for (const s of lados) {
        t.pieza(caja, color, x, alto + 0.33, z + s * (fondo / 2 - 0.078), ancho, 0.395, 0.153);
        t.pieza(caja, color, x + s * (ancho / 2 - 0.063), alto + 0.33, z, 0.127, 0.395, fondo);
      }
    }
    p.d(caja, piedra, 0, 0.196, 0.035, ancho, 0.392, 0.088);
    p.d(caja, borde, 0, 0.428, 0.071, ancho, 0.072, 0.113);
    p.d(caja, borde, 0, alto - 0.133, 0.094, ancho, 0.17, 0.211);
    for (const s of lados) {
      p.d(caja, sur ? borde : piedra, s * (ancho / 2 - 0.16), alto / 2, 0.016, 0.231, alto, 0.111);
      if (!sur)
        for (let i = 1; i < alto - 0.31; i += 0.638)
          p.d(caja, '#939692', s * (ancho / 2 - 0.207), i, 0.028, 0.366, 0.282, 0.112);
    }
    return p;
  }
  function porton(p: Frente, u: number, w: number, alto: number, carp: string) {
    p.d(caja, piedra, u, alto / 2, 0.061, w + 0.363, alto + 0.165, 0.122);
    p.d(caja, tinta, u, alto * 0.5, 0.129, w, alto - 0.096, 0.057);
    p.d(caja, borde, u, alto + 0.124, 0.092, w + 0.541, 0.122, 0.211);
    for (const s of lados) {
      p.d(caja, carp, u + s * w * 0.25, alto / 2, 0.157, w * 0.471, alto - 0.148, 0.053);
      for (const h of [0.261, 0.724]) {
        p.d(caja, tinta, u + s * w * 0.25, h * alto, 0.189, w * 0.362, alto * 0.38, 0.026);
        p.d(caja, carp, u + s * w * 0.25, h * alto, 0.203, w * 0.288, alto * 0.337, 0.034);
      }
      p.d(esfera, laton, u + s * 0.092, 1.084, 0.238, 0.049, 0.049, 0.044);
    }
  }
  function ventana(p: Frente, u: number, y: number, ancho: number, alto: number, carp: string, piedraClara = false) {
    const marco = piedraClara ? borde : piedra;
    p.d(caja, marco, u, y, 0.051, ancho + 0.257, alto + 0.218, 0.137);
    p.d(caja, carp, u, y, 0.141, ancho, alto, 0.101);
    p.luz(u, y + 0.118, 0.196, ancho - 0.155, alto - 0.444);
    p.d(caja, carp, u, y, 0.244, 0.054, alto, 0.055);
    p.d(caja, carp, u, y + 0.208, 0.244, ancho, 0.061, 0.055);
    p.d(caja, marco, u, y - alto / 2 - 0.09, 0.147, ancho + 0.342, 0.139, 0.294);
  }
  function macetero(p: Frente, u: number, y: number, v: number, n: number) {
    p.d(caja, '#ad4e34', u, y, v, 0.645, 0.163, 0.178);
    p.d(caja, '#f08d5b', u, y + 0.083, v, 0.688, 0.053, 0.204);
    for (let i = 0; i < 5; i++) {
      const a = 1.711 * i + n;
      p.d(
        hoja,
        i % 2 ? '#467432' : '#5a953d',
        u + 0.126 * (i - 2),
        y + 0.151 + 0.054 * Math.sin(a),
        v + 0.021,
        0.213,
        0.222,
        0.21,
        0.23,
        a,
      );
      p.d(
        hoja,
        flor[(i + n) % 3],
        u + 0.135 * (i - 2),
        y + 0.21 + 0.084 * Math.cos(a + 0.513),
        v + 0.096,
        0.142,
        0.144,
        0.123,
        0.42,
        a,
      );
    }
  }
  // Zapatas en ménsula y tablero calado bajo los balaustres de tea.
  function tribuna(p: Frente, w: number, y: number, carp: string, cuartos = 3) {
    const cuerpo = w / cuartos;
    p.d(caja, carp, 0, y, 0.518, w + 0.228, 0.161, 1.023);
    p.d(caja, carp, 0, y + 0.254, 0.966, w, 0.406, 0.103);
    p.d(caja, carp, 0, y + 0.887, 0.959, w + 0.113, 0.101, 0.121);
    for (let i = 0; i <= cuartos; i++) {
      const a = -w / 2 + i * cuerpo;
      p.d(caja, carp, a, y + 1.141, 0.963, 0.103, 2.189, 0.127);
      p.d(caja, carp, a, y - 0.179, 0.481, 0.141, 0.174, 1.144);
      p.d(caja, carp, a, y - 0.451, 0.338, 0.125, 0.129, 0.748, -0.686);
      for (const s of lados) {
        if ((!i && s < 0) || (i === cuartos && s > 0)) continue;
        p.d(caja, carp, a + 0.176 * s, y + 1.991, 0.953, 0.512, 0.094, 0.1, 0, s * 0.723);
      }
      if (i === cuartos) continue;
      p.d(caja, pino, a + cuerpo / 2, y + 0.268, 1.024, cuerpo - 0.19, 0.212, 0.025);
      p.d(caja, carp, a + cuerpo / 2, y + 0.268, 1.049, 0.139, 0.139, 0.021, 0, 0.785);
      for (let j = 1; j <= 7; j++) {
        const u = a + (cuerpo * j) / 8;
        p.d(boleado, carp, u, y + 0.653, 0.964, 0.067, 0.457, 0.065);
        p.d(hoja, pino, u, y + 0.62, 0.964, 0.139, 0.19, 0.139);
      }
    }
    for (const s of lados) {
      p.d(caja, carp, (s * w) / 2, y + 0.276, 0.529, 0.125, 0.409, 0.913);
      p.d(caja, carp, (s * w) / 2, y + 0.887, 0.529, 0.095, 0.102, 0.909);
      for (let j = 1; j < 5; j++) p.d(caja, carp, (s * w) / 2, y + 0.651, j * 0.191, 0.061, 0.445, 0.069);
    }
    p.d(caja, carp, 0, y + 2.199, 0.507, w + 0.307, 0.15, 1.159);
    p.d(caja, '#9b412f', 0, y + 2.444, 0.561, w + 0.576, 0.1, 1.455, 0.249);
    const n = Math.floor(w / 0.165);
    for (let i = 0; i <= n; i++)
      p.d(
        boleado,
        i % 3 ? '#d57c52' : '#c96b46',
        -w / 2 - 0.166 + ((w + 0.332) * i) / n,
        y + 2.498,
        0.593,
        0.147,
        1.479,
        0.122,
        Math.PI / 2 + 0.249,
      );
  }

  const patronos = solar('patronos', 12.4, 18.86, 8.943, 6.182, '#f8eaca');
  for (const u of [-2.114, 0, 2.114]) {
    ventana(patronos, u, 1.606, 0.973, 1.423, vidrio);
    ventana(patronos, u, 4.573, 0.973, 1.655, vidrio);
  }
  farolPared(patronos, 1.133, 3.257);
  const aPlaza = frente(12.4, 5.978, -Math.PI / 2);
  tribuna(aPlaza, 4.965, 3.122, nogal);
  for (const u of [-1.648, 0, 1.648]) {
    ventana(aPlaza, u, 1.398, 0.889, 1.436, nogal);
    ventana(aPlaza, u, 4.178, 0.971, 1.791, nogal);
  }
  const herreria = frente(18.86, 5.978, Math.PI / 2);
  porton(herreria, 0, 1.474, 2.818, nogal);
  for (const s of lados) {
    ventana(herreria, s * 2.013, 1.432, 0.948, 1.284, nogal);
    for (let i = 0; i < 8; i++)
      herreria.d(caja, i % 2 ? piedra : '#8a8e8a', s * 0.963, 0.204 + i * 0.357, 0.127, 0.352, 0.327, 0.276);
  }
  for (const u of [-2.013, 0, 2.013]) ventana(herreria, u, 4.662, 0.969, 1.687, nogal);
  // Dos relieves de lectura sencilla, uno con pino y otro con bandas.
  for (const s of lados) {
    const u = s * 1.028;
    herreria.d(caja, borde, u, 3.449, 0.102, 0.626, 0.682, 0.129);
    herreria.d(caja, piedra, u, 3.462, 0.185, 0.491, 0.553, 0.08);
    herreria.d(caja, piedra, u, 3.283, 0.182, 0.34, 0.34, 0.069, 0, 0.785);
    if (s < 0) {
      herreria.d(caja, borde, u, 3.391, 0.244, 0.04, 0.327, 0.041);
      for (const d of lados) herreria.d(caja, borde, u + 0.078 * d, 3.522, 0.244, 0.047, 0.318, 0.041, 0, d * 0.523);
    } else {
      for (let j = 0; j < 3; j++) herreria.d(caja, borde, u, 3.581 - 0.134 * j, 0.249, 0.372, 0.059, 0.046, 0, 0.377);
    }
  }
  const romero = solar('calle', 22.935, 27.7, 8.45, 5.856, '#e6b458');
  porton(romero, 0, 0.916, 2.347, '#30564b');
  tribuna(romero, 3.749, 2.839, '#385f52', 2);
  for (const s of lados) {
    ventana(romero, 1.405 * s, 1.391, 0.676, 1.398, '#325345');
    ventana(romero, 0.923 * s, 3.929, 0.819, 1.751, '#325345');
    macetero(romero, 0.947 * s, 3.587, 1.079, 2 + s);
  }
  const henriquez = solar('henriquez', 27.7, 34.4, 8.18, 5.953, '#fff6df');
  porton(henriquez, 0, 1.985, 2.42, '#71452c');
  for (const s of lados) ventana(henriquez, s * 2.153, 1.406, 1.129, 1.448, nogal);
  tribuna(henriquez, 5.899, 2.898, '#67402c');
  for (const u of [-1.987, 0, 1.987]) ventana(henriquez, u, 3.983, 0.964, 1.872, nogal);
  farolPared(henriquez, 1.352, 2.172);
  const tienda = solar('chorizo', 34.4, 39.3, 8.48, 5.968, '#ffecbd');
  porton(tienda, 1.249, 1.134, 2.335, '#722926');
  tienda.d(caja, nogal, -0.916, 1.296, 0.136, 2.379, 1.861, 0.277);
  tienda.d(caja, '#412122', -0.916, 1.339, 0.274, 2.148, 1.598, 0.042);
  tienda.d(caja, laton, -0.916, 2.037, 0.338, 2.094, 0.04, 0.045);
  tienda.d(caja, pino, -0.916, 0.608, 0.267, 2.271, 0.143, 0.371);
  for (let n = 0; n < 6; n++) {
    const u = -1.761 + 0.34 * n;
    tienda.d(caja, hueso, u, 1.926, 0.358, 0.027, 0.207, 0.027);
    for (let j = 0; j < 3; j++) {
      const v = 1.742 - j * 0.342;
      tienda.d(
        esfera,
        n % 3 === 2 ? '#f0c183' : j % 2 ? '#dc6142' : '#cd422d',
        u,
        v,
        0.371,
        0.095,
        0.16,
        0.098,
        0,
        0.117 * Math.sin(j + 3 * n),
      );
      tienda.d(caja, '#e7aa7c', u, v - 0.173, 0.368, 0.05, 0.077, 0.047);
    }
  }
  for (let k = 0; k < 15; k++) {
    const u = -1.983 + k * 0.282;
    const c = k % 2 ? '#f9d091' : '#b5372e';
    tienda.d(caja, c, u, 2.66, 0.594, 0.282, 0.076, 1.285, 0.327);
    tienda.d(concha, c, u, 2.46, 1.164, 0.282, 0.361, 0.056, 0, Math.PI);
  }
  for (const s of lados) ventana(tienda, s * 1.019, 4.325, 0.94, 1.664, '#8e3c2a');
  tribuna(tienda, 3.793, 3.232, '#733228', 2);
  const altos = solar('obrador', 39.3, 44, 8.975, 4.661, '#b85c41');
  for (const s of lados) {
    ventana(altos, 1.046 * s, 3.422, 0.832, 1.326, '#356558', true);
    macetero(altos, 1.046 * s, 2.814, 0.349, 3 + s);
  }
  porton(altos, -0.954, 1.064, 2.263, '#2c5546');
  // El escaparate y la espiga de la puerta señalan el obrador de Maruca.
  altos.d(caja, hueso, 0.975, 1.346, 0.113, 1.973, 1.904, 0.132);
  altos.d(caja, '#24564a', 0.975, 1.346, 0.182, 1.791, 1.738, 0.077);
  altos.d(caja, '#47242a', 0.975, 1.346, 0.224, 1.587, 1.56, 0.071);
  for (let fila = 0; fila < 3; fila++) {
    const y = 0.618 + fila * 0.502;
    altos.d(caja, pino, 0.975, y, 0.263, 1.661, 0.076, 0.217);
    for (let i = 0; i < 3; i++) {
      const u = 0.457 + i * 0.517;
      altos.d(hoja, fila === 1 ? '#df8533' : '#f6b951', u, y + 0.173, 0.293, 0.494, 0.319, 0.185);
      for (let j = -1; j <= 1; j++)
        altos.d(hoja, '#ffe4a8', u + j * 0.096, y + 0.208, 0.367, 0.045, 0.159, 0.035, 0, -0.472);
    }
  }
  altos.d(caja, nogal, 0.975, 2.337, 0.259, 2.091, 0.102, 0.45, 0.272);
  altos.d(caja, laton, -0.954, 1.747, 0.244, 0.032, 0.657, 0.036);
  for (let k = 0; k < 4; k++)
    for (const s of lados)
      altos.d(esfera, k % 2 ? laton : hueso, -0.954 + 0.067 * s, 1.579 + 0.138 * k, 0.26, 0.074, 0.207, 0.053, 0, -s * 0.651);
  farolPared(altos, -1.821, 1.903);

  // La acera de piedra. Hierros curvos enlazados en cada paño y
  // ménsulas de cantería bajo la repisa, sin tejadillo.
  function volado(p: Frente, u: number, w: number, y: number, n: number) {
    p.d(caja, piedra, u, y, 0.392, w + 0.287, 0.185, 0.887);
    p.d(caja, borde, u, y + 0.066, 0.414, w + 0.354, 0.074, 0.966);
    for (const s of lados) {
      p.d(caja, piedra, u + s * w * 0.434, y - 0.298, 0.264, 0.216, 0.418, 0.421, -0.52);
      p.d(caja, hierro, u + (s * w) / 2, y + 0.973, 0.401, 0.052, 0.054, 0.742);
      for (let j = 1; j <= 4; j++) p.d(caja, hierro, u + (s * w) / 2, y + 0.551, j * 0.186, 0.039, 0.881, 0.04);
    }
    for (const h of [0.202, 0.913, 1.022]) p.d(caja, hierro, u, y + h, 0.764, w + 0.112, 0.048, 0.052);
    for (let i = 0; i < n; i++) {
      const a = u - w / 2 + ((i + 0.5) * w) / n;
      p.d(caja, hierro, a, y + 0.546, 0.762, 0.043, 0.914, 0.046);
      p.d(moldura, hierro, a, y + 0.538, 0.763, (w * 0.74) / n, 0.594, 0.291);
      p.d(hoja, laton, a, y + 0.559, 0.783, 0.114, 0.161, 0.064);
    }
  }
  const piedraVolada = (a: number, b: number, linea: number, alto: number, c: string, m: Motivo = 'calle') => {
    const p = solar(m, a, b, linea, alto, c, true);
    const ancho = b - a;
    const v = ancho * 0.22;
    const piso = alto - 2.759;
    for (const s of lados) {
      const u = v * s;
      ventana(p, u, piso + 0.991, 1.153, 1.855, '#375550', true);
      p.d(concha, borde, u, piso + 1.882, 0.078, 1.418, 0.924, 0.132);
      p.d(concha, vidrio, u, piso + 1.922, 0.144, 1.141, 0.607, 0.073);
      if (m !== 'telegrafo') volado(p, u, 1.638, piso, 4);
      p.d(caja, borde, u, alto + 0.318, 0.081, 1.713, 0.167, 0.217);
    }
    if (m === 'telegrafo') volado(p, 0, 4.144, piso, 10);
    p.d(caja, borde, 0, piso - 0.194, 0.073, ancho, 0.12, 0.143);
    if (m !== 'barberia') {
      porton(p, -v, 1.144, 2.375, m === 'telegrafo' ? '#79413c' : '#385957');
      ventana(p, v, 1.362, 1.21, 1.525, '#355d5b', true);
    }
    return p;
  };
  const coral = piedraVolada(12.405, 18.62, 14.46, 5.781, '#e29a7a');
  farolPared(coral, 2.331, 2.636);
  piedraVolada(18.62, 23.69, 14.11, 6.25, '#eff0d0');
  const tel = piedraVolada(23.69, 29.13, 13.83, 6.086, '#8bbfb8', 'telegrafo');
  farolPared(tel, -2.163, 2.436);
  const recuerdo = piedraVolada(29.13, 34.61, 13.64, 5.624, '#d58c59', 'barberia');
  piedraVolada(34.61, 39.986, 13.808, 6.176, '#c6d9cd');
  const remate = piedraVolada(39.986, 44, 14.319, 5.932, '#b55f52');
  farolPared(remate, 0, 2.497);

  // Postal de la barbería de la calle Real. Sillón giratorio bajo
  // el espejo, tijeras de latón y un paño a rayas junto a la puerta.
  porton(recuerdo, -1.493, 1.128, 2.273, '#325c55');
  recuerdo.d(caja, '#24463e', 0.858, 1.422, 0.101, 2.775, 2.218, 0.241);
  recuerdo.d(caja, '#613c31', 0.858, 1.412, 0.228, 2.514, 1.99, 0.031);
  recuerdo.d(caja, '#286058', 0.858, 0.474, 0.304, 2.769, 0.246, 0.376);
  recuerdo.d(caja, laton, 0.479, 1.653, 0.267, 1.159, 1.397, 0.084);
  recuerdo.d(caja, '#a9d8db', 0.479, 1.652, 0.326, 1.064, 1.283, 0.044);
  for (const a of [-0.276, -0.174]) recuerdo.d(caja, '#e1f4ec', 0.479 + a, 1.876, 0.362, 0.048, 0.826, 0.029, 0, -0.418);
  for (const y of [0.677, 0.914]) recuerdo.d(poste, laton, 0.594, y, 0.427, 0.534, 0.105, 0.209);
  recuerdo.d(poste, hierro, 0.594, 0.849, 0.418, 0.162, 0.312, 0.138);
  recuerdo.d(caja, '#ad4333', 0.594, 1.053, 0.449, 0.76, 0.223, 0.326);
  recuerdo.d(caja, '#ad4333', 0.594, 1.338, 0.387, 0.677, 0.525, 0.116, 0.078);
  recuerdo.d(caja, hueso, 0.594, 1.578, 0.397, 0.471, 0.131, 0.126);
  for (const s of lados) {
    recuerdo.d(caja, laton, 0.594 + s * 0.389, 1.166, 0.513, 0.05, 0.22, 0.059);
    recuerdo.d(caja, nogal, 0.594 + s * 0.389, 1.287, 0.467, 0.116, 0.057, 0.27);
    recuerdo.d(moldura, laton, 1.649 + s * 0.163, 1.448, 0.322, 0.265, 0.269, 0.26);
    recuerdo.d(caja, hueso, 1.649 - s * 0.024, 1.794, 0.327, 0.055, 0.617, 0.031, 0, -s * 0.379);
  }
  recuerdo.d(esfera, laton, 1.649, 1.738, 0.362, 0.065, 0.065, 0.059);
  recuerdo.d(caja, pino, 1.699, 1.011, 0.388, 0.686, 0.061, 0.17);
  for (let i = 0; i < 5; i++) recuerdo.d(caja, i % 2 ? hueso : '#4e8284', 1.538 + 0.078 * i, 0.883, 0.484, 0.079, 0.311, 0.034);
  // Números en azulejo leídos en relieve desde la acera, sin carteles
  // flotantes. La inclinación del siete distingue los dos portales.
  function azulejo(p: Frente, u: number, diez: boolean) {
    const azul = '#224666',
      blanco = '#fff6df',
      y = 1.735;
    p.d(caja, azul, u, y, 0.117, 0.354, 0.322, 0.053);
    p.d(caja, blanco, u, y, 0.15, 0.318, 0.287, 0.029);
    if (diez) {
      p.d(moldura, azul, u + 0.067, y, 0.176, 0.117, 0.193, 0.123);
      p.d(caja, azul, u - 0.074, y, 0.176, 0.032, 0.192, 0.019);
      p.d(caja, azul, u - 0.093, y + 0.064, 0.176, 0.078, 0.028, 0.021, 0, 0.62);
    } else {
      p.d(caja, azul, u, y + 0.088, 0.176, 0.151, 0.031, 0.021);
      p.d(caja, azul, u + 0.021, y - 0.004, 0.176, 0.035, 0.194, 0.019, 0, -0.485);
    }
  }
  azulejo(tel, -0.11, false);
  azulejo(henriquez, 1.352, true);
  const aislador = tel;
  aislador.d(caja, nogal, 0, 4.781, 0.238, 0.122, 1.476, 0.181);
  for (const y of [4.57, 5.041]) {
    aislador.d(caja, pino, 0, y, 0.247, 0.819, 0.071, 0.153);
    for (const s of lados) {
      aislador.d(caja, hierro, s * 0.291, y + 0.11, 0.243, 0.053, 0.231, 0.058);
      aislador.d(boleado, hueso, s * 0.291, y + 0.213, 0.243, 0.123, 0.149, 0.124);
      aislador.d(boleado, hueso, s * 0.291, y + 0.145, 0.243, 0.169, 0.051, 0.172);
    }
  }
  // Piedras de la franja peatonal. El cambio de alineación se reparte
  // entre la curva del pavimento y el retranqueo de las fachadas.
  t.superficie(caja, tenido(adoquin, '#baa899'), 28, 0.008, 11.274, 32, 0.032, 6.6, 1.118);
  t.superficie(caja, tenido(adoquin, '#bba896'), 20.884, 0.008, 5.51, 4.045, 0.032, 4.924, 1.118);
  for (let i = 0; i < 44; i++) {
    const x = 12 + ((i + 0.5) * 32) / 44;
    const fase = ((x - 12) * Math.PI) / 32,
      z = 11.631 - 0.793 * Math.sin(fase);
    const giro = Math.atan(((0.793 * Math.PI) / 32) * Math.cos(fase));
    for (const s of lados) {
      t.pieza(caja, i % 3 ? '#d8c6ae' : '#c6b8a6', x, 0.031, z + s * 0.333, 0.722, 0.018, 0.657, 0, giro);
      t.pieza(caja, '#6f6860', x, 0.031, z + s * 0.739, 0.741, 0.021, 0.111, 0, giro);
      t.pieza(caja, i % 4 ? '#bdb3a3' : '#958977', x, 0.033, z + s * 1.829, 0.723, 0.02, 0.582, 0, giro);
    }
  }
  for (const g of [moldura, concha, boleado, hoja]) g.dispose();
  return fachadas;
}
