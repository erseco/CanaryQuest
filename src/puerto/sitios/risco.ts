import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { losa, terreno } from './terreno';

/** Hacia dónde mira una fachada; el norte es −z. */
type Frente = 'n' | 's' | 'e' | 'o';
type Rect = [number, number, number, number];
const NORMAL: Record<Frente, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };

interface Punto2D {
  x: number;
  z: number;
}

/** Modelo articulado a escala real (~0,42 m) de Bizcocho, el gatito naranja del Risco. */
function crearGatito() {
  const grupo = new T.Group();
  const naranja = new T.MeshStandardMaterial({ color: '#e8873a', flatShading: true, roughness: 0.9 });
  const atigrado = new T.MeshStandardMaterial({ color: '#b85b24', flatShading: true, roughness: 0.9 });
  const crema = new T.MeshStandardMaterial({ color: '#f4c890', flatShading: true, roughness: 0.9 });
  const ojoMat = new T.MeshStandardMaterial({ color: '#4d9a5a', flatShading: true, roughness: 0.6 });
  const oscuro = new T.MeshStandardMaterial({ color: '#261c16', flatShading: true, roughness: 0.8 });
  const rosa = new T.MeshStandardMaterial({ color: '#df8383', flatShading: true, roughness: 0.8 });

  const caja = new T.BoxGeometry();
  const piramide = new T.ConeGeometry(1, 1, 4);

  const parte = (
    padre: T.Object3D,
    geo: T.BufferGeometry,
    mat: T.MeshStandardMaterial,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    padre.add(m);
    return m;
  };

  const cuerpo = new T.Group();
  grupo.add(cuerpo);

  // Tronco estilizado y pecho crema
  parte(cuerpo, caja, naranja, 0, 0.17, 0, 0.16, 0.14, 0.32);
  parte(cuerpo, caja, crema, 0, 0.15, 0.13, 0.12, 0.11, 0.08);
  parte(cuerpo, caja, atigrado, 0, 0.242, -0.04, 0.14, 0.015, 0.05);
  parte(cuerpo, caja, atigrado, 0, 0.242, 0.05, 0.14, 0.015, 0.05);

  // Cabeza, orejas, ojos y hocico
  const cabeza = new T.Group();
  cabeza.position.set(0, 0.25, 0.18);
  cuerpo.add(cabeza);
  parte(cabeza, caja, naranja, 0, 0, 0, 0.15, 0.13, 0.14);
  parte(cabeza, caja, crema, 0, -0.025, 0.068, 0.085, 0.055, 0.025);
  parte(cabeza, caja, rosa, 0, -0.012, 0.082, 0.024, 0.018, 0.01);
  for (const s of [-1, 1]) {
    parte(cabeza, piramide, naranja, s * 0.048, 0.095, -0.01, 0.045, 0.075, 0.045, 0, Math.PI / 4, -s * 0.15);
    parte(cabeza, piramide, rosa, s * 0.048, 0.088, 0.012, 0.022, 0.042, 0.015, 0, Math.PI / 4, -s * 0.15);
    parte(cabeza, caja, ojoMat, s * 0.038, 0.018, 0.071, 0.028, 0.026, 0.01);
    parte(cabeza, caja, oscuro, s * 0.038, 0.018, 0.077, 0.011, 0.022, 0.008);
  }

  // Cuatro patas articuladas desde hombro/cadera
  const patas: T.Group[] = [];
  for (const [px, pz] of [
    [-0.052, 0.1],
    [0.052, 0.1],
    [-0.052, -0.11],
    [0.052, -0.11],
  ] as const) {
    const pivote = new T.Group();
    pivote.position.set(px, 0.12, pz);
    parte(pivote, caja, naranja, 0, -0.055, 0, 0.045, 0.11, 0.045);
    parte(pivote, caja, crema, 0, -0.105, 0.008, 0.048, 0.025, 0.055);
    cuerpo.add(pivote);
    patas.push(pivote);
  }

  // Cola erguida articulada
  const cola = new T.Group();
  cola.position.set(0, 0.21, -0.15);
  parte(cola, caja, naranja, 0, 0.08, -0.03, 0.036, 0.17, 0.036, -0.35, 0, 0);
  parte(cola, caja, crema, 0, 0.16, -0.06, 0.034, 0.05, 0.034, -0.55, 0, 0);
  cuerpo.add(cola);

  caja.dispose();
  piramide.dispose();

  return {
    grupo,
    cuerpo,
    cabeza,
    cola,
    patas,
  };
}

/**
 * Las Palmas de Gran Canaria — Zona de Mata y Risco de San Nicolás:
 * - Calle Primero de Mayo (avenida comercial al sur, con edificios altos, árboles y farolas)
 * - Cruce de Mata y la Gasolinera (marquesina, surtidores, tienda y rótulo)
 * - Castillo de Mata (baluarte abaluartado de cantería del siglo XVI con garita y edificio anexo)
 * - Calle Domingo Guerra del Río (arteria principal cuesta arriba hacia el Risco)
 * - Ramificaciones de callejones entre casitas de colores hasta el callejón sin salida de Bizcocho.
 */
export function trazarRisco(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas, escena } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { adoquin, basalto, teja } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const suelos = PUEBLOS['risco-san-nicolas'].plano.suelos!;
  const calle = (x: number, z: number) => alturaPaseo(x, z, 'risco-san-nicolas');

  const tierra = tenido(basalto, '#8c8064'),
    canteria = tenido(adoquin, '#887f75');

  // --- Ladera de tierra que se amolda a las calles y ramificaciones ---
  const altura = terreno(
    t,
    'risco-san-nicolas',
    [-36, -34, 36, 22],
    (x, z) => {
      const subida = z < 4 ? (4 - z) * 0.25 : 0;
      const onda = 0.24 * Math.sin(x * 0.2 + z * 0.15) + 0.16 * Math.sin(x * 0.12 - z * 0.28 + 1.1);
      const barranco = Math.max(0, -x - 22) * 0.25 + Math.max(0, x - 24) * 0.22;
      return subida + (z < 4 ? onda : 0) - barranco;
    },
    tierra,
    1.5,
  );

  // --- Firme de calles, aceras, gasolinera y callejones ---
  suelos.forEach((s, idx) => {
    const [x0, z0, x1, z1] = s.r;
    const cuesta = s.y2 !== undefined;
    // Primero de Mayo (0), Cruce (1) y Domingo Guerra del Río (3,4,9,10,13,14,17) llevan asfalto oscuro.
    const esAvenida = idx === 0 || idx === 1 || idx === 3 || idx === 4 || idx === 9 || idx === 10 || idx === 13 || idx === 14 || idx === 17;
    const color = idx === 2 ? '#8f8b85' : esAvenida ? '#52545a' : cuesta ? '#9b9187' : '#a89a84';
    losa(t, s, color, 0.02);

    // Aceras claras en Primero de Mayo y Domingo Guerra del Río
    if (idx === 0) {
      for (const zAcera of [z0 + 0.45, z1 - 0.45]) {
        pieza(caja, '#c7bfb2', (x0 + x1) / 2, 0.04, zAcera, x1 - x0, 0.06, 0.9);
      }
      // Línea discontinua de calzada en Primero de Mayo
      for (let x = x0 + 1; x < x1 - 1; x += 2.6) {
        pieza(caja, '#e8e2d5', x, 0.03, (z0 + z1) / 2, 1.1, 0.02, 0.12);
      }
    } else if (esAvenida && idx >= 3) {
      for (const xAcera of [x0 + 0.35, x1 - 0.35]) {
        const y0 = calle(xAcera, z0),
          y1 = calle(xAcera, z1);
        const largo = Math.hypot(z1 - z0, y1 - y0);
        const incl = Math.atan2(y1 - y0, z1 - z0);
        pieza(caja, '#bdb4a6', xAcera, (y0 + y1) / 2 + 0.03, (z0 + z1) / 2, 0.7, 0.06, largo, -incl);
      }
    } else if (cuesta) {
      // Peldaños de piedra en las ramificaciones en cuesta
      const porX = s.eje === 'x';
      const desde = porX ? x0 : z0;
      const hasta = porX ? x1 : z1;
      for (let a = desde + 0.35; a < hasta - 0.35; a += 0.65) {
        const x = porX ? a : (x0 + x1) / 2;
        const z = porX ? (z0 + z1) / 2 : a;
        pieza(caja, '#7c7167', x, calle(x, z) + 0.03, z, porX ? 0.24 : 1.7, 0.08, porX ? 1.7 : 0.24);
      }
    }
  });

  // Paso de peatones en el cruce de Primero de Mayo hacia Domingo Guerra del Río
  for (let dx = -2.0; dx <= 2.0; dx += 0.8) {
    pieza(caja, '#ebe6da', dx, 0.03, 7.9, 0.38, 0.02, 1.3);
  }

  // --- Gasolinera de Mata (esquina de Primero de Mayo con Domingo Guerra del Río) ---
  {
    const gx = 9.0,
      gz = 5.2;
    // Marquesina elevada sobre dos pilares
    pieza(caja, '#f2eee8', gx - 1.0, 3.35, gz, 5.4, 0.32, 3.8);
    pieza(caja, '#d64536', gx - 1.0, 3.56, gz, 5.5, 0.14, 3.9);
    for (const dx of [-2.8, 0.8]) {
      pieza(caja, '#d8d3cb', gx + dx, 1.65, gz, 0.34, 3.3, 0.34);
    }
    // Isla de surtidores (`vallas`: [6.8, 4.8, 9.0, 5.6])
    pieza(caja, '#c4bdb4', 7.9, 0.1, gz, 2.1, 0.2, 0.75);
    for (const sx of [7.35, 8.45]) {
      pieza(caja, '#e9e5de', sx, 0.85, gz, 0.48, 1.3, 0.38);
      pieza(caja, '#d64536', sx, 1.38, gz, 0.5, 0.26, 0.4);
      pieza(caja, '#2c3034', sx, 0.95, gz + 0.2, 0.34, 0.28, 0.03);
      ventanas.push([sx, 0.95, gz + 0.21, 0.28, 0.22, 0.02]);
    }
    // Tienda de la gasolinera (`vallas`: [9.5, 2.7, 13.5, 5.2])
    pieza(caja, '#ede8de', 11.5, 1.45, 3.95, 3.9, 2.9, 2.4);
    pieza(caja, '#d64536', 11.5, 2.95, 3.95, 4.05, 0.22, 2.55);
    pieza(caja, '#7fa9bc', 11.2, 1.25, 5.17, 2.3, 1.7, 0.05);
    ventanas.push([11.2, 1.25, 5.19, 2.2, 1.6, 0.04]);
    // Rótulo alto en la esquina de Primero de Mayo
    pieza(caja, '#5e6268', 6.1, 2.2, 7.9, 0.24, 4.4, 0.24);
    pieza(caja, '#f2eee8', 6.1, 4.1, 7.9, 1.4, 1.1, 0.28);
    pieza(caja, '#d64536', 6.1, 4.35, 7.9, 1.44, 0.35, 0.3);
    ventanas.push([6.1, 4.0, 7.9, 1.2, 0.7, 0.32]);
  }

  // --- Castillo de Mata: fortaleza abaluartada del siglo XVI en cantería ---
  // Situado sobre la plataforma norte de la plazoleta (`y = 2.2`), mirando hacia Primero de Mayo.
  {
    const cx = -11.0,
      cz = -4.5,
      cbase = 2.2;
    // Cuerpo principal del baluarte (piedra de cantería parda/grisácea)
    superficie(caja, canteria, cx, cbase + 1.85, cz, 6.2, 3.7, 4.8, 2.4);
    // Frente abaluartado inclinado/saliente mirando al sur (+z)
    superficie(caja, canteria, cx + 0.4, cbase + 1.8, cz + 2.5, 4.4, 3.6, 1.4, 2.2, 0.12);
    // Zócalo inferior en talud
    pieza(caja, '#6e665e', cx, cbase + 0.35, cz + 0.2, 6.6, 0.7, 5.4);
    // Pretil superior de la terraza del castillo
    pieza(caja, '#9c9388', cx, cbase + 3.9, cz, 6.4, 0.45, 5.0);
    pieza(caja, '#cfc5b6', cx, cbase + 4.15, cz, 6.5, 0.1, 5.1);
    // Garita esquinera mirando hacia el cruce de Mata y Primero de Mayo
    pieza(poste, '#9a9085', cx + 3.1, cbase + 4.0, cz + 2.4, 0.95, 1.6, 0.95);
    pieza(piramide, '#a46449', cx + 3.1, cbase + 5.1, cz + 2.4, 0.78, 0.7, 0.78, 0, Math.PI / 4);
    // Edificio blanco/crema anexo detrás del baluarte (Museo / Archivo)
    pieza(caja, '#ebe3d3', cx - 0.5, cbase + 4.9, cz - 1.1, 4.6, 2.4, 2.6);
    pieza(caja, '#cfc5b6', cx - 0.5, cbase + 6.15, cz - 1.1, 4.8, 0.16, 2.8);
    for (const vx of [-1.8, -0.5, 0.8]) {
      pieza(caja, '#534134', cx + vx, cbase + 5.0, cz + 0.22, 0.65, 1.0, 0.06);
      ventanas.push([cx + vx, cbase + 5.0, cz + 0.24, 0.52, 0.85, 0.04]);
    }
    // Puerta histórica de madera hacia la plazoleta
    pieza(caja, '#6d645b', cx + 0.4, cbase + 1.35, cz + 3.22, 1.6, 2.7, 0.18);
    pieza(caja, '#3d2c20', cx + 0.4, cbase + 1.2, cz + 3.28, 1.15, 2.2, 0.12);
    // Cañoneras / troneras en el muro sur
    for (const dx of [-1.8, 1.9]) {
      pieza(caja, '#2c2724', cx + dx, cbase + 2.9, cz + 3.18, 0.35, 0.55, 0.15);
    }
    // Muro/barandilla mirador al borde sur de la plazoleta del castillo
    pieza(caja, '#9c9388', -11.0, cbase + 0.45, 4.5, 7.0, 0.9, 0.32);
    pieza(caja, '#cfc5b6', -11.0, cbase + 0.94, 4.5, 7.1, 0.1, 0.4);
  }

  // --- Árboles urbanos y farolas en Primero de Mayo y Domingo Guerra del Río ---
  for (const [ax, az] of [
    [-6.5, 12.6],
    [-0.5, 12.6],
    [5.5, 12.6],
    [11.5, 12.6],
    [17.5, 12.6],
    [15.8, 8.3],
    [20.2, 8.3],
  ]) {
    pieza(poste, '#684f3b', ax, 1.15, az, 0.22, 2.3, 0.22);
    pieza(esfera, '#4f7a44', ax, 2.7, az, 1.15, 0.95, 1.15);
    pieza(esfera, '#5f8d50', ax + 0.35, 2.5, az - 0.25, 0.75, 0.65, 0.75);
  }
  for (const [fx, fz] of [
    [16, 8.4],
    [4.5, 8.4],
    [-2.2, 3.0],
    [2.2, -3.5],
    [-2.2, -10.5],
    [2.2, -17.5],
    [-2.2, -23.5],
  ]) {
    const fy = calle(fx, fz);
    pieza(poste, '#32363a', fx, fy + 1.65, fz, 0.11, 3.3, 0.11);
    pieza(caja, '#ffe09b', fx, fy + 3.32, fz, 0.34, 0.22, 0.34);
    ventanas.push([fx, fy + 3.32, fz, 0.28, 0.18, 0.28]);
  }

  // --- Zona ocupada donde NO pueden caer casas ---
  const ocupado: Rect[] = suelos.map(({ r }) => [r[0] - 0.5, r[1] - 0.5, r[2] + 0.5, r[3] + 0.5]);
  // Castillo de Mata y su frente abaluartado
  ocupado.push([-15.5, -8.5, -6.8, 0.2]);
  // Gasolinera
  ocupado.push([5.0, 2.0, 14.5, 8.5]);
  const libre = ([a, b, c, d]: Rect) => !ocupado.some(([e, f, g, h]) => a < g && c > e && b < h && d > f);

  const paleta = ['#e8b04b', '#d96f4e', '#7fb2a5', '#c96f55', '#e8cd88', '#a9bad0', '#e3a69c', '#9dbaa8', '#d98b5f', '#efe0bf', '#b06a8a', '#6fa3c0'];
  const postigos = ['#3e6b4d', '#6b4632', '#3f5f7a', '#7a2f2a'];
  let cuenta = 0;

  function fachada(x: number, z: number, fondo: number, base: number, frente: Frente) {
    const [nx, nz] = NORMAL[frente];
    const donde = (u: number, n: number): [number, number] => [x + nx * (fondo + n) + nz * u, z + nz * (fondo + n) - nx * u];
    return {
      pieza(color: string, u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        pieza(caja, color, px, base + y, pz, nx ? b : a, alto, nx ? a : b);
      },
      luz(u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        ventanas.push([px, base + y, pz, nx ? b : a, alto, nx ? a : b]);
      },
    };
  }
  type Fachada = ReturnType<typeof fachada>;
  function puerta(f: Fachada, u: number, tinte: string) {
    f.pieza('#8a8178', u, 0.95, 0.02, 1.0, 1.9, 0.08);
    f.pieza(tinte, u, 0.86, 0.06, 0.76, 1.68, 0.06);
  }
  function ventana(f: Fachada, u: number, y: number, tinte: string) {
    f.pieza('#f0ead9', u, y, 0.02, 0.82, 1.0, 0.08);
    f.luz(u, y + 0.04, 0.07, 0.54, 0.7, 0.04);
    f.pieza(tinte, u, y, 0.09, 0.54, 0.7, 0.04);
    for (const s of [-1, 1]) f.pieza(tinte, u + s * 0.52, y + 0.02, 0.05, 0.24, 0.8, 0.05);
  }

  /** Edificios urbanos de varias plantas para Primero de Mayo. */
  function edificioUrbano(x: number, z: number, w: number, d: number, h: number, frente: Frente, color: string) {
    const [nx] = NORMAL[frente];
    const sx = nx ? d : w,
      sz = nx ? w : d;
    ocupado.push([x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2]);
    pieza(caja, color, x, h / 2, z, sx, h, sz);
    pieza(caja, '#6e6a64', x, 0.9, z, sx + 0.06, 1.8, sz + 0.06);
    pieza(caja, '#e5ddd0', x, h + 0.12, z, sx + 0.16, 0.24, sz + 0.16);
    const f = fachada(x, z, d / 2, 0, frente);
    f.pieza('#455563', 0, 1.1, 0.04, w * 0.65, 1.6, 0.06);
    f.luz(0, 1.1, 0.07, w * 0.58, 1.4, 0.04);
    for (const piso of [3.2, 5.4]) {
      if (piso + 0.8 > h) continue;
      for (const u of [-w * 0.26, w * 0.26]) {
        ventana(f, u, piso, '#3d586e');
      }
    }
  }

  // Edificios flanqueando la Calle Primero de Mayo
  for (const [x, w, h, color] of [
    [-7.5, 4.4, 6.2, '#e3d5be'],
    [-2.2, 4.8, 6.8, '#d9b589'],
    [3.4, 4.6, 5.8, '#e8dfd0'],
    [9.2, 4.8, 6.5, '#d69774'],
    [15.2, 5.2, 7.0, '#c8d2da'],
    [21.0, 4.6, 6.0, '#e6c68e'],
  ] as [number, number, number, string][]) {
    edificioUrbano(x, 15.6, w, 4.2, h, 'n', color);
  }
  for (const [x, w, h, color] of [
    [16.2, 4.2, 6.4, '#e5d4b7'],
    [20.8, 4.2, 5.8, '#cfe0d8'],
  ] as [number, number, number, string][]) {
    edificioUrbano(x, 5.6, w, 3.8, h, 's', color);
  }

  /** Casita de una o dos plantas del Risco de San Nicolás, de fachada pintada. */
  function casita(x: number, z: number, w: number, d: number, h: number, frente: Frente, baseFija?: number) {
    const i = cuenta++;
    const [nx] = NORMAL[frente];
    const sx = nx ? d : w,
      sz = nx ? w : d;
    const base =
      baseFija ??
      Math.min(
        altura(x - sx / 2, z - sz / 2),
        altura(x + sx / 2, z + sz / 2),
        altura(x - sx / 2, z + sz / 2),
        altura(x + sx / 2, z - sz / 2),
      );
    ocupado.push([x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2]);
    const tinte = paleta[i % paleta.length],
      pg = postigos[i % postigos.length];
    pieza(caja, tinte, x, base + h / 2, z, sx, h, sz);
    pieza(caja, '#7d7368', x, base + 0.08, z, sx + 0.04, 0.16, sz + 0.04);
    if (i % 2 === 0) {
      for (const lado of [-1, 1])
        superficie(caja, teja, x, base + h + 0.28 + sz * 0.06, z + lado * sz * 0.25, sx + 0.3, 0.13, sz * 0.57, 1.85, lado * 0.24);
    } else {
      pieza(caja, '#e8e0cf', x, base + h + 0.02, z, sx - 0.2, 0.04, sz - 0.2);
      for (const s of [-1, 1]) {
        pieza(caja, '#e8e0cf', x, base + h + 0.16, z + (s * sz) / 2, sx, 0.28, 0.1);
        pieza(caja, '#e8e0cf', x + (s * sx) / 2, base + h + 0.16, z, 0.1, 0.28, sz);
      }
    }
    const f = fachada(x, z, d / 2, base, frente);
    puerta(f, -w * 0.2, pg);
    ventana(f, w * 0.22, 1.25, pg);
    if (h >= 4) ventana(f, -w * 0.2, h - 1.15, pg);
  }

  // Casitas flanqueando Domingo Guerra del Río (dejando paso a las ramificaciones)
  for (const [z, h] of [
    [-3.2, 3.2],
    [-6.0, 3.0],
    [-13.2, 3.4],
    [-21.2, 3.2],
  ] as [number, number][]) {
    casita(-4.6, z, 2.8, 3.2, h, 'e');
  }
  for (const [z, h] of [
    [-3.2, 3.0],
    [-6.0, 3.4],
    [-10.0, 3.2],
    [-13.2, 3.0],
    [-21.2, 3.2],
  ] as [number, number][]) {
    casita(4.6, z, 2.8, 3.2, h, 'o');
  }

  // Casitas flanqueando las ramificaciones este y oeste
  for (const [x, z, f] of [
    [5.2, -3.0, 's'],
    [11.6, -2.5, 'o'],
    [11.6, -5.8, 'o'],
    [8.4, -9.4, 's'],
    [-7.5, -13.0, 's'],
    [-14.5, -10.5, 'e'],
    [-14.5, -13.8, 'e'],
    [-11.2, -17.3, 's'],
  ] as [number, number, Frente][]) {
    casita(x, z, 2.8, 3.0, 3.1, f);
  }

  // --- El callejón sin salida de Bizcocho (x ∈ [6.8, 9.6], z ∈ [-24.5, -16.4], y = 5.2) ---
  // Casitas estrechas a ambos lados y tapia + fachada cerrando el fondo en z = -25.8
  casita(11.4, -18.5, 2.8, 3.0, 3.2, 'o', 5.2);
  casita(11.4, -22.2, 2.8, 3.0, 3.4, 'o', 5.2);
  casita(8.2, -26.4, 3.2, 3.0, 3.2, 's', 5.2);
  // Muro de piedra que cierra el fondo del callejón sin salida
  pieza(caja, '#b8afa2', 8.2, 5.2 + 0.75, -24.75, 3.0, 1.5, 0.35);
  pieza(caja, '#cfc5b6', 8.2, 5.2 + 1.54, -24.75, 3.1, 0.1, 0.45);

  // Casitas sueltas escalonadas por la ladera del Risco
  for (let i = 0, puestas = 0; i < 320 && puestas < 18; i++) {
    const x = -22 + azar() * 44,
      z = -28 + azar() * 28;
    const frente: Frente = azar() > 0.35 ? 's' : azar() > 0.5 ? 'e' : 'o',
      w = 2.8 + azar() * 0.6,
      d = 3 + azar() * 0.5;
    const [nx] = NORMAL[frente],
      sx = nx ? d : w,
      sz = nx ? w : d;
    if (!libre([x - sx / 2 - 0.5, z - sz / 2 - 0.5, x + sx / 2 + 0.5, z + sz / 2 + 0.5])) continue;
    const cotas = [altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2), altura(x - sx / 2, z + sz / 2), altura(x + sx / 2, z - sz / 2)];
    if (Math.max(...cotas) - Math.min(...cotas) > 1.5) continue;
    casita(x, z, w, d, [2.8, 3.2, 3.4][i % 3], frente);
    puestas++;
  }

  // Rocas y matorral por la ladera
  for (let i = 0; i < 70; i++) {
    const x = -32 + azar() * 64,
      z = -30 + azar() * 36;
    if (!libre([x - 0.6, z - 0.6, x + 0.6, z + 0.6])) continue;
    const y = altura(x, z);
    if (i % 3 === 0) pieza(esfera, ['#7d6a5e', '#8b776a', '#6f6058'][i % 3], x, y + 0.2, z, 0.4 + azar() * 0.4, 0.3, 0.4 + azar() * 0.3);
    else pieza(esfera, i % 2 ? '#7d8152' : '#6b7448', x, y + 0.15, z, 0.4 + azar() * 0.4, 0.3, 0.4 + azar() * 0.3);
  }

  // --- Bizcocho: gatito naranja real que huye por el Risco hasta quedar acorralado en el callejón ---
  const gatito = crearGatito();
  escena.add(gatito.grupo);

  const misionCompletada = () => {
    const qm = (window as unknown as { game?: { registry?: { get(k: string): { estaCompletada?(id: string): boolean } } } })
      .game?.registry?.get('quest-manager');
    return qm?.estaCompletada?.('bizcocho') ?? false;
  };

  // Tramos de huida: cada tramo lleva de un punto de espera al siguiente siguiendo los callejones
  const paradas: Punto2D[][] = [
    [{ x: 0.4, z: 0.2 }], // Parada 0: rellano bajo de Domingo Guerra del Río
    [
      { x: 2.0, z: 0.2 },
      { x: 8.4, z: -0.2 },
      { x: 8.4, z: -4.2 },
    ], // Parada 1: callejón este bajo
    [
      { x: 8.4, z: -0.2 },
      { x: 0.4, z: -0.2 },
      { x: 0.0, z: -9.5 },
    ], // Parada 2: rellano medio de Domingo Guerra del Río
    [
      { x: -1.5, z: -9.8 },
      { x: -10.8, z: -9.8 },
      { x: -11.0, z: -13.2 },
    ], // Parada 3: ramificación oeste alta
    [
      { x: -10.8, z: -9.8 },
      { x: 0.0, z: -9.8 },
      { x: 0.0, z: -17.5 },
      { x: 8.2, z: -17.5 },
      { x: 8.2, z: -23.4 },
    ], // Parada 4: fondo del callejón sin salida (acorralado)
  ];

  const yaCompletada = misionCompletada();
  let etapa = yaCompletada ? paradas.length - 1 : 0;
  const colaRuta: Punto2D[] = [];
  const posGato: Punto2D = yaCompletada ? { x: 3.9, z: 7.2 } : { ...paradas[0][0] };
  let faseGato = 0;
  let pesoCorrer = 0;
  let esperandoAlejarse = false;

  gatito.grupo.position.set(posGato.x, calle(posGato.x, posGato.z), posGato.z);

  return {
    amarres: [
      [0, 0, -400],
      [1, 0, -400],
      [2, 0, -400],
    ],
    enSeco: [],
    puntoHablante: (npc) =>
      npc === 'bizcocho' ? new T.Vector3(gatito.grupo.position.x, gatito.grupo.position.y, gatito.grupo.position.z) : undefined,
    actualizar(dt, tiempo, posJugador, enDialogo, hablarNpc) {
      if (misionCompletada()) {
        // Ya rescatado: descansa junto a Doña Carmen si estaba completada al entrar, o tranquilo donde esté
        pesoCorrer = T.MathUtils.damp(pesoCorrer, 0, 8, dt);
        gatito.cola.rotation.z = Math.sin(tiempo * 2.2) * 0.14;
        gatito.cabeza.rotation.y = Math.sin(tiempo * 1.1) * 0.08;
        for (const p of gatito.patas) p.rotation.x = 0;
        gatito.grupo.position.y = calle(posGato.x, posGato.z);
        return;
      }

      const distJugador = Math.hypot(posJugador.x - posGato.x, posJugador.z - posGato.z);
      if (esperandoAlejarse && distJugador > 2.3) esperandoAlejarse = false;

      if (!enDialogo && colaRuta.length === 0) {
        if (etapa < paradas.length - 1 && distJugador < 2.8) {
          etapa++;
          colaRuta.push(...paradas[etapa]);
        } else if (etapa === paradas.length - 1 && distJugador < 1.7 && !esperandoAlejarse) {
          esperandoAlejarse = true;
          hablarNpc('bizcocho');
        }
      }

      let corriendo = false;
      let dirX = posJugador.x - posGato.x;
      let dirZ = posJugador.z - posGato.z;

      if (colaRuta.length > 0) {
        corriendo = true;
        let resto = 5.4 * dt;
        while (resto > 0 && colaRuta.length > 0) {
          const destino = colaRuta[0];
          const dx = destino.x - posGato.x;
          const dz = destino.z - posGato.z;
          const largo = Math.hypot(dx, dz);
          if (largo < 0.05) {
            posGato.x = destino.x;
            posGato.z = destino.z;
            colaRuta.shift();
            continue;
          }
          dirX = dx;
          dirZ = dz;
          const paso = Math.min(largo, resto);
          posGato.x += (dx / largo) * paso;
          posGato.z += (dz / largo) * paso;
          resto -= paso;
          if (paso >= largo) colaRuta.shift();
        }
      }

      if (Math.hypot(dirX, dirZ) > 0.01) {
        const objetivo = Math.atan2(dirX, dirZ);
        const diff = Math.atan2(Math.sin(objetivo - gatito.grupo.rotation.y), Math.cos(objetivo - gatito.grupo.rotation.y));
        gatito.grupo.rotation.y += diff * (1 - Math.exp(-12 * dt));
      }

      pesoCorrer = T.MathUtils.damp(pesoCorrer, corriendo ? 1 : 0, 12, dt);
      faseGato += dt * 16 * pesoCorrer;
      const zancada = Math.sin(faseGato) * 0.75 * pesoCorrer;
      gatito.patas[0].rotation.x = gatito.patas[3].rotation.x = zancada;
      gatito.patas[1].rotation.x = gatito.patas[2].rotation.x = -zancada;
      gatito.cuerpo.position.y = Math.abs(Math.sin(faseGato)) * 0.045 * pesoCorrer;
      gatito.cola.rotation.z = Math.sin(tiempo * (corriendo ? 9 : 3)) * 0.2;
      gatito.cola.rotation.x = corriendo ? 0.35 : 0;
      gatito.cabeza.rotation.y = corriendo ? 0 : Math.sin(tiempo * 2.1) * 0.12;
      gatito.grupo.position.set(posGato.x, calle(posGato.x, posGato.z), posGato.z);
    },
  };
}
