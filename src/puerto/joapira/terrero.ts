import * as T from 'three';
import type { Taller } from '../maqueta';
import { TERRERO } from '../sitios/joapira-plano';
import { JOAPIRA } from '../../data/dialogos';

const { PI, cos, sin } = Math;
const { x, z } = TERRERO;

/** Media luna abierta hacia la pared de El Golfo. Se entra por la
 * abertura de la plaza sin saltar ninguna grada. */
export function terrero(t: Taller) {
  const {
    pieza,
    superficie,
    formas: { caja, poste },
    azar,
  } = t;
  const arena = new T.MeshStandardMaterial({ color: '#e4b46f', roughness: 1 });
  const circulo = new T.CylinderGeometry(4.361, 4.478, 0.749, 56);
  const pista = superficie(circulo, arena, x, -0.368, z, 1, 1, 1, 3.8);
  circulo.dispose();
  for (let i = 0; i < 273; i++) {
    const a = azar() * 2 * PI,
      r = Math.sqrt(azar()) * 4.137;
    pieza(
      caja,
      i % 3 ? '#dca964' : '#f6ce86',
      x + sin(a) * r,
      0.01,
      z + cos(a) * r,
      0.02 + 0.11 * azar(),
      0.014,
      0.033,
      0,
      a,
    );
  }
  for (const r of [3.2, 3.626]) {
    const linea = new T.RingGeometry(r - 0.044, r + 0.044, 64);
    pieza(linea, '#fff1c8', x, 0.021, z, 1, 1, 1, -PI / 2);
    linea.dispose();
  }
  for (const g of [0, PI / 2]) pieza(caja, '#fff8dd', x, 0.023, z, 0.522, 0.012, 0.074, 0, g);
  const bloque = (a: number, r: number, c: string, y: number, w: number, h: number, b: number) =>
    pieza(caja, c, x + r * sin(a), y, z + r * cos(a), w, h, b, 0, a);

  for (let j = 0; j < 39; j++) {
    const a = -0.471 - j * 0.108;
    for (let i = 0; i < 5; i++) {
      const r = 4.556 + 0.545 * i,
        h = 0.284 + i * 0.374;
      const paso = j === 9 || j === 10 || j === 25 || j === 26;
      bloque(a, r, paso ? '#d6a580' : '#a64334', h * 0.5 - 0.409, r * 0.119, h + 0.818, 0.586);
      bloque(a, r - 0.007, paso ? '#f0d2a4' : '#d26448', h + 0.048, r * 0.111, 0.102, 0.557);
      if (paso) bloque(a, r - 0.189, '#e3bd98', h - 0.099, r * 0.113, 0.181, 0.35);
      else bloque(a, r - 0.248, i % 2 ? '#f6c59c' : '#ef9b6b', h + 0.091, r * 0.108, 0.04, 0.063);
    }
    bloque(a, 7.049, '#fff5de', 0.338, 0.833, 4.592, 0.221);
    bloque(a, 7.045, '#c66444', 2.641, 0.843, 0.131, 0.289);
    // Por la parte de la plaza se ven las ventanas corridas y el alero.
    if (j < 11) {
      bloque(a, 7.19, '#384449', 1.494, 0.598, 0.366, 0.16);
      bloque(a, 7.294, '#e6c19a', 1.282, 0.657, 0.089, 0.256);
      if (j === 2 || j === 6) bloque(a, 7.228, '#493830', 0.662, 0.611, 1.324, 0.16);
    }
  }
  for (const s of [-1, 1]) {
    const a = s === 1 ? 0.593 : -2.618;
    const px = x + 7.61 * sin(a),
      pz = z + 7.61 * cos(a);
    pieza(poste, '#464443', px, 3.461, pz, 0.085, 7.229, 0.09);
    pieza(caja, '#3f4240', px, 7.032, pz, 1.16, 0.532, 0.209, 0, a);
    for (const d of [-0.365, 0, 0.365])
      pieza(
        caja,
        '#fff1c3',
        px + d * cos(a) - 0.116 * sin(a),
        7.063,
        pz - d * sin(a) - 0.116 * cos(a),
        0.288,
        0.362,
        0.089,
        0,
        a,
      );
  }
  for (let i = 0; i < 18; i++) {
    const a = 0.463 + i * 0.077;
    bloque(a, 4.61, '#fff2e1', -0.304, 0.456, 1.122, 0.348);
    bloque(a, 4.6, '#ad4837', 0.278, 0.456, 0.07, 0.372);
    if (i % 2 === 0) bloque(a, 4.556, '#18565d', 0.601, 0.044, 0.677, 0.041);
    bloque(a, 4.556, '#276a67', 0.941, 0.427, 0.051, 0.041);
  }
  return { material: arena, hito: { nombre: JOAPIRA.arena.nombre, superficies: [pista] } };
}
