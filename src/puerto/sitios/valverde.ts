import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CALLES, PRINCIPAL, ALTA } from './valverde-plano';
import { vencejo, vueloDeLaVilla } from '../vencejo';
import { campanario } from './campanario';
import { plazaVirrey } from './virrey';
import { VALVERDE } from '../../data/dialogos';
import { PUEBLOS } from '../../data/pueblos';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { losa, terreno } from './terreno';
import type { Suelo } from '../../data/pueblos';

/** Hacia dónde mira una fachada; el norte es −z. */
type Frente = 'n' | 's' | 'e' | 'o';
type Rect = [number, number, number, number];
const NORMAL: Record<Frente, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };

interface Vivienda {
  x: number;
  z: number;
  /** Ancho de la fachada y fondo de la casa. */
  w: number;
  d: number;
  h: number;
  /** Altura del suelo ante la puerta. */
  base: number;
  frente: Frente;
  /** Color de la carpintería: verde o madera. */
  tinte: string;
  piedra?: boolean;
  azotea?: boolean;
  balcon?: boolean;
  farol?: boolean;
}

/**
 * Valverde (El Hierro), la capital de interior, trazada sobre la ortofoto PNOA y OpenStreetMap y
 * comprimida a escala de maqueta. La ladera sube hacia el suroeste y cae al nordeste, hacia el mar
 * lejano: la calle principal sube de norte a sur, la iglesia de la Concepción y su plaza se asoman
 * al barranco por el este, frente al Ayuntamiento, y la calle de las Quinteras trepa hacia el oeste.
 * Las calles pisables y sus cuestas están en `PUEBLOS.valverde.plano.suelos`; si se mueve una calle,
 * hay que mover allí su rectángulo.
 */
export function trazarValverde(t: Taller): Sitio {
  const hitos: NonNullable<Sitio['hitos']> = [];
  const { pieza, superficie, azar, ventanas, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, teja } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const encalado = cal.clone();
  encalado.color.setRGB(1.4, 1.44, 1.52); // por encima de 1: la cal tira a blanco
  const mamposteria = tenido(adoquin, '#8e8984'),
    tierra = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  const prado = new T.Color('#84954d'), solana = new T.Color('#b08d61');
  const lava = new T.Color('#715a52'), tono = new T.Color();
  const suelos = PUEBLOS.valverde.plano.suelos!;
  const calle = (x: number, z: number) => alturaPaseo(x, z, 'valverde');
  const canteria = '#77716b',
    cornisa = '#eeeae0',
    blanco = '#f4f1ea';

  // Los muros encalados, los de piedra y los tejados se juntan en tres mallas, una por material.
  const muros: T.BufferGeometry[] = [],
    piedra: T.BufferGeometry[] = [],
    tejados: T.BufferGeometry[] = [];
  const bloque = (lista: T.BufferGeometry[], x: number, y: number, z: number, w: number, h: number, d: number) =>
    lista.push(new T.BoxGeometry(w, h, d).translate(x, y, z));
  /** Tejado a cuatro aguas, o a dos con los hastiales encalados. */
  function tejado(x: number, y: number, z: number, w: number, d: number, alto: number, aguas: 2 | 4 = 4) {
    const largo = w >= d,
      L = Math.max(w, d) / 2,
      S = Math.min(w, d) / 2,
      r = aguas === 2 ? L : L - S;
    const p = (l: number, h: number, s: number) => (largo ? [x + l, y + h, z + s] : [x + s, y + h, z + l]);
    const faldon = [
      ...[p(-L, 0, S), p(L, 0, S), p(r, alto, 0), p(-L, 0, S), p(r, alto, 0), p(-r, alto, 0)],
      ...[p(L, 0, -S), p(-L, 0, -S), p(-r, alto, 0), p(L, 0, -S), p(-r, alto, 0), p(r, alto, 0)],
    ];
    const testeros = [p(L, 0, S), p(L, 0, -S), p(r, alto, 0), p(-L, 0, -S), p(-L, 0, S), p(-r, alto, 0)];
    const geo = (puntos: number[][]) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(puntos.flat(), 3));
      g.computeVertexNormals();
      return g;
    };
    if (aguas === 4) tejados.push(geo([...faldon, ...testeros]));
    else {
      tejados.push(geo(faldon));
      muros.push(geo(testeros));
    }
  }
  function cocer(lista: T.BufferGeometry[], material: T.MeshStandardMaterial, escala: number) {
    const planas = lista.map((g) => {
      const n = g.index ? g.toNonIndexed() : g;
      n.deleteAttribute('uv');
      if (n !== g) g.dispose();
      return n;
    });
    const geo = mergeGeometries(planas);
    superficie(geo, material, 0, 0, 0, 1, 1, 1, escala);
    for (const g of [...planas, geo]) g.dispose();
  }

  /** Piezas sobre una fachada: u corre a lo largo de ella, n hacia fuera, y desde el suelo. */
  function fachada(x: number, z: number, fondo: number, base: number, frente: Frente) {
    const [nx, nz] = NORMAL[frente];
    const donde = (u: number, n: number) => [x + nx * (fondo + n) + nz * u, z + nz * (fondo + n) - nx * u];
    return {
      giro: nx ? Math.PI / 2 : 0,
      donde,
      pieza(color: string, u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        pieza(caja, color, px, base + y, pz, nx ? b : a, alto, nx ? a : b);
      },
      luz(u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        ventanas.push([px, base + y, pz, nx ? b : a, alto, nx ? a : b]);
      },
      base,
    };
  }
  type Fachada = ReturnType<typeof fachada>;
  function ventana(f: Fachada, u: number, y: number, tinte: string, marco = cornisa) {
    f.pieza(marco, u, y, 0.02, 0.86, 1.12, 0.08);
    f.pieza(tinte, u, y, 0.05, 0.62, 0.9, 0.06);
    f.luz(u, y + 0.03, 0.09, 0.46, 0.72, 0.04);
    f.pieza(tinte, u, y + 0.03, 0.12, 0.04, 0.72, 0.02);
    // Postigos abiertos contra la pared, la estampa de la carpintería canaria.
    for (const s of [-1, 1]) f.pieza(tinte, u + s * 0.56, y + 0.02, 0.05, 0.26, 0.86, 0.05);
    f.pieza('#d6d0c4', u, y - 0.6, 0.1, 0.94, 0.09, 0.24);
  }
  function puerta(f: Fachada, u: number, tinte: string, marco = '#8a8178') {
    f.pieza(marco, u, 0.97, 0.02, 1.08, 1.98, 0.08);
    f.pieza(tinte, u, 0.88, 0.06, 0.8, 1.76, 0.06);
    f.pieza('#c9a85a', u + 0.26, 0.92, 0.1, 0.05, 0.05, 0.05);
  }
  /** Balcón canario de madera: piso volado, balaustres torneados, pies derechos y tejaroz. */
  function balcon(f: Fachada, u: number, y: number, ancho: number, tinte: string) {
    f.pieza(tinte, u, y + 1, 0.04, 0.8, 1.95, 0.06);
    f.luz(u, y + 1.15, 0.08, 0.52, 1.15, 0.04);
    f.pieza(madera, u, y, 0.4, ancho, 0.1, 0.8);
    f.pieza(madera, u, y + 0.9, 0.78, ancho, 0.07, 0.08);
    for (let a = -ancho / 2 + 0.12; a < ancho / 2 - 0.05; a += 0.19)
      f.pieza(madera, u + a, y + 0.46, 0.78, 0.05, 0.8, 0.05);
    for (const s of [-1, 1]) {
      f.pieza(madera, u + (s * ancho) / 2, y + 0.9, 0.4, 0.07, 0.07, 0.8);
      for (const n of [0.12, 0.42]) f.pieza(madera, u + (s * ancho) / 2, y + 0.46, n + 0.2, 0.05, 0.8, 0.05);
      f.pieza(madera, u + (s * (ancho - 0.06)) / 2, y + 1.05, 0.78, 0.08, 2.1, 0.08);
    }
    f.pieza('#5b3a24', u, y + 2.12, 0.44, ancho + 0.24, 0.09, 0.96);
  }
  function farol(f: Fachada, u: number) {
    f.pieza('#2b2b2b', u, 2.35, 0.133, 0.04, 0.04, 0.266);
    f.pieza('#2b2b2b', u, 2.32, 0.266, 0.22, 0.05, 0.22);
    f.luz(u, 2.16, 0.266, 0.15, 0.26, 0.15);
    f.pieza('#2b2b2b', u, 2.0, 0.266, 0.2, 0.04, 0.2);
  }
  /** Sillares de cantería en las esquinas, a soga y tizón. */
  function esquinas(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) {
    for (const [x, z, sx, sz] of [
      [x0, z0, 1, 1],
      [x1, z0, -1, 1],
      [x0, z1, 1, -1],
      [x1, z1, -1, -1],
    ])
      for (let k = 0, y = y0 + 0.17; y < y1 - 0.12; k++, y += 0.34) {
        const a = k % 2 ? 0.58 : 0.34,
          b = k % 2 ? 0.34 : 0.58;
        pieza(caja, canteria, x + sx * (a / 2 - 0.04), y, z + sz * (b / 2 - 0.04), a, 0.3, b);
      }
  }

  // --- Casas: encaladas, de teja, con carpintería verde o de madera y algún balcón ---
  const ocupado: Rect[] = suelos.map(({ r }) => [r[0] - 0.4, r[1] - 0.4, r[2] + 0.4, r[3] + 0.4]);
  const libre = ([a, b, c, d]: Rect) => !ocupado.some(([e, f, g, h]) => a < g && c > e && b < h && d > f);
  function vivienda(c: Vivienda) {
    const [nx] = NORMAL[c.frente];
    const sx = nx ? c.d : c.w,
      sz = nx ? c.w : c.d;
    ocupado.push([c.x - sx / 2, c.z - sz / 2, c.x + sx / 2, c.z + sz / 2]);
    bloque(c.piedra ? piedra : muros, c.x, c.base + (c.h - 3) / 2, c.z, sx, c.h + 3, sz);
    pieza(caja, '#867d73', c.x, c.base - 0.12, c.z, sx + 0.06, 0.84, sz + 0.06);
    pieza(caja, cornisa, c.x, c.base + c.h + 0.04, c.z, sx + 0.16, 0.12, sz + 0.16);
    if (c.azotea) {
      for (const s of [-1, 1]) {
        pieza(caja, cornisa, c.x, c.base + c.h + 0.3, c.z + (s * sz) / 2, sx + 0.1, 0.4, 0.12);
        pieza(caja, cornisa, c.x + (s * sx) / 2, c.base + c.h + 0.3, c.z, 0.12, 0.4, sz + 0.1);
      }
      pieza(caja, '#c9c0b2', c.x, c.base + c.h + 0.12, c.z, sx - 0.1, 0.06, sz - 0.1);
    } else tejado(c.x, c.base + c.h + 0.1, c.z, sx + 0.36, sz + 0.36, Math.min(sx, sz) * 0.3);
    const f = fachada(c.x, c.z, c.d / 2, c.base, c.frente);
    const ancha = c.w >= 3.4,
      huecos = ancha ? [-1.05, 1.05] : [0.7],
      entrada = ancha ? 0 : -0.7;
    puerta(f, entrada, c.tinte, c.piedra ? canteria : '#8a8178');
    for (const u of huecos) ventana(f, u, 1.2, c.tinte, c.piedra ? canteria : cornisa);
    if (c.farol) farol(f, entrada + (ancha ? 0.75 : -0.62));
    if (c.h >= 3.6) {
      const y = c.h - 1.25;
      if (c.balcon) balcon(f, ancha ? 0 : -0.55, y - 0.95, ancha ? 1.5 : 1.3, c.tinte);
      const altas = c.balcon ? (ancha ? [-1.2, 1.2] : [0.8]) : ancha ? [-1.05, 1.05] : [-0.7, 0.7];
      for (const u of altas) ventana(f, u, y, c.tinte);
    }
  }
  const tintes = ['#2f6b45', '#6b4528', '#3d7a4f', '#7a5232', '#24573a', '#2f6f6a'];
  let cuenta = 0;
  const ficha = (frente: Frente, x: number, z: number, w: number, d: number, base: number, baja = false): Vivienda => {
    const i = cuenta++;
    const h = baja ? [2.7, 3.0, 2.8][i % 3] : [2.8, 4.2, 3.0, 4.4, 2.7, 4.0, 3.1][i % 7];
    return {
      x,
      z,
      w,
      d,
      h,
      base,
      frente,
      tinte: tintes[(i * 5) % tintes.length],
      piedra: i % 6 === 4,
      azotea: i % 9 === 7,
      balcon: h >= 3.6 && i % 3 === 0,
      farol: i % 3 === 1,
    };
  };
  /**
   * Hilera de casas con la fachada en la línea `fijo`, de `desde` a `hasta`, sobre la calle de enfrente.
   * Las hileras `bajas`, de una planta, quedan entre la cámara y la calle y dejan ver al viajero.
   */
  function hilera(frente: Frente, fijo: number, desde: number, hasta: number, d = 3.6, base?: number, bajas = false) {
    const [nx, nz] = NORMAL[frente];
    for (let a = desde; ; ) {
      const w = Math.min([3.4, 2.9, 3.8, 3.1, 3.6][cuenta % 5], hasta - a);
      if (w < 2.6) break;
      const u = a + w / 2,
        x = nx ? fijo - (nx * d) / 2 : u,
        z = nx ? u : fijo - (nz * d) / 2;
      const suelo = base ?? (nx ? calle(fijo + nx * 1.5, u) : calle(u, fijo + nz * 1.5));
      vivienda(ficha(frente, x, z, w, d, suelo, bajas));
      a += w + 0.04;
    }
  }
  hilera('e', -16.4, -24, -15.2, 3.6, undefined, true); // acera de poniente, al norte del bar
  const cotaBar = calle(-14.2, -13);
  vivienda({ x: -18.2, z: -13, w: 4.35, d: 3.6, h: 3.1, base: cotaBar, frente: 'e', tinte: '#675144', azotea: true });
  fachada(-18.2, -13, 1.8, cotaBar, 'e').pieza('#50354e', 0, 2.45, 0.09, 2.65, 0.34, 0.14);
  hilera('e', -16.4, -10.8, 9.8, 3.6, undefined, true);

  // Instituto: pabellón largo con una fila de ventanas de aulas y acceso desde la calle.
  const cotaInstituto = calle(-8.8, 24.6);
  ocupado.push([-12.2, 26.3, -2.4, 32.4]);
  bloque(muros, -7.3, cotaInstituto + 1.5, 29.35, 9.8, 5, 6.1);
  pieza(caja, '#a08a78', -7.3, cotaInstituto + 4.07, 29.35, 10, 0.18, 6.3);
  const instituto = fachada(-7.3, 29.35, 3.05, cotaInstituto, 'n');
  for (const u of [-3.5, -1.2, 1.2, 3.5]) ventana(instituto, u, 2.94, '#4f6769');
  for (const u of [-3.5, -1.2, 3.5]) ventana(instituto, u, 1.3, '#4f6769');
  puerta(instituto, 1.5, '#4f6769');
  instituto.pieza('#4f6769', 1.5, 2.23, 0.42, 2.2, 0.14, 0.85);
  hilera('s', 13.6, -28, -16.4, 3.4); // calle de las Quinteras, lado norte
  hilera('n', 17.9, -35.6, -16.38, 3.4, undefined, true); // calle de las Quinteras y cruce alto, lado sur
  hilera('o', -12.1, -17.1, -11.2); // calle principal, acera de la iglesia, bajando del Cabildo
  hilera('e', -3.4, -17.1, -9.4, 3.4, undefined, true); // callejón, lado oeste
  hilera('o', -12.1, -0.6, 2.7, 4.2); // esquina de la calle de la iglesia
  hilera('o', -12.1, 14.2, 17.6, 2.36); // cruce alto
  hilera('o', -0.1, -17.1, -9.4); // callejón, lado este
  hilera('n', -10.4, 3.8, 14.2, 3.4, -0.7); // tras la iglesia, ladera abajo
  hilera('n', 12.98, 0.62, 5.2, 3.4, ALTA); // continuación de la casa consistorial
  hilera('o', 5.46, 7.13, 12.61, 3.4, 2.71, true);
  hilera('n', 3.4, 5.2, 12.2, 3.4); // paseo del mirador

  // --- Ladera: sube al suroeste, cae al barranco por el este y al mar por el nordeste ---
  const altura = terreno(
    t,
    'valverde',
    [-66, -56, 60, 46],
    (x, z) =>
      0.15 * z -
      0.07 * (x - 2) -
      (x > 18 && x < 46 ? 10 * Math.sin((Math.PI * (x - 18)) / 28) : 0) -
      Math.max(0, -z - 26) * 0.45 -
      Math.max(0, x - 40) * 0.4 +
      Math.max(0, z - 30) * 0.286 +
      Math.max(0, -x - 46) * 0.4 +
      Math.sin(x * 0.37 + z * 0.21) * 0.35 +
      Math.sin(x * 0.13 - z * 0.41) * 0.45,
    tierra, 1.4,
    (x, y, z) => {
      const sol = Math.sin(x * 0.53 + z * 0.32) + 0.7 * Math.cos(x * 0.37 - z * 0.61);
      const verde = T.MathUtils.clamp(0.61 + 0.267 * sol + z * 0.006, 0.08, 1);
      const seco = Math.sin(2.07 * y + x * 0.63) * 0.139 + (y < -5.1 ? 0.57 : 0.175);
      return tono.copy(solana).lerp(prado, verde).lerp(lava, seco);
    },
    (x, z, y) => x > -13 && x < 6.72 && z > 1.4 && z < 11.59 ? Math.min(y, -0.216) : y,
  );
  for (const s of CALLES) losa(t, s, '#ada194', 0.02);
  for (const s of PRINCIPAL) {
    losa(t, s, '#726e70', 0.02);
    for (const a of [s.r[0], s.r[2] - 0.6]) {
      const acera: Suelo = { ...s, r: [a, s.r[1], a + 0.6, s.r[3]], y: (s.y ?? 0) + 0.05 };
      if (s.y2 !== undefined) acera.y2 = s.y2 + 0.05;
      losa(t, acera, '#d6cdb9');
    }
  }
  const gris = plazaVirrey(t, hitos);

  // Peldaños de piedra cruzando el callejón, que es la cuesta más empinada del pueblo.
  for (let z = -16.9; z < -9.3; z += 0.8) pieza(caja, '#7f776e', -1.75, calle(-1.75, z) + 0.02, z, 2.5, 0.06, 0.12);
  // Pretiles encalados: el atrio sobre el callejón y el paseo sobre el barranco.
  for (const [x0, z0, x1, z1] of [
    [-6, -9.21, -3.12, -9.21],
    [-0.38, -9.21, 2, -9.21],
    [12.4, 3.22, 17.21, 3.22],
    [17.21, 0.5, 17.21, 3.22],
  ]) {
    const largo = Math.hypot(x1 - x0, z1 - z0),
      porX = x1 - x0 > z1 - z0;
    pieza(caja, blanco, (x0 + x1) / 2, 0.35, (z0 + z1) / 2, porX ? largo : 0.24, 0.7, porX ? 0.24 : largo);
    pieza(caja, canteria, (x0 + x1) / 2, 0.74, (z0 + z1) / 2, porX ? largo + 0.1 : 0.32, 0.08, porX ? 0.32 : largo + 0.1);
  }

  // --- Iglesia de Santa María de la Concepción: cal, cantería, torre con galería y campanario ---
  bloque(muros, 8.17, 0.6, -3, 11.66, 7.2, 6.2);
  esquinas(2.34, -6.1, 14, 0.1, 0, 4.2);
  pieza(caja, cornisa, 8.17, 4.256, -3, 11.934, 0.16, 6.5);
  for (const z of [-5.14, -3, -0.86]) tejado(8.13, 4.32, z, 12.16, 2.214, z === -3 ? 0.99 : 0.87);
  bloque(muros, 15.3, 0.465, -3, 2.6, 6.93, 4);
  esquinas(14, -5, 16.6, -1, 0, 3.93);
  pieza(caja, cornisa, 15.3, 3.96, -3, 2.8, 0.14, 4.2);
  tejado(15.35, 4.01, -3, 2.9, 4.4, 1.032);
  // Ventanas altas de la nave, enmarcadas en cantería, y portada lateral sobre el paseo.
  for (const x of [5.6, 11.4])
    for (const z of [-6.13, 0.13]) {
      pieza(caja, canteria, x, 3.35, z, 0.78, 1.3, 0.1);
      ventanas.push([x, 3.35, z + Math.sign(z + 3) * 0.04, 0.48, 1, 0.06]);
    }
  const arco = new T.TorusGeometry(1, 0.14, 5, 12, Math.PI);
  function portada(f: Fachada, u: number, ancho: number, alto: number) {
    for (const s of [-1, 1]) f.pieza(canteria, u + (s * ancho) / 2, alto / 2, 0.03, 0.26, alto, 0.14);
    f.pieza('#4a3122', u, alto / 2, 0.02, ancho, alto, 0.06);
    const [x, z] = f.donde(u, 0.03);
    pieza(arco, canteria, x, f.base + alto, z, ancho / 2, ancho / 2, 1, 0, f.giro);
    pieza(poste, '#4a3122', x, f.base + alto, z, ancho * 0.9, 0.05, ancho * 0.9, f.giro ? 0 : Math.PI / 2, 0, f.giro);
  }
  portada(fachada(9, -3, 3.1, 0, 's'), 0, 1.3, 1.9);
  // Fachada a poniente: portadas menores a los lados de la torre.
  const oeste = fachada(8, -3, 5.66, 0, 'o');
  for (const u of [-2.3, 2.3]) {
    portada(oeste, u, 0.9, 1.5);
    oeste.pieza(canteria, u, 3.5, 0.02, 0.6, 0.6, 0.08);
    oeste.luz(u, 3.5, 0.05, 0.36, 0.36, 0.04);
  }
  const torre = campanario(t, hitos);
  const vuelo = vueloDeLaVilla(), aves = Array.from({ length: 3 }, () => vencejo());
  for (const ave of aves) t.escena.add(ave.cuerpo);
  hitos.push({ nombre: VALVERDE.vencejo.nombre, superficies: aves.flatMap(a => a.superficies) });
  // En movimiento reducido el primer ejemplar queda visible desde
  // el rellano de llegada, separado de las agujas del reloj.
  let instante = 7.41;
  aves.forEach((ave, i) => vuelo.colocar(ave, instante, i));

  // --- Casa consistorial. La fachada mira al paseo sobre los arcos. ---
  const ayto = fachada(-4.75, 15.18, 2.3, ALTA, 'n');
  bloque(muros, -4.75, ALTA + 1.1, 15.18, 9.18, 8.2, 4.6);
  bloque(piedra, -4.75, ALTA - 1.5, 15.18, 9.23, 3.6, 4.69);
  pieza(caja, '#69666b', -4.75, ALTA + 2.657, 15.18, 9.27, 0.131, 4.696);
  pieza(caja, '#59535a', -4.75, ALTA + 5.205, 15.18, 9.421, 0.174, 4.758);
  tejado(-4.75, ALTA + 5.3, 15.18, 9.36, 4.84, 0.836);
  for (const u of [-4.41, -1.403, 1.403, 4.41]) ayto.pieza('#4b4750', u, 2.576, 0.061, 0.367, 5.23, 0.172);
  for (const u of [-3.61,-2.208,2.208,3.61]) {
    for (const y of [1.357, 3.935]) {
      ayto.pieza('#545259',u,y,0.084,1.022,1.776,0.163);
      ayto.pieza('#624539',u,y,0.177,0.744,1.512,0.087);
      ayto.luz(u,y+0.058,0.241,0.626,1.171,0.047);
      ayto.pieza('#4d3832',u,y,0.27,0.052,1.405,0.036);
      for (const d of [-0.181,0.326]) ayto.pieza('#4d3832',u,y+d,0.274,0.65,0.045,0.034);
      ayto.pieza('#726b69',u,y-0.921,0.07,1.137,0.113,0.324);
    }
  }
  ayto.pieza('#565058',0,1.292,0.06,2.527,2.58,0.13);
  portada(ayto, 0, 1.627, 1.555);
  const puertaAyto = t.superficie(caja, gris, -4.75, ALTA + 1.02, 12.688, 1.74, 2.046, 0.127, 1);
  hitos.push({ nombre: VALVERDE.casa.nombre, superficies: [puertaAyto] });
  for (const u of [-0.408,0.408]) {
    ayto.pieza('#643622', u, 0.962, 0.286, 0.787, 1.934, 0.094);
    for (const y of [0.53,1.366]) ayto.pieza('#87533a', u, y, 0.346, 0.552, 0.666, 0.034);
    ayto.pieza('#bf8f4e',u*0.36,0.963,0.378,0.067,0.186,0.047);
  }
  for (const u of [-0.614,0.614]) {
    ayto.pieza('#594044', u, 3.659, 0.117, 0.875, 1.797, 0.18);
    ayto.luz(u,3.858,0.219,0.67,1.169,0.057);
  }
  ayto.pieza('#888084', 0, 2.66, 0.535, 3.141, 0.198, 1.128);
  ayto.pieza('#44373a', 0, 3.493, 1.01, 3.112, 0.085, 0.08);
  for (let k = -9; k <= 9; k++) ayto.pieza('#41363a', k/6, 3.106, 1.008, 0.041, 0.74, 0.051);
  for (const u of [-1.52,1.52]) ayto.pieza('#44373a',u,3.482,0.54,0.086,0.086,1.08);
  ayto.pieza('#fbf5e1',0,5.382,0.021,3.067,1.256,0.452);
  ayto.pieza('#574f54',0,6.027,0.058,3.207,0.164,0.52);
  ayto.pieza('#64626c',0,5.434,0.282,0.72,0.819,0.124);
  ayto.pieza('#ebb552',0,5.467,0.362,0.485,0.54,0.063);
  for (const [frente, fondo, huecos] of [['o', 4.59, [-1.1, 1.1]], ['s', 2.3, [-3,-1,1,3]]] as [Frente, number, number[]][]) {
    const cara = fachada(-4.75, 15.18, fondo, ALTA, frente);
    for (const u of huecos) for (const y of [1.25, 3.75]) ventana(cara, u, y, '#5b3a24', canteria);
  }
  // Las dos astas salen inclinadas del balcón.
  for (const x of [-5.74,-3.76]) pieza(poste, '#524544', x, ALTA+3.823, 11.56, 0.059, 1.848, 0.059, -0.598);
  for (const [color, y, alto] of [['#c60b1e',3.832,0.18], ['#ffc400',4.064,0.35], ['#c60b1e',4.3,0.18]] as const)
    pieza(caja, color, -6.243, ALTA + y, 11.391 - (y-4.064)*0.681, 1, alto, 0.024, -0.598);
  ['#f4f1ea', '#0768a9', '#ffcc00'].forEach((color, k) =>
    pieza(caja, color, -3.58+k*0.33, ALTA+4.064, 11.391, 0.338, 0.73, 0.027, -0.598));

  // --- Cabildo Insular, en la calle principal junto al atrio: zócalo de piedra, balcones y escudo ---
  const cy = -0.45;
  bloque(muros, -9.55, cy + 1.6, -7.6, 5.1, 9.2, 6.4);
  bloque(piedra, -9.55, cy - 0.6, -7.6, 5.2, 3.2, 6.5);
  esquinas(-12.1, -10.8, -7, -4.4, cy + 1, cy + 6.2);
  pieza(caja, cornisa, -9.55, cy + 6.26, -7.6, 5.3, 0.16, 6.6);
  tejado(-9.55, cy + 6.34, -7.6, 5.5, 6.8, 1.4);
  const cabildo = fachada(-9.55, -7.6, 2.55, cy, 'o');
  portada(cabildo, 0, 1.3, 2.1);
  for (const u of [-2.3, -1.3, 1.3, 2.3]) ventana(cabildo, u, 1.4, '#2f6b45', canteria);
  for (const u of [-1.6, 1.6]) balcon(cabildo, u, 3.3, 1.8, '#5b3a24');
  ventana(cabildo, 0, 4.4, '#2f6b45');
  cabildo.pieza(canteria, 0, 3.05, 0.04, 0.6, 0.7, 0.08);
  cabildo.pieza('#c9a85a', 0, 3.05, 0.08, 0.36, 0.44, 0.04);
  // Fachada lateral sobre la calle de la iglesia.
  const lateral = fachada(-9.55, -7.6, 3.2, cy, 's');
  for (const u of [-1.4, 1.4]) {
    ventana(lateral, u, 1.65, '#2f6b45', canteria);
    ventana(lateral, u, 4.4, '#2f6b45');
  }
  farol(lateral, 0);

  // --- Casa de las Quinteras: casa de piedra con escalera de fuera, y el pajero de techo de paja ---
  const qy = 4.4;
  bloque(piedra, -32, qy + 0.6, 9.2, 6, 7.2, 4.2);
  tejado(-32, qy + 4.25, 9.2, 6.4, 4.6, 1.2);
  pieza(caja, '#8a8178', -32, qy + 4.18, 9.2, 6.2, 0.12, 4.4);
  const quinteras = fachada(-32, 9.2, 2.1, qy, 's');
  puerta(quinteras, -1, '#6b4528', canteria);
  ventana(quinteras, -2.3, 1.25, '#6b4528', canteria);
  for (const u of [-2.3, -0.9]) ventana(quinteras, u, 3.05, '#6b4528', canteria);
  // Escalera de piedra adosada a la fachada, que sube al sobrado.
  quinteras.pieza('#7d766e', 0.9, 1, 0.35, 1, 2, 0.7);
  for (let k = 1; k < 6; k++) quinteras.pieza('#7d766e', 1.4 + (k - 0.5) * 0.3, 1 - k / 6, 0.35, 0.3, 2 - k / 3, 0.7);
  quinteras.pieza('#6b4528', 0.9, 2.9, 0.05, 0.8, 1.7, 0.06);
  for (const u of [-3.2, -1.75]) {
    const [x, z] = quinteras.donde(u, 0.4);
    pieza(esfera, '#9b5b3a', x, qy + 0.32, z, 0.28, 0.34, 0.28);
  }
  // Pajero: chozo de piedra seca con cubierta de paja, como los del campo herreño.
  bloque(piedra, -37.6, qy - 0.2, 14.5, 2.4, 3.2, 2.6);
  pieza(piramide, '#b8995a', -37.6, qy + 2.05, 14.5, 1.95, 1.5, 1.95, 0, Math.PI / 4);
  pieza(caja, '#4a3b30', -36.38, qy + 0.65, 14.5, 0.06, 1.2, 0.6);
  // Letrero del centro etnográfico, junto a la puerta.
  quinteras.pieza('#6b4528', -2.2, 2.05, 0.04, 1.2, 0.42, 0.05);
  quinteras.pieza('#e8dcc0', -2.2, 2.05, 0.07, 1, 0.26, 0.02);
  ocupado.push([-35, 7.1, -29, 11.3], [-38.8, 13.2, -36.4, 15.8], [-12.2, -10.9, -6.9, -4.3], [-9.53, 12.7, 0.61, 17.68], [1.5, -6.2, 16.7, 0.2]);
  arco.dispose();

  // --- Barrios alrededor: casas sueltas por la ladera, pinos, tuneras y matorral ---
  for (let i = 0, puestas = 0; i < 400 && puestas < 46; i++) {
    const x = -46 + azar() * 70,
      z = -40 + azar() * 74;
    if (x > 16 && z > -30) continue; // el barranco
    const frente: Frente = azar() > 0.35 ? 'n' : azar() > 0.5 ? 'e' : 's',
      w = 3 + azar(),
      d = 3 + azar() * 0.6;
    const [nx] = NORMAL[frente],
      sx = nx ? d : w,
      sz = nx ? w : d;
    if (!libre([x - sx / 2 - 0.5, z - sz / 2 - 0.5, x + sx / 2 + 0.5, z + sz / 2 + 0.5])) continue;
    const base = Math.min(altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2), altura(x, z));
    vivienda(ficha(frente, x, z, w, d, base));
    puestas++;
  }
  for (let i = 0; i < 90; i++) {
    const x = -62 + azar() * 116,
      z = -52 + azar() * 94;
    if (!libre([x - 0.8, z - 0.8, x + 0.8, z + 0.8])) continue;
    const y = altura(x, z);
    if (i % 3 === 0) {
      // Pino canario: tronco alto y copas a manojos.
      const h = 4 + azar() * 3;
      pieza(poste, '#5e4535', x, y + h / 2, z, 0.3, h, 0.3);
      for (let k = 0; k < 4; k++)
        pieza(esfera, k % 2 ? '#35502f' : '#41603a', x + (azar() - 0.5) * 1.2, y + h - 0.6 + k * 0.5, z + (azar() - 0.5) * 1.2, 1.2 - k * 0.2, 0.7, 1.2 - k * 0.2);
    } else if (i % 3 === 1) {
      // Tunera: palas verdes apiladas.
      for (let k = 0; k < 5; k++)
        pieza(esfera, '#6f8a4a', x + (azar() - 0.5) * 0.8, y + 0.4 + k * 0.28, z + (azar() - 0.5) * 0.5, 0.36, 0.42, 0.1, 0, azar() * 3);
    } else pieza(esfera, i % 2 ? '#7d8a55' : '#68794a', x, y + 0.25, z, 0.6 + azar() * 0.5, 0.45, 0.6 + azar() * 0.4);
  }

  // Casas de la ladera lejana. Las fachadas dan al barranco y las
  // paredes de piedra de los huertos dibujan las curvas de nivel.
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 17; i++) {
      const z = i * 3.64 - 28.6;
      const x = 40.62 + k * 5.96 + 1.46 * Math.cos(z * 0.15 + k);
      const y = altura(x, z);
      pieza(caja, '#70605b', x, y - 0.221, z, 0.317, 1.412, 3.84, -0.128, -0.219 * Math.sin(z * 0.15 + k));
      if ((i + k) % 4 === 2 || k === 2) {
        for (let h = 0; h < 3; h++)
          pieza(esfera, h % 2 ? '#6d8140' : '#486b43', x - 0.62, y + 0.1, z - 1 + h, 0.87, 0.66, 0.88);
        continue;
      }
      if ((k * 7 + i) % 3 === 0) continue;
      const alto = 1.72 + ((i + 2 * k) % 5) * 0.42;
      const xc = x + 2, base = altura(xc, z);
      bloque(muros, xc, base + (alto - 3) / 2, z, 3.022, alto + 3, 3.111);
      if (i % 3) tejado(xc, base + alto, z, 3.242, 3.315, 0.76);
      else pieza(caja, '#faeed5', xc, base + alto, z, 3.25, 0.144, 3.325);
      for (const lado of [-1, 1])
        pieza(caja, '#38585a', xc - 1.513, base + alto - 0.817, z + lado * 0.773, 0.069, 0.756, 0.579);
    }
  }

  // --- Mar de nubes al nordeste, por debajo del pueblo: la bruma de las medianías ---
  const nubes: T.BufferGeometry[] = [];
  // Bancos de bruma con el borde transparente, visibles al sobrevolar
  // el barranco. La cara superior recibe la luz del atardecer.
  for (let i = 0; i < 31; i++) {
    const g = new T.PlaneGeometry(2, 2, 8, 6).rotateX(-Math.PI / 2);
    const p = g.getAttribute('position'), colores = new T.BufferAttribute(new Float32Array(p.count * 4), 4);
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j), z = p.getZ(j);
      const volumen = Math.max(0, 1 - x*x - z*z) * (0.798 + 0.202 * Math.cos(i + x * 8 + z * 3));
      p.setY(j, volumen);
      colores.setXYZW(j, 1, 1, 1, volumen);
    }
    g.scale(9 + azar() * 10, 0.82 + azar() * 1.24, 4 + azar() * 6);
    g.rotateY(-0.49 + 0.21 * azar());
    g.translate(13 + azar() * 61, -14 + azar() * 3.14, -73 + azar() * 45);
    g.setAttribute('color', colores);
    g.computeVertexNormals();
    nubes.push(g);
  }
  const nube = new T.MeshStandardMaterial({ color: '#fff6ea', vertexColors: true, transparent: true, opacity: 0.263, depthWrite: false, roughness: 1 });
  const merged = mergeGeometries(nubes);
  const bruma = superficie(merged, nube, 0, 0, 0, 1, 1, 1, 8);
  bruma.castShadow = false;
  for (const g of [...nubes, merged]) g.dispose();

  cocer(muros, encalado, 2.6);
  cocer(piedra, mamposteria, 1.6);
  cocer(tejados, teja, 1.85);

  return {
    amarres: [], enSeco: [], hitos,
    recortables: [encalado, mamposteria, teja, tierra, gris, ...torre.materiales],
    actualizar(dt, tiempo, _pos, _hablando, _npc, reducir, _fase, _viajero, detalle) {
      const seguir = detalle?.tema === 'vencejo';
      if (!reducir) {
        instante += dt * (seguir ? 0.163 : 1);
        aves.forEach((ave, i) => vuelo.colocar(ave, instante, i));
      }
      if (seguir) {
        const { x, y, z } = aves[0].cuerpo.position;
        Object.assign(detalle, { x, y, z });
      }
      if (reducir) return;
      torre.marcar(tiempo);
      bruma.position.x = Math.sin(tiempo * 0.029) * 7.6;
      bruma.position.z = Math.cos(tiempo * 0.046) * 3.67;
    },
  };
}
