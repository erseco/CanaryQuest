import * as T from 'three';
import type { Taller } from '../maqueta';
import { EJE_SENDERO, MIRADORES, SEMIANCHO } from './sendero-plano';
import { costaDeLava } from './coladas';

type Mirador = (typeof MIRADORES)[number];

/** Picón avellana y tableros de pino, dos texturas pequeñas para todo el sendero. */
function firme(t: Taller, tarima: boolean) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 256;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = tarima ? '#584335' : '#c1845e';
  c.fillRect(0, 0, 256, 256);
  if (tarima) {
    for (let i = 0; i < 16; i++) {
      const x = 16 * i;
      c.fillStyle = ['#b9885d', '#c59668', '#bc9069', '#cb976a'][i % 4];
      c.fillRect(x, 0, 15, 256);
      c.fillStyle = '#ffdbab';
      c.fillRect(x, 0, 1, 256);
      for (let j = 0; j < 8; j++) {
        c.fillStyle = j % 2 ? '#f6d8b522' : '#77493944';
        c.fillRect(x + 2 + 11 * t.azar(), t.azar() * 256, 1, 78 * t.azar());
      }
      for (const y of [8, 126, 250]) for (const u of [3, 10]) {
        c.fillStyle = '#4d433d';
        c.fillRect(x + u, y, 1.63, 1.63);
      }
    }
  } else {
    for (let i = 0; i < 13800; i++) {
      c.fillStyle = ['#fff0c644', '#5a393c52', '#fbab6a56', '#642d2726'][i % 4];
      c.fillRect(t.azar() * 256, t.azar() * 256, 1 + t.azar() * 2.8, 1 + t.azar() * 1.6);
    }
  }
  const mapa = new T.CanvasTexture(lienzo);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.wrapS = mapa.wrapT = T.MirroredRepeatWrapping;
  mapa.anisotropy = 4;
  return new T.MeshStandardMaterial({ map: mapa, roughness: 0.96 });
}

/** Una sola cinta sin solapar los cambios de rasante. Las dos caras
 * verticales bajan hasta el basalto incluso en la parte alta del repecho. */
function camino(t: Taller) {
  const vertices: number[] = [];
  for (let i = 1; i < EJE_SENDERO.length; i++) {
    const [x, z, y] = EJE_SENDERO[i - 1], [u, v, h] = EJE_SENDERO[i];
    const a = [x, y, z - SEMIANCHO], b = [x, y, z + SEMIANCHO];
    const c = [u, h, v - SEMIANCHO], d = [u, h, v + SEMIANCHO];
    vertices.push(...a, ...b, ...c, ...c, ...b, ...d);
    for (const [p, q] of [[a, c], [d, b]]) {
      const r = [p[0], p[1] - 0.84, p[2]], s = [q[0], q[1] - 0.84, q[2]];
      vertices.push(...p, ...q, ...r, ...r, ...q, ...s);
    }
    const giro = Math.atan2(z - v, u - x), largo = Math.hypot(u - x, v - z);
    const cuesta = Math.atan2(h - y, largo);
    const n = Math.ceil(largo / 0.46);
    for (const lado of [-1, 1]) for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n, px = x + (u - x) * f;
      if (lado < 0 && (px < -60.5 || MIRADORES.some(m => Math.abs(m.x - px) < 2.55))) continue;
      const pz = z + (v - z) * f + (SEMIANCHO + 0.02) * lado, py = y + (h - y) * f;
      const ancho = Math.hypot(largo, h - y) / n;
      const alto = 0.18 + t.azar() * 0.12;
      const piedra = ['#574a47', '#484249', '#736360', '#494347'][Math.floor(t.azar() * 4)];
      t.pieza(t.formas.caja, piedra, px, py - 0.21, pz, ancho + 0.02, 0.6 + alto, 0.34, 0, giro, cuesta);
      t.pieza(t.formas.esfera, j % 3 ? '#6d6160' : '#8a786d', px, py + alto, pz, ancho * 0.59,
        0.082 + t.azar() * 0.061, 0.214, t.azar() * 0.18, giro, cuesta);
    }
  }
  const cinta = new T.BufferGeometry();
  cinta.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  cinta.computeVertexNormals();
  t.superficie(cinta, firme(t, false), 0, 0, 0, 1, 1, 1, 3.8);
  cinta.dispose();
}

function mirador(t: Taller, m: Mirador, muro: T.MeshStandardMaterial, tablas: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja } } = t;
  const { x, y, borde, fondo, sombra } = m;
  const z = borde - fondo, centro = borde - fondo / 2;
  const madera = '#8b6550', hierro = '#44434b';
  superficie(caja, muro, x, (y - 1.49) / 2, centro, 5.12, y + 1.22, fondo, 3.2);
  const tarima = superficie(caja, tablas, x, y - 0.07, centro, 5.27, 0.14, fondo + 0.064, 3.61);
  const pilar = (a: number, b: number) => {
    pieza(caja, madera, a, y + 0.42, b, 0.114, 0.98, 0.114);
    pieza(caja, hierro, a, y + 0.091, b, 0.14, 0.19, 0.14);
  };
  for (let i = -2; i <= 2; i++) pilar(x + i * 1.26, z + 0.09);
  for (const h of [0.34, 0.61, 0.9]) {
    const viga = h > 0.8;
    const c = viga ? '#ba8b5e' : '#b4bebe';
    const a = viga ? 0.09 : 0.022, b = viga ? 0.158 : 0.022;
    pieza(caja, c, x, y + h, z + 0.09, 5.24, a, b);
    for (const d of [-2.52, 2.52]) pieza(caja, c, x + d, y + h, centro, b, a, fondo - 0.09);
  }
  for (const lado of [-1, 1]) {
    const u = x + 2.52 * lado;
    pilar(u, centro);
    pilar(u, borde - 0.13);
    if (!sombra) continue;
    // Pies inclinados sobre zapatas de hierro, bancos laterales y lamas de canto.
    for (const v of [z + 0.42, borde - 0.42]) {
      pieza(caja, madera, x + lado * 2.34, y + 1.36, v, 0.18, 2.81, 0.2, 0, 0, -lado * 0.145);
      pieza(caja, hierro, x + lado * 2.16, y + 0.124, v, 0.23, 0.33, 0.25);
      pieza(caja, '#b69067', x, y + 2.71, v, 5.68, 0.21, 0.17);
    }
    for (const v of [-0.74, 0.74]) {
      const a = x + lado * 1.97;
      pieza(caja, hierro, a, y + 0.23, centro + v, 0.36, 0.45, 0.075);
      pieza(caja, hierro, a + 0.18 * lado, y + 0.61, centro + v, 0.05, 0.63, 0.075);
    }
    for (let i = 0; i < 3; i++) {
      pieza(caja, '#916043', x + (1.81 + i * 0.153) * lado, y + 0.47, centro, 0.134, 0.07, 2.09);
      pieza(caja, '#926348', x + 2.1 * lado, y + 0.67 + i * 0.132, centro, 0.063, 0.114, 2.09);
    }
  }
  if (sombra) for (let j = -10; j <= 10; j++) {
    pieza(caja, j % 3 ? '#a67c58' : '#b18a68', x + 0.276 * j, y + 2.91, centro, 0.108, 0.24, fondo + 0.44);
  }
  return tarima;
}

export function senderoLitoral(t: Taller, muro: T.MeshStandardMaterial, altura: (x: number, z: number) => number) {
  camino(t);
  const tablas = firme(t, true);
  const hitos = MIRADORES.map(m => ({
    nombre: m.parada.nombre, superficies: [mirador(t, m, muro, tablas)],
  }));
  hitos.push(...costaDeLava(t, muro, altura));
  return hitos;
}
