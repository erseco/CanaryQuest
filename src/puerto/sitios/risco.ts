import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { losa, terreno } from './terreno';

/** Hacia dónde mira una fachada; el norte es −z. */
type Frente = 'n' | 's' | 'e' | 'o';
type Rect = [number, number, number, number];
const NORMAL: Record<Frente, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };

/**
 * Risco de San Nicolás (Las Palmas de Gran Canaria): la ladera de casitas de colores al oeste del
 * barranco de Guiniguada, coronada por el castillo de Mata. El conjunto sube de sur a norte (la
 * cámara mira ladera arriba): una calle baja, dos cuestas con sus rellanos, la subida estrecha al
 * castillo y, en lo alto, la plazoleta con la torre del siglo XVI. Las casitas se apiñan a los
 * lados del callejón; sobre una tapia del rellano espera Bizcocho, el gato de la misión. Las zonas
 * pisables están en `PUEBLOS['risco-san-nicolas'].plano.suelos`; si se mueve un camino, hay que
 * mover allí su rectángulo.
 */
export function trazarRisco(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas } = t;
  const { caja, esfera, piramide } = t.formas;
  const { adoquin, basalto, teja } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const suelos = PUEBLOS['risco-san-nicolas'].plano.suelos!;
  const calle = (x: number, z: number) => alturaPaseo(x, z, 'risco-san-nicolas');

  const tierra = tenido(basalto, '#8f8466'),
    canteria = tenido(adoquin, '#8e8984');

  // --- Ladera de tierra que se amolda a las calles y rellanos pisables ---
  const altura = terreno(
    t,
    'risco-san-nicolas',
    [-40, -30, 40, 24],
    (x, z) =>
      2 -
      0.38 * z +
      0.3 * Math.sin(x * 0.24 + z * 0.17) +
      0.22 * Math.sin(x * 0.11 - z * 0.33 + 1.2) -
      Math.max(0, -x - 26) * 0.4 -
      Math.max(0, x - 26) * 0.4,
    tierra,
    1.4,
  );

  // --- Firme de los caminos: tierra apisonada y piedra en las cuestas ---
  suelos.forEach((s) => {
    const [x0, z0] = s.r;
    const cuesta = s.y2 !== undefined;
    losa(t, s, cuesta ? '#9c948a' : '#a89a83', 0.02);
    // En las cuestas, peldaños de piedra que suben por el centro del callejón.
    if (cuesta) {
      const porX = s.eje === 'x';
      const desde = porX ? x0 : z0;
      const hasta = porX ? s.r[2] : s.r[3];
      for (let a = desde + 0.3; a < hasta - 0.3; a += 0.55 + azar() * 0.25) {
        const x = porX ? a : (x0 + s.r[2]) / 2 + (azar() - 0.5) * 0.4;
        const z = porX ? (z0 + s.r[3]) / 2 + (azar() - 0.5) * 0.4 : a;
        pieza(caja, ['#7d7166', '#8b7f72', '#6f645b'][Math.floor(azar() * 3)], x, calle(x, z) + 0.03, z, porX ? 0.24 : 1.6, 0.1, porX ? 1.6 : 0.24, 0, azar() * 0.3 - 0.15);
      }
    }
  });

  // --- Casitas de colores apiñadas a los lados del callejón ---
  const ocupado: Rect[] = suelos.map(({ r }) => [r[0] - 0.4, r[1] - 0.4, r[2] + 0.4, r[3] + 0.4]);
  // El castillo y la tapia de Bizcocho no admiten casas encima.
  ocupado.push([-1.8, -14.3, 1.8, -10.7], [2.8, 0.4, 4.0, 1.6]);
  const libre = ([a, b, c, d]: Rect) => !ocupado.some(([e, f, g, h]) => a < g && c > e && b < h && d > f);
  const paleta = ['#e8b04b', '#d96f4e', '#7fb2a5', '#c96f55', '#e8cd88', '#a9bad0', '#e3a69c', '#9dbaa8', '#d98b5f', '#efe0bf', '#b06a8a', '#6fa3c0'];
  const postigos = ['#3e6b4d', '#6b4632', '#3f5f7a', '#7a2f2a'];
  let cuenta = 0;

  /** Piezas sobre una fachada: u corre a lo largo de ella, n hacia fuera, y desde el suelo. */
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
  /** Casita de una o dos plantas, de fachada pintada, con su puerta y ventanas. */
  function casita(x: number, z: number, w: number, d: number, h: number, frente: Frente) {
    const i = cuenta++;
    const [nx] = NORMAL[frente];
    const sx = nx ? d : w,
      sz = nx ? w : d;
    const base = Math.min(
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
      // Tejado a dos aguas, la cumbrera a lo ancho.
      for (const lado of [-1, 1])
        superficie(caja, teja, x, base + h + 0.28 + sz * 0.06, z + lado * sz * 0.25, sx + 0.3, 0.13, sz * 0.57, 1.85, lado * 0.24);
    } else {
      // Azotea plana con su pretil.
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

  // Dos columnas de casitas a los lados del callejón, subiendo la ladera.
  for (const [z, h] of [
    [5.6, 3],
    [3.8, 3.2],
    [2.1, 3],
    [0.6, 3.4],
    [-1.0, 3.2],
    [-2.6, 3],
    [-4.2, 3.4],
    [-5.8, 3],
    [-7.4, 3.2],
  ] as [number, number][])
    casita(-6.1, z, 3.0, 3.4, h, 'e');
  for (const [z, h] of [
    [5.6, 3.2],
    [3.8, 3],
    [2.1, 3.4],
    [0.6, 3],
    [-1.0, 3.2],
    [-2.6, 3.4],
    [-4.2, 3],
    [-5.8, 3.2],
    [-7.4, 3],
  ] as [number, number][])
    casita(6.1, z, 3.0, 3.4, h, 'o');
  // Casitas sueltas por la ladera, entre los caminos.
  for (let i = 0, puestas = 0; i < 300 && puestas < 12; i++) {
    const x = -16 + azar() * 32,
      z = -16 + azar() * 24;
    if (Math.hypot(x, z) > 30) continue;
    const frente: Frente = azar() > 0.35 ? 's' : azar() > 0.5 ? 'e' : 'o',
      w = 2.8 + azar() * 0.6,
      d = 3 + azar() * 0.5;
    const [nx] = NORMAL[frente],
      sx = nx ? d : w,
      sz = nx ? w : d;
    if (!libre([x - sx / 2 - 0.5, z - sz / 2 - 0.5, x + sx / 2 + 0.5, z + sz / 2 + 0.5])) continue;
    const cotas = [altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2), altura(x - sx / 2, z + sz / 2), altura(x + sx / 2, z - sz / 2)];
    if (Math.max(...cotas) - Math.min(...cotas) > 1.4) continue;
    casita(x, z, w, d, [2.8, 3.2, 3][i % 3], frente);
    puestas++;
  }

  // --- Castillo de Mata: torre de cantería con almenas y un patio amurallado ---
  const cx = 0,
    cz = -12.5,
    cbase = 4.2,
    cw = 3.6,
    ch = 6;
  superficie(caja, canteria, cx, cbase + ch / 2, cz, cw, ch, cw, 2.2);
  // Zócalo y cornisa.
  pieza(caja, '#7d746a', cx, cbase + 0.2, cz, cw + 0.16, 0.4, cw + 0.16);
  pieza(caja, '#efe9dc', cx, cbase + ch + 0.15, cz, cw + 0.3, 0.3, cw + 0.3);
  // Almenas sobre la cornisa.
  for (const [dx, dz, w, d] of [
    [-1.6, 0, 0.5, 0.5],
    [-0.55, 0, 0.5, 0.5],
    [0.5, 0, 0.5, 0.5],
    [1.6, 0, 0.5, 0.5],
    [0, -1.6, 0.5, 0.5],
    [0, -0.55, 0.5, 0.5],
    [0, 0.5, 0.5, 0.5],
    [0, 1.6, 0.5, 0.5],
  ])
    pieza(caja, '#9a928a', cx + dx, cbase + ch + 0.6, cz + dz, w, 0.9, d);
  // Puerta de madera al sur y saeteras en los muros.
  pieza(caja, '#3a2c20', cx, cbase + 1, cz + cw / 2 + 0.05, 1.1, 2.0, 0.08);
  pieza(caja, '#7d746a', cx, cbase + 2.05, cz + cw / 2 + 0.05, 1.3, 0.18, 0.1);
  for (const [dx, dz, giro] of [
    [cw / 2 + 0.04, -1, Math.PI / 2],
    [-cw / 2 - 0.04, 1, Math.PI / 2],
    [0, -cw / 2 - 0.04, 0],
  ]) {
    pieza(caja, '#2c2927', cx + dx, cbase + 3.4, cz + dz, 0.08, 0.9, 0.16, 0, giro);
    ventanas.push([cx + dx, cbase + 3.4, cz + dz, 0.06, 0.7, 0.06]);
  }
  // Muralla baja que cierra el patio al sur de la torre.
  for (const [x0, z0, x1, z1] of [
    [-3.4, -10.6, 3.4, -10.6],
    [-3.4, -14.1, -3.4, -10.6],
    [3.4, -14.1, 3.4, -10.6],
  ]) {
    const largo = Math.hypot(x1 - x0, z1 - z0),
      porX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    pieza(caja, '#9a928a', (x0 + x1) / 2, cbase + 0.55, (z0 + z1) / 2, porX ? largo : 0.3, 1.1, porX ? 0.3 : largo);
    pieza(caja, '#efe9dc', (x0 + x1) / 2, cbase + 1.14, (z0 + z1) / 2, porX ? largo + 0.1 : 0.38, 0.08, porX ? 0.38 : largo + 0.1);
  }

  // --- Tapia del rellano y Bizcocho, el gato naranja de la misión ---
  {
    const tx = 3.4,
      tz = 1.0,
      ty = calle(tx, tz);
    pieza(caja, '#e8e0cf', tx, ty + 0.55, tz, 1.1, 1.1, 0.4);
    pieza(caja, '#cfc5b5', tx, ty + 1.14, tz, 1.2, 0.1, 0.5);
    gato(tx, ty + 1.2, tz, 0);
  }
  /** Gato naranja de primitivas, sentado y mirando a la calle. */
  function gato(x: number, y: number, z: number, giro = 0) {
    const naranja = '#e8873a',
      crema = '#f4c890',
      oscuro = '#2b2018';
    pieza(caja, naranja, x, y + 0.5, z, 0.7, 0.9, 0.8, 0, giro);
    pieza(caja, crema, x, y + 0.5, z + 0.41, 0.45, 0.7, 0.04, 0, giro);
    pieza(caja, naranja, x, y + 1.05, z + 0.12, 0.62, 0.55, 0.6, 0, giro);
    for (const s of [-1, 1]) pieza(piramide, naranja, x + s * 0.22, y + 1.5, z + 0.12, 0.16, 0.34, 0.16, 0, giro, s * 0.15);
    pieza(caja, crema, x, y + 0.95, z + 0.43, 0.24, 0.18, 0.05, 0, giro);
    for (const s of [-1, 1]) pieza(caja, oscuro, x + s * 0.16, y + 1.1, z + 0.42, 0.06, 0.09, 0.04, 0, giro);
    pieza(caja, '#5b3a2a', x, y + 0.95, z + 0.46, 0.07, 0.07, 0.03, 0, giro);
    for (const s of [-1, 1]) pieza(caja, naranja, x + s * 0.18, y + 0.18, z + 0.22, 0.14, 0.4, 0.14, 0, giro);
    for (let k = 0; k < 4; k++) {
      const a = giro + Math.PI + k * 0.4;
      pieza(caja, naranja, x + Math.sin(a) * 0.42, y + 0.35, z + Math.cos(a) * 0.42, 0.12, 0.12, 0.22, 0, a, 0);
    }
  }

  // --- Rocas y matorral por la ladera ---
  for (let i = 0; i < 60; i++) {
    const x = -34 + azar() * 68,
      z = -22 + azar() * 42;
    if (!libre([x - 0.6, z - 0.6, x + 0.6, z + 0.6])) continue;
    const y = altura(x, z);
    if (i % 3 === 0) pieza(esfera, ['#7d6a5e', '#8b776a', '#6f6058'][i % 3], x, y + 0.2, z, 0.4 + azar() * 0.4, 0.3, 0.4 + azar() * 0.3);
    else pieza(esfera, i % 2 ? '#7d8152' : '#6b7448', x, y + 0.15, z, 0.4 + azar() * 0.4, 0.3, 0.4 + azar() * 0.3);
  }
  // Tuneras sueltas junto a las casitas, como en los bordes del Risco.
  for (const [x, z] of [
    [-7.5, 4],
    [7.5, 4],
    [-7.5, -6.5],
    [7.5, -6.5],
  ]) {
    const y = altura(x, z);
    for (let k = 0; k < 5; k++)
      pieza(esfera, '#6f8a4a', x + (azar() - 0.5) * 0.8, y + 0.4 + k * 0.28, z + (azar() - 0.5) * 0.5, 0.36, 0.42, 0.1, 0, azar() * 3);
  }

  // Un barrio de interior no tiene barcos: los de la maqueta quedan fondeados lejos de la vista.
  return {
    amarres: [
      [0, 0, -400],
      [1, 0, -400],
      [2, 0, -400],
    ],
    enSeco: [],
  };
}
