import type * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { grupo, tallerSalon, cal, nogal, tea, junco, caoba } from '../../pena/madera';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { PISOS, CODO, RAMPA, EJES, TAJOS, ORILLA } from '../../../sistemas/PasosDeSal';
const { sin, cos, PI } = Math;
export const basalto = '#443745',
  almagre = '#ad5740',
  laton = '#ffc249',
  verde = '#147f7a',
  coral = '#e94b33',
  tierra = '#c67647';
export const andenes = [0, CODO, RAMPA];
export function tallerDeSal() {
  const o = tallerSalon(false);
  const canto = new RoundedBoxGeometry(1, 1, 1, 1, 0.144),
    losa = new RoundedBoxGeometry(1, 1, 1, 1, 0.062);
  const roca = () => [basalto, '#54404a', '#836057', '#594651', '#704d48', '#784e45'][Math.floor(o.azar() * 6)];
  function laja(color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    o.p(color, x, y, z, w, h, d, losa);
  }
  function cerrar() {
    o.cerrar();
    canto.dispose();
    losa.dispose();
  }
  return { ...o, canto, losa, roca, laja, cerrar };
}
export type Salero = ReturnType<typeof tallerDeSal>;
// Dos depósitos escalonados con el frente de basalto y albardillas de cal.
export function muros(o: Salero, g: T.Group) {
  const { p, azar, canto, bola, laja, roca } = o;
  function cantoLargo(x: number, y: number, z: number, w: number, d: number, oscuro = false) {
    const f = w > d,
      n = Math.ceil((f ? w : d) / 0.68);
    p(basalto, x, (y - 1.223) * 0.5, z, w, y + 1.049, d);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n - 0.5;
      const a = x + (f ? u * w : 0),
        b = z + (f ? 0 : u * d);
      const color = oscuro ? '#ac6451' : i % 4 ? '#f4d8ac' : '#f9e7be';
      p(color, a, y - 0.066, b, (f ? w / n - 0.011 : w) + 0.061, 0.132, (f ? d : d / n - 0.011) + 0.061, canto);
      if (f && z > 0) {
        for (let l = 0; l <= 2; l++) {
          p(
            roca(),
            a + 0.074 * (azar() - 0.5),
            y - 0.288 - l * 0.327,
            b + d * 0.485,
            w / n + 0.122,
            0.377,
            0.206,
            bola,
            azar() * PI,
            0,
            0.24 * (azar() - 0.5),
          );
        }
      }
    }
  }
  for (const i of [0, 1]) {
    const x = (andenes[i] + andenes[i + 1]) / 2,
      y = PISOS[i],
      alto = PISOS[i + 1];
    laja('#633d39', x, y - 0.796, 0, 6.389, 1.022, 8.489);
    for (const l of [-1, 1]) cantoLargo(x, alto + 0.012, l * 4.226, CODO, 0.354);
    // Las esquinas oscuras dan profundidad al agua.
    for (const l of [-1, 1])
      for (let n = 0; n < 11; n++) {
        const a = x + (azar() - 0.5) * 5.359;
        p(roca(), a, y + 0.111, l * (4.011 - 0.116 * azar()), 0.356, 0.295, 0.548, bola, 0, a);
      }
    for (let n = 0; n < 21; n++) {
      const u = (n - 10) * 0.321;
      p(roca(), x + u, y - 0.465, 4.291, 0.481, 0.674, 0.552, bola, u, u * 0.391);
    }
  }
  for (const i of [0, 1, 2]) {
    const x = andenes[i],
      y = PISOS[i],
      ancho = i === 2 ? 1.245 : 1.393;
    laja(basalto, x, (y - 1.263) / 2, 0, ancho, y + 1.21, 8.821);
    for (let n = 0; n < 13; n++) {
      const z = (n - 6) * 0.661;
      laja(n % 3 ? '#dca779' : '#eec298', x, y - 0.091, z, ancho + 0.056, 0.182, 0.66);
      for (const v of [-1, 1]) p('#ffdfaa', x + v * (ancho * 0.5 - 0.057), y + 0.011, z, 0.059, 0.009, 0.614);
    }
    if (i !== 0) continue;
    for (let n = 0; n < 16; n++) {
      const z = (n - 7.5) * 0.546;
      p(roca(), -0.776, y - 0.308, z, 0.675, 0.624, 0.76, bola, 0.182 * n, n);
      p(roca(), -0.726, y - 0.054, z, 0.417, 0.193, 0.496, bola, 0.043, n);
    }
    // Tablones gastados de la entrada, con clavos de latón.
    for (let i = 0; i < 9; i++) {
      const z = ORILLA + 0.532 - i * 0.382;
      laja(i % 2 ? tierra : '#d99052', 0, 0.006, z, 1.356, 0.032, 0.361);
      for (const l of [-1, 1]) p(nogal, 0.55 * l, 0.026, z, 0.045, 0.009, 0.045, bola);
    }
  }
  const y = PISOS[2];
  laja('#7d4a3c', 16.839, (y - 1.632) * 0.5, 0, 9.288, y + 0.812, 8.777);
  laja('#ca8057', 16.88, y - 0.863, 0, 9.294, 0.183, 8.492);
  for (const l of [-1, 1]) cantoLargo(17.247, y - 0.16, 4.164 * l, 8.227, 0.393);
  cantoLargo(21.316, y - 0.16, 0, 0.306, 8.179);
  for (const q of TAJOS) {
    laja('#93482e', q.x, y - 0.717, q.z, 2.52, 0.411, 2.998);
    for (const d of [-1, 1]) {
      cantoLargo(q.x + d * 1.161, y - 0.126, q.z, 0.149, 2.828);
      cantoLargo(q.x, y - 0.126, q.z + d * 1.329, 2.274, 0.174);
    }
  }
  for (const x of EJES) {
    cantoLargo(x, y - 0.009, 0, 1.101, 8.519);
    for (let n = 0; n < 19; n++) {
      const z = (n - 9) * 0.426;
      laja(n % 4 ? '#e7b580' : '#ce915e', x, y - 0.061, z, 1.082, 0.126, 0.42);
    }
  }
  for (let n = 0; n < 15; n++) {
    const x = RAMPA + 0.249 + n * 0.394;
    laja(n % 2 ? tea : '#c27a3c', x, y - 0.079, 0, 0.384, 0.172, 1.019);
    for (const l of [-1, 1]) p(caoba, x, y + 0.015, l * 0.373, 0.044, 0.014, 0.042, bola);
  }
  o.unir(g);
}

export function corchos(o: Salero, g: T.Group) {
  const { p, cilindro, canto, aro, unir } = o;
  const balsas = [1, 2, 4, 5].map(i => {
    const tabla = grupo(g);
    tabla.name = 'Corcho ' + i;
    p('#543828', 0, -0.116, 0, 1.414, 0.216, 1.414, cilindro);
    p('#b47138', 0, -0.071, 0, 1.367, 0.091, 1.367, cilindro);
    for (let k = -2; k < 3; k++) {
      const d = 1.376 - 0.137 * k * k;
      p(k % 2 ? '#dd934a' : junco, k * 0.258, -0.032, 0, 0.254, 0.067, d, canto);
      for (const l of [-1, 1]) p('#713528', k * 0.258, 0.002, l * (d / 2 - 0.121), 0.046, 0.012, 0.046, cilindro);
    }
    p('#873e29', 0, -0.039, 0, 1.419, 1.419, 1.215, aro, PI / 2);
    p(i === 1 ? '#ff8b38' : verde, 0, 0.015, 0, 0.812, 0.025, 0.812, cilindro);
    p(cal, 0, 0.026, 0, 0.63, 0.63, 0.628, aro, PI / 2);
    for (const l of [-1, 1]) p('#fffde5', 0, 0.04, l * 0.089, 0.313, 0.018, 0.077, canto, 0, l * 0.591);
    unir(tabla);
    const espuma = grupo(g);
    for (let n = 0; n < 15; n++) {
      const a = (PI * 2 * n) / 15;
      p(
        n % 2 ? '#d9fff6' : '#fff4cd',
        cos(a) * 0.712,
        0,
        sin(a) * 0.712,
        0.136,
        0.043,
        0.194 + 0.142 * o.azar(),
        o.bola,
        0,
        -a,
      );
    }
    unir(espuma);
    return { i, tabla, espuma };
  });
  return (j: AguaQueSube, t: number) => {
    for (const { i, tabla, espuma } of balsas) {
      const { x, y, z } = j.plataforma(i);
      tabla.position.set(x, y, z);
      tabla.rotation.z = j.indice === i ? 0.012 * sin(4 * t) : 0.032 * sin(3 * t + i);
      tabla.rotation.x = 0.021 * cos(5.31 * t + 0.3 * i);
      espuma.position.set(x, j.nivel(i > 3 ? 1 : 0) + 0.034, z);
      espuma.rotation.y = 0.041 * t + i;
      espuma.scale.setScalar(1.034 + 0.061 * sin(3 * t + i));
    }
  };
}
