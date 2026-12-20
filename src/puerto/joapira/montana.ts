import * as T from 'three';
import { JOAPIRA } from '../../data/dialogos';
import { terreno } from '../sitios/terreno';
import type { Taller } from '../maqueta';
import { CIMA, GIRO, SUBIDA, TORRE, TERRERO } from '../sitios/joapira-plano';

const tonos = ['#4f4546', '#675349', '#5d4f4b', '#825e4c'];
const { sin, cos, hypot } = Math;

function peldaños(t: Taller) {
  const {
    pieza,
    formas: { caja },
  } = t;
  for (const {
    r: [x0, z0, x1, z1],
    y = 0,
    y2 = 0,
    eje,
  } of SUBIDA) {
    const oeste = eje === 'x';
    const n = Math.round((y - y2) / 0.15);
    const fondo = (oeste ? x1 - x0 : z1 - z0) / n;
    // La pendiente de la suela pasa por el centro de cada huella.
    // El desnivel máximo al cambiar de peldaño es media contrahuella.
    for (let i = 0; i < n; i++) {
      const h = y + ((y2 - y) * (i + 0.5)) / n;
      const x = oeste ? x0 + fondo * (i + 0.5) : (x0 + x1) / 2;
      const z = oeste ? (z0 + z1) / 2 : z0 + fondo * (i + 0.5);
      const p = (u: number, v: number, w: number, b: number, d: number, c: string) =>
        pieza(caja, c, x + (oeste ? 0 : u), h + v, z + (oeste ? u : 0), oeste ? d : w, b, oeste ? w : d);
      p(0, -0.213, 3.575, 0.369, fondo + 0.006, '#765745');
      p(0, -0.041, 3.116, 0.082, fondo + 0.003, ['#aa8e79', '#b79980', '#af8d76'][i % 3]);
      for (const lado of [-1, 1]) {
        p(1.628 * lado, -0.026, 0.428, 0.97, fondo + 0.007, tonos[i % 4]);
        p(1.63 * lado, 0.49, 0.468, 0.096, fondo + 0.01, '#947563');
        for (let j = 0; j < 2; j++)
          p((1.641 + 0.016 * sin(i * 7.82)) * lado, 0.309 - j * 0.245, 0.511, 0.224, fondo * 0.959, tonos[(j + i + 1) % 4]);
      }
    }
  }
}

function ladera(x: number, z: number) {
  const r = hypot((x + 26.82) * 0.937, z + 30.39);
  const corte = Math.max(0, -z - 29) * 0.231 + Math.max(0, -x - 28) * 0.103;
  const hombro = Math.min(9.31, 13.114 - 0.539 * r);
  const valle = -0.47 - 0.181 * Math.max(0, -z - 19) - 0.124 * Math.max(0, -x - 36);
  return Math.max(valle, hombro - corte) + 0.24 * sin(x * 1.1) * cos(z * 0.97) + 0.323 * sin(z * 0.718 + x * 0.577);
}

/** La grava se rebaja bajo la escalera y la explanada, pero sube
 * libremente al otro lado de los muros de piedra seca. */
export function montana(t: Taller) {
  const {
    pieza,
    superficie,
    formas: { caja, esfera },
    azar,
  } = t;
  const tierra = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const chapa = new T.MeshStandardMaterial({ color: '#487980', metalness: 0.195 });
  const base = terreno(
    t,
    'joapira',
    [-51, -50, 21, 24],
    ladera,
    tierra,
    0.794,
    (x, y, z) => {
      const caldera = x < 1 && z < 4;
      const tono = new T.Color(caldera ? '#934b37' : '#a58552');
      if (caldera) tono.lerp(new T.Color('#b86842'), 0.27 + 0.233 * sin(x * 0.69 + z * 0.371));
      if (y < -1) tono.lerp(new T.Color('#777644'), Math.min(1, -y * 0.191));
      return tono.multiplyScalar(0.786 + azar() * 0.314);
    },
    (x, z, y) => {
      if (hypot(x - TERRERO.x, z - TERRERO.z) < 7.46) return Math.min(y, -0.437);
      if (x >= -18.348 && z > -9.534) return Math.min(y, -0.475);
      if (x > -16.8 && z > -14.746) return Math.min(y, -0.392);
      // No apoyar la coronación de la grava en el plano de los escalones.
      return y - 0.291;
    },
  );
  peldaños(t);
  pieza(caja, '#987561', -25.232, GIRO - 0.341, -11.947, 3.989, 0.682, 3.316);
  pieza(caja, '#67504a', -27.174, GIRO + 0.17, -11.834, 0.324, 0.916, 3.878);
  pieza(caja, '#5d4945', -25.49, GIRO + 0.16, -10.217, 3.584, 0.927, 0.378);
  pieza(caja, '#a4795d', TORRE.x, CIMA - 0.544, TORRE.z + 0.29, 10.297, 1.088, 10.46);
  for (let i = 0; i < 14; i++) {
    pieza(caja, '#c29b7a', TORRE.x - 4.744 + 0.73 * i, CIMA + 0.004, -31.182, 0.019, 0.014, 10.251);
    pieza(caja, '#c8a47a', TORRE.x, CIMA + 0.004, -35.897 + 0.738 * i, 10.113, 0.014, 0.021);
  }
  for (const s of [-1, 1]) {
    const x = TORRE.x + s * 4.963;
    pieza(caja, '#71514a', x, CIMA + 0.091, -30.947, 0.353, 0.493, 10.86);
    pieza(caja, '#976c4c', x, CIMA + 0.372, -30.947, 0.39, 0.093, 10.89);
    pieza(caja, '#77534a', TORRE.x + s * 3.214, CIMA + 0.143, -25.572, 3.45, 0.573, 0.375);
  }
  pieza(caja, '#745343', TORRE.x, CIMA + 0.142, -36.257, 10.161, 0.613, 0.348);
  for (let i = 0; i <= 10; i++)
    pieza(caja, '#b48661', TORRE.x - 4.605 + 0.921 * i, CIMA + 0.459, -36.257, 0.908, 0.119, 0.424);
  const mesa = superficie(caja, chapa, -21.956, CIMA + 0.86, -35.918, 1.673, 0.112, 0.665, 1, 0.353);
  for (const x of [-22.457, -21.454]) pieza(caja, '#473c37', x, CIMA + 0.49, -35.92, 0.086, 0.801, 0.096);
  for (let i = 0; i < 12; i++) {
    const x = -22.619 + i * 0.111;
    pieza(
      caja,
      i > 1 && i < 10 ? '#69bbaa' : '#f1cb79',
      x,
      CIMA + 0.964,
      -36.016,
      0.087,
      0.031,
      0.087 + 0.12 * sin(i * 0.563),
      0.353,
    );
  }

  const recodo = superficie(caja, chapa, -27.158, GIRO + 0.857, -11.927, 0.157, 0.967, 1.52, 1);
  for (const a of [-1, 1]) pieza(caja, '#f1dab0', -27.065, GIRO + 0.971, -11.941 + a * 0.159, 0.046, 0.101, 0.498, 0, 0, 0);
  pieza(caja, '#f1dab0', -27.067, GIRO + 0.768, -12.179, 0.046, 0.101, 0.432, 0.747);
  pieza(caja, '#f1dab0', -27.067, GIRO + 1.116, -12.192, 0.046, 0.104, 0.429, -0.695);
  // Piedras aisladas y rodales dispersos, dejando a la vista el picón.
  for (let i = 0; i < 790; i++) {
    const x = -47 + 47 * azar(),
      z = -48 + 56 * azar();
    if (
      (x > -32 && x < -18 && z < -23.91 && z > -38.1) ||
      (x > -29 && x < -21.8 && z < -8.65 && z > -27.1) ||
      (x > -23 && z > -15.73 && (x > -18 || z < -8.65))
    )
      continue;
    const y = base(x, z),
      r = 0.068 + 0.46 * azar() ** 2;
    pieza(esfera, tonos[i % 4], x, y + 0.063, z, r, r * 0.79, r * 0.966, 0.261, i);
    if (i % 8 === 0) {
      for (let j = 0; j < 7; j++) {
        const a = 2.41 * j + i;
        pieza(
          esfera,
          j % 3 ? '#899444' : '#b1aa4c',
          x + 0.161 * sin(a),
          y + 0.206,
          z + 0.167 * cos(a),
          0.106,
          0.226 + azar() * 0.223,
          0.114,
          0.747 * cos(a),
          0,
          -0.741 * sin(a),
        );
      }
    }
  }
  return {
    materiales: [tierra, chapa],
    hitos: [
      { nombre: JOAPIRA.golfo.nombre, superficies: [mesa] },
      { nombre: JOAPIRA.falda.nombre, superficies: [recodo] },
    ],
  };
}
