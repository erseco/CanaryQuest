import * as T from 'three';
import type { Piezas } from './canteria';
import { ALCORQUES, EJE, ESTE, LUZ, PIES, TESTERO, CRUCERO, BRAZO } from './pasos';

const lajas = ['#a88064', '#b89074', '#cfab85', '#c59b72', '#b68968', '#dcbf91'];
const grava = ['#bc9075', '#bf936f', '#c69876', '#b68d69', '#c39771', '#c08d69'];
const hojas = ['#526034', '#70813e', '#8b9b42', '#3e653d', '#809537', '#516d30', '#65742e'];
const { cos, sin, PI } = Math;

export function patio({ pieza: p, reunir, bola, cubo }: Piezas, nave: T.Group) {
  let semilla = 634991;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const suelo = new T.PlaneGeometry();
  function losas(x0: number, z0: number, x1: number, z1: number, celdas: number, filas: number, dentro: boolean) {
    const w = (x1 - x0) / celdas,
      d = (z1 - z0) / filas;
    p(dentro ? '#966b52' : '#896347', (x0 + x1) / 2, -0.141, (z0 + z1) / 2, x1 - x0, 0.263, z1 - z0);
    for (let i = 0; i < filas; i++)
      for (let j = 0; j < celdas; j++) {
        const x = x0 + (j + 0.5) * w,
          z = z0 + (i + 0.5) * d;
        const paleta = dentro && Math.abs(z - EJE) > 1.24 && Math.abs(x - 10.924) > 1.17 ? grava : lajas;
        const borde = !dentro && (i % 7 === 0 || j % 9 === 1);
        const color = borde ? '#916955' : paleta[Math.floor(azar() * paleta.length)];
        p(color, x, -0.002, z, w - 0.016, d - 0.013, 1, suelo, -PI / 2);
      }
  }
  losas(ESTE, -50, CRUCERO, -40, 23, 21, false);
  losas(CRUCERO, EJE + BRAZO, 12, -40, 7, 12, false);
  losas(ESTE, EJE - LUZ, PIES, -50, 3, 14, false);
  losas(PIES, EJE - LUZ, TESTERO, -50, 29, 13, true);
  losas(CRUCERO, EJE - BRAZO, TESTERO, EJE - LUZ, 16, 7, true);
  losas(CRUCERO, -50, TESTERO, EJE + BRAZO, 16, 7, true);
  // El brazo meridional de la iglesia comparte el límite con el patio.
  reunir(nave, false);
  suelo.dispose();
  const tronco = new T.CylinderGeometry(0.31, 0.5, 1, 7);
  for (const [x, z] of ALCORQUES) {
    p('#916746', x, 0.04, z, 2.185, 0.127, 2.188);
    for (let i = -2; i <= 2; i++)
      for (const s of [-1, 1]) {
        const piedra = () => ['#846153', '#b18160', '#583d37', '#6c483e'][Math.floor(4 * azar())];
        p(piedra(), x + i * 0.471, 0.141, z + s * 1.065, 0.461, 0.292, 0.242);
        p(piedra(), x + s * 1.065, 0.141, z + i * 0.373, 0.237, 0.293, 0.365);
      }
    const giro = azar() * 6.28;
    p('#574131', x, 0.967, z, 0.566, 1.916, 0.597, tronco, 0.091, 0.37, 0.112);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.39 + giro;
      const dx = cos(a),
        dz = sin(a),
        h = 1.383 + azar() * 0.552;
      p(
        i % 2 ? '#603f2c' : '#694a33',
        x - 0.115 + dx * 0.42,
        h + 0.418,
        z + dz * 0.42,
        0.251,
        1.641,
        0.222,
        tronco,
        0.784,
        PI / 2 - a,
      );
      for (let j = 0; j < 4; j++) {
        const d = 0.438 * j + 0.146,
          hue = hojas[(i + j) % hojas.length];
        p(
          hue,
          x + dx * d,
          h + 1.344 - 0.075 * j + azar() * 0.289,
          z + dz * d,
          1.628,
          1.231,
          1.493,
          bola,
          0.324,
          a + azar(),
          0.22,
        );
        p(
          hojas[(i * 3 + j) % hojas.length],
          x + dx * d + 0.262,
          h + 1.723 - 0.136 * j,
          z + dz * d + 0.326,
          1.151,
          0.917,
          1.271,
          bola,
          0,
          a,
          0.34,
        );
      }
    }
    for (let i = 0; i < 27; i++) {
      const a = azar() * PI * 2,
        r = 0.592 + azar() * 0.38;
      const u = x + r * cos(a),
        v = z + r * sin(a);
      p(hojas[i % 7], u, 0.224, v, 0.436, 0.335, 0.325, bola, 0.189, a);
      if (i % 4) p(i % 3 ? '#fad07a' : '#d85239', u, 0.356, v, 0.123, 0.123, 0.131, bola);
    }
  }
  tronco.dispose();
  // El patio se apoya en una pared de contención sobre el recodo del barranco.
  const largo = CRUCERO - ESTE;
  p('#704b39', ESTE + largo / 2, -1.628, -40.064, largo, 3.229, 0.579);
  p('#704b39', ESTE + largo / 2, -1.396, -39.525, largo, 3.325, 0.722);
  for (let i = 0; i < 20; i++) {
    const x = ESTE + (largo * (i + 0.5)) / 20;
    p(lajas[(3 * i + 1) % 6], x, 0.264, -39.591, largo / 20 - 0.012, 0.166, 0.496, cubo, 0, 0.033 * sin(i * 7));
    p(i % 2 ? '#93634d' : '#7f5241', x, -0.391, -39.179, largo / 20 + 0.013, 1.116, 0.162, cubo, 0, 0, 0.028);
    p(i % 4 ? '#9b7955' : '#785a38', x, -1.471, -39.157, largo / 20 + 0.033, 1.157, 0.159);
    if (i % 3 === 0)
      for (let k = -1; k <= 1; k++) {
        p(hojas[(i + k + 7) % 7], x + k * 0.147, -0.046, -39.15, 0.167, 0.619, 0.197, bola, 0.18, i, 0.669 * k);
      }
  }
  // Restos de cimientos fuera del paso y matas al pie del testero.
  for (let i = 0; i < 29; i++) {
    const x = 12.692 + (i % 13) * 0.554,
      z = -44.271 + Math.floor(i / 13) * 2.311;
    p('#815844', x, -0.113, z, 0.559, 0.565 + azar() * 0.348, 0.651, cubo, 0, 0.033);
    p(i % 2 ? '#a16a4d' : '#673e32', x, 0.17, z, 0.677, 0.413, 0.682, bola, 0.145, azar() * PI);
  }
  for (let i = 0; i < 22; i++) {
    const x = TESTERO - 0.387,
      z = EJE + (azar() - 0.5) * 5.82;
    p(i % 2 ? '#899640' : '#ad9444', x, 0.092, z, 0.22, 0.331, 0.122, bola, 0, i, 0.43);
  }
  reunir(nave);
}
