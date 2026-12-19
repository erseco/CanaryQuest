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
 * Las Palmas de Gran Canaria — Trazado real del entorno de Mata y Risco de San Nicolás:
 * - Avenida Primero de Mayo al este (y = 0), con edificios urbanos, árboles y las escaleras al Risco.
 * - Gasolinera Moeve en el vértice noreste del cruce (33.7, -10.3).
 * - Carretera de Mata / Ignacio Pérez Galdós al norte, enlazando Primero de Mayo con el Castillo.
 * - Castillo de Mata (baluarte poligonal de cantería + Museo de la Ciudad y del Mar).
 * - Calle Domingo Guerra del Río bordeando el Castillo y subiendo por el Risco de norte a sur.
 * - Ramificaciones reales (Turia, Tajo, Venus y Saturno) entre casitas de colores.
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

  // --- Ladera de tierra: baja al este (Primero de Mayo, y=0) y sube hacia el oeste/sur (Risco) ---
  const altura = terreno(
    t,
    'risco-san-nicolas',
    [-20, -24, 54, 54],
    (x, z) => {
      const esPrimero = Math.max(0, Math.min(1, (26 - x) / 10));
      const subidaSur = Math.max(0, z + 10) * 0.075;
      const subidaOeste = Math.max(0, 15 - x) * 0.14;
      const onda = 0.2 * Math.sin(x * 0.18 + z * 0.14) + 0.14 * Math.sin(x * 0.11 - z * 0.24);
      return esPrimero * (1.2 + subidaSur + subidaOeste + onda);
    },
    tierra,
    1.6,
  );

  // --- Firme de calles, aceras, gasolinera, escaleras y callejones ---
  suelos.forEach((s, idx) => {
    const [x0, z0, x1, z1] = s.r;
    const cuesta = s.y2 !== undefined;
    const escaleras = idx === 6 || idx === 9 || idx === 12 || idx === 15 || idx === 18;
    // Primero de Mayo (0), Carretera de Mata (2,3,4), Bravo Murillo (20) y Domingo Guerra del Río (7,8,10,11,13,14,16,17) llevan asfalto.
    const esAvenida =
      idx === 0 ||
      idx === 2 ||
      idx === 3 ||
      idx === 4 ||
      idx === 7 ||
      idx === 8 ||
      idx === 10 ||
      idx === 11 ||
      idx === 13 ||
      idx === 14 ||
      idx === 16 ||
      idx === 17 ||
      idx === 20;
    const color = idx === 1 ? '#8f8b85' : idx === 5 ? '#b6ab99' : esAvenida ? '#52545a' : cuesta ? '#9b9187' : '#a89a84';
    if (!escaleras) losa(t, s, color, 0.02);

    if (idx === 0) {
      // Aceras y mediana/línea en Avenida Primero de Mayo
      for (const xAcera of [x0 + 0.55, x1 - 0.55]) {
        pieza(caja, '#c7bfb2', xAcera, -0.01, (z0 + z1) / 2, 1.1, 0.06, z1 - z0);
      }
      for (let z = z0 + 1.5; z < z1 - 1.5; z += 2.8) {
        pieza(caja, '#e8e2d5', (x0 + x1) / 2, 0.03, z, 0.14, 0.02, 1.2);
      }
    } else if (escaleras) {
      // Cada huella corta el plano de marcha por su centro. El desnivel visual
      // en el borde de un escalón queda por debajo de cinco centímetros.
      const z = (z0 + z1) * 0.5;
      const n = Math.ceil((x1 - x0) / 0.4);
      const paso = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * paso;
        const y = calle(x, z);
        const borde = i === 0 ? -0.008 : i === n - 1 ? 0.008 : 0;
        pieza(caja, i % 2 ? '#a69584' : '#ab9b88', x + borde, y - 0.16, z, paso + Math.abs(2 * borde), 0.32, z1 - z0 + 0.03);
        pieza(caja, '#d7c6af', x + paso * 0.4, y - 0.018, z, paso * 0.22, 0.045, z1 - z0);
      }
      if (idx !== 6) return;
      const dy = (s.y2 ?? 0) - (s.y ?? 0);
      for (const zBar of [z0 - 0.24, z1 + 0.24]) {
        for (let i = 0; i <= 8; i++) {
          const x = x0 + 0.34 + i * (x1 - x0 - 0.68) / 8;
          pieza(poste, '#3a585a', x, calle(x, z) + 0.22, zBar, 0.055, 1.18, 0.055);
        }
        for (const y of [0.4, 0.8]) {
          pieza(caja, '#3a585a', (x0 + x1) / 2, calle((x0 + x1) / 2, z) + y, zBar,
            Math.hypot(x1 - x0, dy) - 0.45, 0.075, 0.075, 0, 0, Math.atan2(dy, x1 - x0));
        }
      }
    } else if (esAvenida && idx >= 7) {
      // Aceras de Domingo Guerra del Río
      for (const xAcera of [x0 + 0.35, x1 - 0.35]) {
        const y0 = calle(xAcera, z0),
          y1 = calle(xAcera, z1);
        const largo = Math.hypot(z1 - z0, y1 - y0);
        const incl = Math.atan2(y1 - y0, z1 - z0);
        pieza(caja, '#bdb4a6', xAcera, (y0 + y1) / 2 - 0.01, (z0 + z1) / 2, 0.7, 0.06, largo, -incl);
      }
    } else if (idx === 2 || idx === 4) {
      const pendiente = Math.atan2((s.y2 ?? 0) - (s.y ?? 0), x1 - x0);
      for (let x = x0 + 1.2; x < x1 - 0.8; x += 2.5) {
        pieza(caja, '#e8e2d5', x, calle(x, -11.25) + 0.007, -11.25, 1.2, 0.012, 0.085, 0, 0, pendiente);
      }
    }
  });

  // Paso de peatones en Primero de Mayo frente a las escaleras y en el cruce norte
  for (let dz = -1.2; dz <= 1.2; dz += 0.65) {
    pieza(caja, '#ebe6da', 27.2, 0.03, 10.0 + dz, 1.4, 0.02, 0.32);
  }
  for (let dx = -2.0; dx <= 2.0; dx += 0.75) {
    pieza(caja, '#ebe6da', 29.5 + dx, 0.03, -8.5, 0.36, 0.02, 1.3);
  }

  // --- Gasolinera Moeve de Mata (esquina noreste del cruce, x ≈ 34..39, z ≈ -14..-7) ---
  {
    const gx = 34.1,
      gz = -10.3;
    // Marquesina blanca con franja naranja/roja Moeve
    pieza(caja, '#f3efe8', gx + 0.4, 3.4, gz, 4.6, 0.3, 4.2);
    pieza(caja, '#e25326', gx + 0.4, 3.6, gz, 4.72, 0.14, 4.32);
    pieza(caja, '#d8d3cb', gx, 1.7, gz, 0.32, 3.4, 0.32);
    // Isla de surtidores (`vallas`: [33.0, -10.8, 35.2, -9.8])
    pieza(caja, '#c4bdb4', 34.1, 0.1, gz, 2.1, 0.2, 0.85);
    for (const sx of [33.5, 34.7]) {
      pieza(caja, '#eae6df', sx, 0.85, gz, 0.46, 1.3, 0.38);
      pieza(caja, '#e25326', sx, 1.38, gz, 0.48, 0.24, 0.4);
      pieza(caja, '#2c3034', sx, 0.95, gz + 0.2, 0.32, 0.26, 0.03);
      ventanas.push([sx, 0.95, gz + 0.21, 0.26, 0.2, 0.02]);
    }
    // Tienda y cafetería Moeve (`vallas`: [36.0, -13.8, 39.2, -10.8])
    pieza(caja, '#ede8de', 37.6, 1.45, -12.3, 3.1, 2.9, 2.8);
    pieza(caja, '#e25326', 37.6, 2.95, -12.3, 3.22, 0.22, 2.92);
    pieza(caja, '#7fa9bc', 37.4, 1.25, -10.87, 2.1, 1.7, 0.05);
    ventanas.push([37.4, 1.25, -10.85, 2.0, 1.6, 0.04]);
    // Rótulo alto en la esquina del cruce
    pieza(caja, '#5e6268', 33.03, 2.2, -6.12, 0.24, 4.4, 0.24);
    pieza(caja, '#f2eee8', 33.03, 4.1, -6.12, 1.35, 1.1, 0.28);
    pieza(caja, '#e25326', 33.03, 4.35, -6.12, 1.4, 0.34, 0.3);
    ventanas.push([33.03, 4.0, -6.12, 1.15, 0.7, 0.32]);
  }

  // --- Castillo de Mata: baluarte poligonal del siglo XVI y Museo de la Ciudad y del Mar ---
  // Se alza sobre su plazoleta mirando a Carretera de Mata y a la Subida de Mata; el Museo queda al este.
  {
    const cbase = 1.6;
    // Zócalo inferior en talud de cantería oscura.
    pieza(caja, '#6e665e', 5.4, cbase + 0.21, -0.9, 8.4, 1.58, 6.6);
    // Cuerpo principal del baluarte, alto y macizo.
    superficie(caja, canteria, 5.4, cbase + 3.0, -0.9, 7.4, 5.0, 6.0, 2.4);
    // Proa abaluartada mirando al oeste-norte, hacia la Subida de Mata.
    superficie(caja, canteria, 1.6, cbase + 2.9, -0.9, 3.2, 4.8, 4.2, 2.2, Math.PI / 4);
    // Adarve con pretil y almenas hacia el norte.
    pieza(caja, '#9c9388', 5.4, cbase + 5.7, -0.9, 7.8, 0.5, 6.4);
    for (let ax = 1.8; ax <= 9.0; ax += 0.9) pieza(caja, '#cfc5b6', ax, cbase + 6.1, -3.95, 0.5, 0.4, 0.5);
    // Garitas en las esquinas del adarve.
    for (const [gx, gz] of [
      [2.4, -3.4],
      [8.8, -3.4],
      [2.4, 1.6],
      [8.8, 1.6],
    ] as const) {
      pieza(poste, '#9a9085', gx, cbase + 5.6, gz, 0.9, 1.3, 0.9);
      pieza(piramide, '#a46449', gx, cbase + 6.5, gz, 0.7, 0.6, 0.7, 0, Math.PI / 4);
    }
    // Bandera de la ciudad en lo alto.
    pieza(poste, '#5f564d', 5.4, cbase + 6.6, -0.9, 0.06, 1.1, 0.06);
    pieza(caja, '#2f6f9f', 5.4, cbase + 7.15, -0.7, 0.5, 0.32, 0.06);
    // Edificio anexo del Museo de la Ciudad y del Mar (lado este, hacia Domingo Guerra del Río).
    pieza(caja, '#ebe3d3', 10.4, cbase + 2.4, -0.5, 3.4, 4.8, 4.2);
    pieza(caja, '#cfc5b6', 10.4, cbase + 4.95, -0.5, 3.6, 0.16, 4.4);
    for (const vz of [-1.7, -0.5, 0.7]) {
      pieza(caja, '#534134', 12.1, cbase + 2.8, vz, 0.06, 1.2, 0.75);
      ventanas.push([12.12, cbase + 2.8, vz, 0.04, 1.0, 0.6]);
    }
    // Puerta histórica de acceso desde la plazoleta norte.
    pieza(caja, '#b7a593', 6.5, cbase - 0.12, -4.34, 1.85, 0.29, 0.36);
    pieza(caja, '#6d645b', 6.5, cbase + 1.4, -4.1, 1.8, 2.9, 0.24);
    pieza(caja, '#3d2c20', 6.5, cbase + 1.25, -4.18, 1.3, 2.4, 0.14);
    for (const dx of [-0.48, -0.24, 0, 0.24, 0.48])
      pieza(caja, '#64432e', 6.5 + dx, cbase + 1.25, -4.26, 0.215, 2.32, 0.025);
    for (const dy of [0.48, 1.87]) pieza(caja, '#25262b', 6.5, cbase + dy, -4.29, 1.23, 0.115, 0.025);
    pieza(esfera, '#cb984e', 6.74, cbase + 1.1, -4.33, 0.075, 0.075, 0.075);
    // Cañoneras / troneras en el muro norte.
    for (const dx of [3.5, 7.6]) pieza(caja, '#2c2724', dx, cbase + 3.1, -3.95, 0.4, 0.6, 0.16);
  }

  // --- Muro de contención del talud entre Domingo Guerra del Río (alto) y Primero de Mayo (bajo) ---
  for (const [z0, z1] of [
    [-7.0, 8.0],
    [12.0, 24.0],
  ]) {
    pieza(caja, '#8e8477', 21.5, 1.2, (z0 + z1) / 2, 0.6, 2.4, z1 - z0);
    pieza(caja, '#cfc5b6', 21.5, 2.45, (z0 + z1) / 2, 0.7, 0.1, z1 - z0);
  }

  // --- Subida de Mata: la carretera que trepa por el oeste, con su murete y su aparcamiento en alto ---
  const angulo = Math.atan2(calle(-8, -11) - calle(-16, -11), 8);
  const cota = calle(-12, -11);
  pieza(caja, '#8e8477', -12, cota + 0.05, -13.94, 8, 0.78, 0.45, 0, 0, angulo);
  pieza(caja, '#cfc5b6', -12, cota + 0.47, -13.94, 8.2, 0.1, 0.54, 0, 0, angulo);
  for (const x of [-17.8, -16.3, -14.8]) {
    pieza(caja, '#dedbc6', x, calle(x, -10.1) + 0.01, -10.1, 0.055, 0.016, 1.95, 0, 0, angulo);
  }

  // --- Árboles urbanos en Primero de Mayo y farolas ---
  for (const [ax, az] of [
    [32.86, 21.0],
    [32.86, 14.0],
    [32.86, 6.0],
    [32.86, -2.0],
    [26.09, 20.0],
    [26.09, 13.0],
    [26.09, 3.0],
    [26.09, -5.0],
  ]) {
    pieza(poste, '#684f3b', ax, 1, az, 0.22, 2.65, 0.22);
    pieza(esfera, '#4f7a44', ax, 3.26, az, 1.15, 0.95, 1.15);
    pieza(esfera, '#5f8d50', ax + 0.32, 3.03, az - 0.25, 0.72, 0.62, 0.72);
  }
  for (const [fx, fz] of [
    [26.13, 17.0],
    [26.13, 1.0],
    [16.85, -5.0],
    [12.15, 4.0],
    [16.85, 14.0],
    [12.15, 22.0],
    [16.85, 31.0],
  ]) {
    const fy = calle(fx > 20 ? 27 : 14.5, fz);
    pieza(poste, '#32363a', fx, fy + 1.5, fz, 0.11, 3.6, 0.11);
    pieza(caja, '#ffe09b', fx, fy + 3.32, fz, 0.34, 0.22, 0.34);
    ventanas.push([fx, fy + 3.32, fz, 0.28, 0.18, 0.28]);
  }

  // --- Zona ocupada donde NO pueden caer casas ---
  const ocupado: Rect[] = suelos.map(({ r }) => [r[0] - 0.5, r[1] - 0.5, r[2] + 0.5, r[3] + 0.5]);
  ocupado.push([0.0, -4.5, 12.2, 3.5]); // Castillo de Mata y Museo
  ocupado.push([31.0, -15.0, 40.0, -6.0]); // Gasolinera Moeve
  ocupado.push([20.0, -8.0, 26.5, 24.0]); // Talud entre Primero de Mayo y Domingo Guerra del Río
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

  /** Edificios urbanos de varias plantas para Avenida Primero de Mayo. */
  function edificioUrbano(x: number, z: number, w: number, d: number, h: number, frente: Frente, color: string) {
    const [nx] = NORMAL[frente];
    const sx = nx ? d : w,
      sz = nx ? w : d;
    ocupado.push([x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2]);
    pieza(caja, color, x, h / 2, z, sx, h, sz);
    pieza(caja, '#6e6a64', x, 0.76, z, sx + 0.06, 2.08, sz + 0.06);
    pieza(caja, '#e5ddd0', x, h + 0.12, z, sx + 0.16, 0.24, sz + 0.16);
    const f = fachada(x, z, d / 2, 0, frente);
    f.pieza('#455563', 0, 1.1, 0.04, w * 0.65, 1.6, 0.06);
    f.luz(0, 1.1, 0.07, w * 0.58, 1.4, 0.04);
    for (const piso of [3.2, 5.4]) {
      if (piso + 0.8 > h) continue;
      for (const u of [-w * 0.26, w * 0.26]) ventana(f, u, piso, '#3d586e');
    }
  }

  // Edificios urbanos en el lado este de Primero de Mayo (al sur de la Gasolinera Moeve)
  for (const [z, w, h, color] of [
    [-2.5, 4.8, 6.4, '#e3d5be'],
    [3.0, 5.0, 6.8, '#d9b589'],
    [8.8, 4.8, 6.0, '#e8dfd0'],
    [14.5, 5.2, 7.0, '#c8d2da'],
    [20.4, 4.8, 6.2, '#e6c68e'],
  ] as [number, number, number, string][]) {
    edificioUrbano(35.0, z, w, 3.34, h, 'o', color);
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
    pieza(caja, '#7d7368', x, base - 0.44, z, sx + 0.04, 1.2, sz + 0.04);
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

  // Casitas del Risco flanqueando Domingo Guerra del Río y sus ramificaciones (Turia, Tajo, Venus)
  for (const [z, h] of [
    [5.2, 3.2],
    [14.2, 3.4],
    [23.0, 3.0],
    [31.8, 3.2],
  ] as [number, number][]) {
    casita(10.3, z, 2.8, 3.2, h, 'e');
  }
  for (const [z, h] of [
    [14.5, 3.0],
    [22.5, 3.4],
    [30.5, 3.2],
  ] as [number, number][]) {
    casita(18.6, z, 2.8, 3.0, h, 'o');
  }

  // Casitas en las calles Turia, Tajo y Venus
  for (const [x, z, f] of [
    [7.2, 12.75, 'n'],
    [6.8, 16.15, 's'],
    [6.8, 21.77, 'n'],
    [6.2, 24.75, 's'],
    [6.2, 30.2, 'n'],
  ] as [number, number, Frente][]) {
    casita(x, z, 2.8, 2.1, 3.1, f);
  }

  // Calle Turia, 3: la casita del vecino, con su número junto a la puerta.
  {
    const bx = 5.8,
      bz = 6.46,
      by = calle(bx, 9.8) - 0.03;
    casita(bx, bz, 3.4, 3.0, 2.8, 's', by);
    pieza(caja, '#f6f1e6', bx + 1.0, by + 1.4, bz + 1.53, 0.32, 0.26, 0.06);
    pieza(caja, '#4a3b30', bx + 1.0, by + 1.4, bz + 1.58, 0.22, 0.18, 0.03);
  }

  // Calle Bravo Murillo: casas escalonadas al este de la gasolinera.
  for (const [z, h] of [
    [-10.0, 3.0],
    [-5.5, 3.2],
    [-1.0, 3.0],
    [3.5, 3.2],
    [8.0, 3.0],
  ] as [number, number][])
    casita(44.5, z, 3.0, 3.0, h, 'o');

  // --- Callejón sin salida de Calle Saturno (x ∈ [3.5, 6.5], z ∈ [34.8, 43.0], y = 5.0) ---
  casita(1.5, 38.8, 2.8, 3.0, 3.2, 'e', 5.0);
  casita(1.5, 42.0, 2.8, 3.0, 3.4, 'e', 5.0);
  casita(8.5, 39.8, 2.8, 3.0, 3.2, 'o', 5.0);
  casita(5.0, 45.2, 3.4, 3.0, 3.2, 'n', 5.0);
  // Muro de piedra cerrando el fondo del callejón Saturno
  pieza(caja, '#b8afa2', 5.0, 5.0 + 0.75, 43.35, 3.2, 1.5, 0.35);
  pieza(caja, '#cfc5b6', 5.0, 5.0 + 1.54, 43.35, 3.3, 0.1, 0.45);

  // Casitas sueltas escalonadas por la ladera oeste del Risco
  for (let i = 0, puestas = 0; i < 360 && puestas < 20; i++) {
    const x = -8 + azar() * 20,
      z = 4 + azar() * 42;
    const frente: Frente = azar() > 0.35 ? 'e' : azar() > 0.5 ? 'n' : 's',
      w = 2.8 + azar() * 0.6,
      d = 3 + azar() * 0.5;
    const [nx] = NORMAL[frente],
      sx = nx ? d : w,
      sz = nx ? w : d;
    if (!libre([x - sx / 2 - 0.5, z - sz / 2 - 0.5, x + sx / 2 + 0.5, z + sz / 2 + 0.5])) continue;
    const cotas = [altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2), altura(x - sx / 2, z + sz / 2), altura(x + sx / 2, z - sz / 2)];
    if (Math.max(...cotas) - Math.min(...cotas) > 1.6) continue;
    casita(x, z, w, d, [2.8, 3.2, 3.4][i % 3], frente);
    puestas++;
  }

  // Rocas y matorral por la ladera y el talud entre Primero de Mayo y Domingo Guerra del Río
  for (let i = 0; i < 70; i++) {
    const x = -8 + azar() * 44,
      z = -18 + azar() * 64;
    if (!libre([x - 0.6, z - 0.6, x + 0.6, z + 0.6])) continue;
    const y = altura(x, z);
    if (i % 3 === 0) pieza(esfera, ['#7d6a5e', '#8b776a', '#6f6058'][i % 3], x, y + 0.2, z, 0.4 + azar() * 0.4, 0.3, 0.4 + azar() * 0.3);
    else pieza(esfera, i % 2 ? '#7d8152' : '#6b7448', x, y + 0.15, z, 0.4 + azar() * 0.4, 0.3, 0.4 + azar() * 0.3);
  }

  // --- Bizcocho: gatito naranja real que huye por Domingo Guerra del Río y sus ramificaciones hasta Saturno ---
  const gatito = crearGatito();
  escena.add(gatito.grupo);

  const misionCompletada = () => {
    const qm = (window as unknown as { game?: { registry?: { get(k: string): { estaCompletada?(id: string): boolean } } } })
      .game?.registry?.get('quest-manager');
    return qm?.estaCompletada?.('bizcocho') ?? false;
  };

  // Tramos de huida siguiendo las calles reales: Domingo Guerra del Río -> Turia -> Tajo -> Venus -> Saturno
  const paradas: Punto2D[][] = [
    [{ x: 14.5, z: -2.0 }], // Parada 0: en Domingo Guerra del Río junto al Castillo de Mata
    [
      { x: 14.5, z: 9.8 },
      { x: 6.5, z: 9.8 },
    ], // Parada 1: se mete en Calle Turia
    [
      { x: 14.5, z: 9.8 },
      { x: 14.5, z: 19.0 },
      { x: 5.5, z: 19.0 },
    ], // Parada 2: sube a Calle Tajo
    [
      { x: 14.5, z: 19.0 },
      { x: 14.5, z: 27.5 },
      { x: 5.0, z: 27.5 },
    ], // Parada 3: sube a Calle Venus
    [
      { x: 14.5, z: 27.5 },
      { x: 14.5, z: 36.2 },
      { x: 5.0, z: 36.2 },
      { x: 5.0, z: 41.8 },
    ], // Parada 4: fondo del callejón sin salida de Calle Saturno (acorralado)
  ];

  const yaCompletada = misionCompletada();
  let etapa = yaCompletada ? paradas.length - 1 : 0;
  const colaRuta: Punto2D[] = [];
  const posGato: Punto2D = yaCompletada ? { x: 29.7, z: 4.0 } : { ...paradas[0][0] };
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
