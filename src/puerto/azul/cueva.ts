import * as T from 'three';
import { NIVEL_MAR } from '../oleaje';
import { AZUL } from '../../data/dialogos';
import type { Obras } from '../sitios/pinar-taller';
import { LAVA, MOJADA, OCRE, type Colada, type XYZ } from './risco';

const { cos, sin, PI, abs } = Math;
const { lerp } = T.MathUtils;

/** Ojo de la colada, visto desde dentro. Tres perfiles de la bóveda y
 * dos labios irregulares se reúnen encima de la lámina del Charco Azul. */
function boveda(o: Obras, l: Colada) {
  const { azar } = o.t;
  let antes: XYZ[] = [];
  const borde = [
    0.26, 0.7, 0.98, 1.11, 1.06, 1.09, 1, 0.95, 0.94, 1.03, 0.96, 1.1, 0.893, 0.967, 0.92, 1.03, 0.94, 0.854, 0.737, 0.735, 0.624,
  ];
  for (let i = 0; i < borde.length; i++) {
    const u = i / (borde.length - 1),
      a = u * PI;
    const c = cos(a),
      s = sin(a);
    const x = -20.978 + 4.65 * c + 0.317 * s;
    const y = -1.227 + 5.677 * s * (0.37 * borde[i] + 0.63) - 0.357 * c - 0.133 * sin(4 * a);
    const h = 3.748 + 2.812 * s + 0.696 * c + 0.748 * azar();
    const z = -2.77 + 0.64 * abs(c) + 0.397 * sin(3 * a);
    const frente = [x + 0.24 * c, y + 0.526 + azar() * 0.354, z + 2.126 + azar() * 0.722] as XYZ;
    const seccion: XYZ[] = [
      frente,
      [x + 0.311 * c, y, z + 0.92 + 0.137 * azar()],
      [x - 0.18 * c, y + 0.16 + azar() * 0.25, z - 0.24],
      [x + 0.29 * c, y + 0.421 + azar() * 0.651, z - 1.837 - 0.47 * azar()],
      [x + 0.61 * c, y + 0.876 + azar() * 0.89, z - 2.418 - 0.54 * azar()],
      [x + 1.376 * c, h - 0.83, z - 2.37],
      [x + 1.533 * c, h + 0.39 * azar(), z - 0.44],
      [x + 1.089 * c, h - 0.136, z + 1.724 + azar() * 0.741],
      [x + 0.723 * c, lerp(h, y, 0.366), z + 2.627 + azar() * 0.64],
      [x + 0.371 * c, lerp(h, y, 0.692), z + 2.827 + azar() * 0.55],
    ];
    if (i > 0)
      for (let k = 0; k < seccion.length; k++) {
        const j = (k + 1) % seccion.length;
        const luz = k < 3 ? 0.69 : k < 5 ? 0.805 : k < 8 ? 1.17 : 0.936;
        const tinta = k < 3 ? ['#394053', '#303b4b', '#365065', '#304757', '#333444'] : k === 8 && azar() > 0.5 ? OCRE : LAVA;
        l.paño(antes[k], antes[j], seccion[j], seccion[k], l.tono(tinta), luz);
      }
    antes = seccion;
    if (i > 1 && i < 19) {
      const [x0, y0, z0] = frente;
      l.bloque(
        x0 + 0.56 * c,
        z0 - 0.057,
        y0 - 0.146,
        h - 0.157,
        0.533 + 0.413 * azar(),
        0.321 + 0.43 * azar(),
        i % 4 ? LAVA : OCRE,
      );
      l.bloque(x + 1.399 * c, z - 0.27, h - 1.34, h + 0.797 * azar(), 1.033, 0.867);
    }
  }
  for (let i = 0; i < 58; i++) {
    const x = -26.95 - azar() * 4.237,
      z = 5.16 - 15.31 * azar();
    const y = 2.67 + 2.64 * cos(0.447 * z) + 2.53 * azar();
    l.bloque(x, z, -2, Math.max(0.126, y), 1.296, 1.62, LAVA);
  }
  // Zapata estrecha entre las dos aguas. El último canto queda al
  // oeste de la senda y deja pasar la vista por el hueco de la bóveda.
  for (let i = 0; i < 20; i++) {
    const z = -0.176 - azar() * 6.67;
    const x = -16.414 - (z > -3.72 ? 0.34 : 0.087) + 0.95 * azar();
    l.bloque(x, z, -2, 1.39 + 2.93 * azar(), 0.612 + azar() * 0.582, 0.623 + azar() * 0.55);
  }
  // Crestas de roca en la base. El zócalo recibe la salpicadura
  // y tapa los extremos de los prismas que asoman sobre la poza.
  for (let i = 0; i < 36; i++) {
    const a = (PI * i) / 18;
    const x = (i % 2 === 0 ? -25.841 : -15.665) + 1.219 * cos(a),
      z = -2.217 + 2.921 * sin(a);
    l.bloque(x, z, -2.36, 0.213 + 1.38 * azar(), 0.577 + 0.231 * azar(), 0.673, MOJADA);
  }
  const b = l.fundir(AZUL.arco.nombre, 2.733);
  const reflejo = new T.PointLight(0x20dbff, 14, 9, 1.61);
  reflejo.position.set(-19.72, 0.37, -2.36);
  o.t.escena.add(reflejo);
  (b.material as T.MeshStandardMaterial).emissive.setRGB(0.001, 0.002, 0.006);
  return (t: number, reducir: boolean, noche: number) => {
    const brillo = reducir ? 1 : 1 + 0.104 * cos(1.634 * t) + 0.086 * sin(t * 0.71);
    reflejo.intensity = (14 - 7 * noche) * brillo;
  };
}

function columnas(o: Obras, l: Colada) {
  const { azar } = o.t;
  // Los basamentos negros y mojados quedan por debajo de los prismas.
  for (let j = 0; j < 35; j++) {
    const a = (PI * 2 * j) / 35;
    l.bloque(13.974 + 4.18 * cos(a), -6.47 + 3.066 * sin(a), -2.46, 0.207 + azar(), 0.822 + azar() * 0.51, 1.24, MOJADA);
  }
  l.bloque(14, -6.47, -2.33, 2.617, 4.117, 3.389);
  const paleta = ['#5f5153', '#695856', '#6c6464', '#584d51', '#796053', '#746361'];
  for (let j = -4; j <= 4; j++)
    for (let i = -5; i <= 5; i++) {
      const dx = 0.749 * (i + (j % 2) * 0.5),
        dz = 0.655 * j,
        u = Math.hypot(dx, dz * 1.231);
      if (u > 4.324) continue;
      const h = 6.346 - 0.215 * u * u + 0.417 * dx + 0.62 * azar();
      const x = 14.136 + dx,
        z = -6.531 + dz;
      const n = 1.327 + azar();
      l.bloque(x, z, -1.23, Math.min(n, h), 0.44, 0.44, MOJADA, true);
      if (h > n) l.bloque(x, z, n - 0.05, h, 0.427, 0.43, paleta, true);
      if (h > 4.123 && azar() < 0.83) l.bloque(x, z, h - 0.316, h + 0.574 * azar(), 0.561, 0.51, azar() < 0.27 ? OCRE : LAVA);
    }
  l.fundir(AZUL.roque.nombre);
}

/** Cantos de Los Mimbres y la rompiente. */
export function charcos(o: Obras, l: Colada) {
  const { azar } = o.t;
  // El borde queda interrumpido en varios puntos por la marejada.
  for (let i = 0; i < 68; i++) {
    const x = -12.3 + 14.2 * azar(),
      z = -7.63 - 0.77 * cos(x * 0.55) + 0.49 * azar();
    l.bloque(x, z, -2.1, -0.595 + azar() * 0.812, 0.841, 0.71, MOJADA);
  }
  for (let i = 0; i < 35; i++) {
    const x = 1.95 + azar() * 1.43,
      z = -9.56 + 10.96 * azar();
    l.bloque(x, z, -2.2, -0.37 + azar() * 0.933, 0.637, 0.761, MOJADA);
  }
  for (let i = 0; i < 40; i++) {
    const x = -2.31 + 6.6 * azar(),
      z = -11.044 + 1.926 * azar();
    l.bloque(x, z, -2.1, 0.742 + 0.67 * cos(x) + 0.722 * azar(), 1.02, 1.351, x > 1.3 ? LAVA : MOJADA);
  }
  // Un raso de antiguos callaos aflora por fuera del ojo.
  for (let i = 0; i < 27; i++)
    l.bloque(-24.44 + 10.57 * azar(), -7.49 - 0.56 * azar(), -2.1, -0.593 + azar() * 0.29, 0.878, 0.62, MOJADA);
  for (let i = 0; i < 47; i++) {
    const x = -24 + azar() * 31;
    if (x > -6.31 && x < -2.96) continue;
    l.bloque(x, x < -13 ? 3.322 : 2.273, -1.56, -0.113 + 0.244 * azar(), 0.479, 0.49, MOJADA);
  }
  o.tocar(AZUL.mimbres.nombre, '#72625d', -4.64, -0.226, 1.782, 3.35, 0.124, 1.22);
  for (let i = 0; i < 6; i++) {
    const y = 0.326 - 0.206 * i;
    o.tocar(AZUL.mimbres.nombre, i % 2 ? '#b8a695' : '#c6b59d', -4.64, y - 0.158, 2.256 - 0.344 * i, 2.78, 0.292, 0.355);
  }
  for (const x of [-6.081, -3.199]) {
    o.cal(x, -0.536, 1.58, 0.22, 1.252, 1.932, '#756966');
    for (const z of [0.61, 2.026]) o.barra('#c8d1c8', [x, -0.21, z], [x, z * 0.718 - 0.028, z], 0.081);
    o.barra('#e4ede6', [x, 0.41, 0.61], [x, 1.427, 2.026], 0.092);
  }
  l.fundir(AZUL.mimbres.nombre);
  // Solo para rayos. Bajo cada poza el mar sigue siendo un continuo
  // con la misma reflexión. El viajero no abandona el borde transitable.
  for (const [nombre, x, z, w, d] of [
    [AZUL.mimbres.nombre, -4.88, -2.61, 12.25, 9.33],
    [AZUL.arco.nombre, -19.483, -1.69, 10.82, 9.19],
  ] as const) {
    const agua = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial());
    agua.rotation.x = -Math.PI * 0.5;
    agua.position.set(x, NIVEL_MAR, z);
    agua.visible = false;
    o.t.escena.add(agua);
    o.marcar(nombre, agua);
  }
  columnas(o, l);
  return boveda(o, l);
}
