import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { flotaDeCorcho } from '../brazadas/flota';
import { GOLFO } from '../../data/dialogos';
import { aparcar } from './coches';
import { CHARCOS, DESCANSO, ORILLA, PASEO, SOLARIUM, SUELOS_MACETA } from './maceta-plano';
import { llenarVasos, losaPlana } from './vasos';
import { pleamar } from './pleamar';
import { baranda, posteSendero } from './puntagrande';
import { losa } from './terreno';
import { terraza } from './quiosco';

/** La Maceta. El sendero llega por la derecha al paseo superior. La vuelta
 * de la rampa deja ver el roque y, a mano izquierda, el primer vaso. */
export function laMaceta(t: Taller, piedra: T.MeshStandardMaterial) {
  const { pieza, superficie, azar, formas: { caja, poste, esfera } } = t;
  const reloj = { value: 0 };
  const espejo = llenarVasos(t, reloj, CHARCOS, [ORILLA, ORILLA, ORILLA], [0.83, 0.62, 0.44], {
    entrada: [(SOLARIUM[4][0] + SOLARIUM[5][0]) / 2, SOLARIUM[4][1] + 0.94],
    fondo: '#227d81', fondoLuz: '#082a30', agua: '#4cc8c3', borde: '#b5a589', brillo: 0.41,
  });
  const piso = losaPlana(SOLARIUM, ORILLA, -1.49, CHARCOS);
  const solarium = pavimento();
  superficie(piso, solarium, 0, 0, 0, 1, 1, 1, 4.65);
  piso.dispose();
  const corchos = flotaDeCorcho(t.escena);
  const ola = pleamar(t.escena, SOLARIUM[4], SOLARIUM[5], ORILLA);
  const actualizar: Sitio['actualizar'] = (dt, _tiempo, pos, _dialogo, _npc, reducir) => {
    if (!reducir) reloj.value += dt;
    corchos.mecer(reducir ? 0 : reloj.value);
    ola(reloj.value, reducir || corchos.activa >= 0, Math.hypot(pos.x + 82, pos.z + 3.6));
  };
  // Rellano alto, dos escaleras y el muro con banco corrido bajo el mirador.
  for (const [i, s] of SUELOS_MACETA.entries()) {
    if (i < 2) continue;
    if (s.y2 !== undefined) losa(t, s, '#ada494', 0.12);
    else {
      const [x0, z0, x1, z1] = s.r;
      const y = s.y!;
      superficie(caja, piedra, (x0 + x1) / 2, (y - 1.63) / 2, (z0 + z1) / 2,
        x1 - x0 + 0.12, y + 1.49, z1 - z0 + 0.12, 3.4);
      superficie(caja, solarium, (x0 + x1) / 2, y - 0.06, (z0 + z1) / 2,
        x1 - x0 + 0.16, 0.12, z1 - z0 + 0.17, 4.35);
    }
  }
  superficie(caja, piedra, -80.73, 0.44, 9.91, 13.49, 3.98, 2.26, 3.86);
  pieza(caja, '#d7c498', -80.73, 2.46, 9.93, 13.56, 0.16, 2.31);
  pieza(caja, '#b8aa96', -79.87, 0.54, 8.67, 8.57, 0.41, 0.38);
  // Peldaños reales sobre una colisión continua. El desnivel máximo visible
  // entre la planta del pie y la huella de cada peldaño es media contrahuella.
  const metal = '#ccdbd9';
  for (const [x0, x1, z0, z1, y0, y1, n] of [
    [-76.4, -74.11, 3.4, 4.6, DESCANSO, ORILLA, 4],
    [-73.8, -71.55, 3.4, 11, DESCANSO, PASEO, 14],
  ]) {
    const dy = (y1 - y0) / n, dz = (z1 - z0) / n;
    for (let i = 0; i < n; i++) {
      const y = y0 + dy * (i + 0.5);
      pieza(caja, i % 2 ? '#988c80' : '#a69c8d', (x0 + x1) / 2, (y - 1.64) / 2,
        z0 + dz * (i + 0.5), x1 - x0 + 0.18, y + 1.64, dz);
    }
    for (const x of [x0 - 0.09, x1 + 0.09]) {
      for (let i = 0; i <= n; i += n > 4 ? 2 : 4) {
        const f = T.MathUtils.clamp(i, 0.144 / dz, n - 0.144 / dz);
        pieza(poste, metal, x, y0 + 0.38 + f * dy, z0 + dz * f, 0.064, 0.87, 0.064);
      }
      pieza(caja, '#e8ede7', x, (y0 + y1) / 2 + 0.82, (z0 + z1) / 2,
        0.071, 0.073, Math.hypot(y1 - y0, z1 - z0) - 0.235, Math.atan2(y0 - y1, z1 - z0));
    }
  }
  // Seis peldaños se sumergen en el extremo curvo. A su lado una escala vertical.
  for (let i = 0; i < 6; i++) {
    const y = DESCANSO - 0.163 * (i + 1);
    pieza(caja, i < 3 ? '#c1bba8' : '#71b2ad', -76.57 - i * 0.24, y - 0.115, 0.86, 0.25, 0.23, 1.42);
  }
  for (const z of [0.18, 1.49]) {
    pieza(poste, metal, -76.32, 1.33, z, 0.064, 0.87, 0.064);
    pieza(caja, metal, -77.06, 1.28, z, 1.79, 0.07, 0.07, 0, 0, 0.569);
    pieza(poste, metal, -77.81, 0.42, z, 0.064, 0.88, 0.064);
  }
  for (const z of [-1.47, -0.93]) {
    pieza(poste, metal, -76.25, 1.27, z, 0.06, 0.81, 0.06);
    pieza(caja, metal, -77.22, 1.65, z, 2, 0.06, 0.06);
    pieza(poste, metal, -78.15, 0.69, z, 0.06, 1.98, 0.06);
  }
  for (let i = 0; i < 5; i++) pieza(caja, metal, -78.15, DESCANSO - 0.25 * i, -1.2, 0.12, 0.05, 0.6);

  // Dique muy bajo y el Roque del Dragón, con una cresta que se alza hacia mar abierto.
  pieza(caja, '#645f58', -71.09, -0.57, -3.32, 12.05, 2.06, 0.84, 0, 0.08);
  pieza(caja, '#baa68a', -71.09, 0.51, -3.32, 12.16, 0.095, 0.68, 0, 0.08);
  for (let i = 0; i < 12; i++) {
    const x = -68.56 - 0.36 * i, z = -7 - 0.51 * i;
    const h = 0.93 + 0.129 * i + (i % 3 ? 0 : 0.5);
    pieza(esfera, i % 2 ? '#37363c' : '#423c42', x, -0.72, z, 0.9 + azar(), h, 1 + azar());
    pieza(esfera, '#514645', x + 0.47, h - 1.1, z, 0.57, 0.64, 0.55, 0, i, 0.31);
  }
  for (let i = 0; i < 42; i++) {
    const x = -89.46 - 3.17 * azar(), z = 9.36 - 13 * azar();
    pieza(esfera, i % 2 ? '#37343b' : '#4e4340', x, -0.48, z, 0.53 + azar(), 0.59 + 0.81 * azar(), 0.58 + azar());
  }
  for (let i = 0; i < 27; i++) {
    const x = -71.14 + 2.84 * azar(), z = -2.37 + 6.77 * azar();
    pieza(esfera, i % 2 ? '#514449' : '#3f393b', x, -0.46, z, 0.49 + 0.82 * azar(), 0.94 + 0.34 * azar(), 1.18);
  }
  // Cañizo sobre vigas y pilares de basalto, encajados en el risco bajo la explanada.
  for (const x of [-89.08, -86.18, -83.26]) {
    pieza(poste, '#825838', x, 1.32, 8.67, 0.19, 2.37, 0.19);
    pieza(caja, '#654431', x, 2.41, 9.64, 0.16, 0.22, 2.74, -0.08);
  }
  pieza(caja, '#795437', -86.16, 2.32, 8.5, 6.39, 0.19, 0.17);
  for (let i = 0; i < 46; i++)
    pieza(poste, i % 3 ? '#bf8f54' : '#a17444', -89.31 + 0.14 * i, 2.55 + azar() * 0.045, 9.51,
      0.12, 2.41 + 0.18 * azar(), 0.12, Math.PI / 2 + 0.08);
  for (let i = 0; i < 12; i++)
    pieza(caja, '#d7bf9c', -82.44 + 0.71 * i, 2.49, 9.04, 0.65, 0.09, 0.36);
  // Mesas bajo el cañizo, al otro lado del último charco.
  // Bajo las dos mesas, sin invadir el extremo sur del segundo vaso.
  pieza(caja, '#484041', -87.95, -0.448, 9.484, 2.55, 1.68, 2.342);
  for (const x of [-88.28, -86.93]) {
    pieza(poste, '#6d5144', x, 0.73, 8.86, 0.23, 0.79, 0.23);
    pieza(caja, '#b79675', x, 1.09, 8.86, 1.22, 0.08, 0.7);
  }
  // Toallas en las losas. Listas y flecos se leen incluso durante el paseo.
  for (const [x, z, color] of [[-79.85, 7.79, '#e58a4a'], [-75.43, 6.8, '#269aad'], [-74.22, -1.02, '#c45649']] as const) {
    const y = (z < 1 ? DESCANSO : ORILLA) + 0.011;
    pieza(caja, color, x, y, z, 1.45, 0.018, 0.64);
    for (const dx of [-0.56, -0.46, 0.46, 0.56]) pieza(caja, '#faf1d4', x + dx, y + 0.01, z, 0.055, 0.012, 0.64);
    for (let j = 0; j < 5; j++) for (const dx of [-0.75, 0.75])
      pieza(caja, '#ead3ad', x + dx, y, z - 0.25 + 0.124 * j, 0.065, 0.011, 0.043);
  }

  // Mirador de la HI-561. La bajada rompe la baranda junto al poste.
  baranda(t, -87.39, 10.83, -73.98, 10.83, PASEO);
  baranda(t, -71.41, 10.83, -71.41, 4.29, PASEO);
  baranda(t, -71.37, 4.27, -67.9, 4.27, PASEO);
  for (const x of [-87.22, -74.26, -68.16]) {
    const z = x > -71 ? 15.15 : 10.74;
    pieza(poste, '#36383a', x, PASEO + 1.53, z, 0.096, 3.21, 0.096);
    pieza(poste, '#f2e7ca', x, PASEO + 3.08, z, 0.41, 0.11, 0.41);
    pieza(caja, '#4d4748', x, PASEO + 3.15, z, 0.78, 0.074, 0.52, -0.07);
    pieza(caja, '#505766', x, PASEO + 3.194, z, 0.716, 0.018, 0.465, -0.07);
  }
  for (const x of [-85, -80]) {
    for (const lado of [-0.77, 0.77]) pieza(caja, '#a08e80', x + lado, PASEO + 0.2, 11.44, 0.22, 0.53, 0.52);
    pieza(caja, '#c7b59d', x, PASEO + 0.47, 11.44, 1.95, 0.13, 0.48);
  }
  // Fin de la HI-561, por encima de la roca.
  superficie(caja, piedra, -77.61, 0.67, 18.19, 23.39, 3.64, 6.78, 4.1);
  pieza(caja, '#59575a', -77.61, PASEO - 0.07, 18.19, 23.3, 0.14, 6.79);
  pieza(caja, '#cab49d', -77.61, PASEO + 0.018, 14.89, 23.28, 0.085, 0.18);
  for (let j = 0; j < 13; j++) pieza(caja, '#ded4be', -86.99 + j * 1.53, PASEO + 0.006, 16.31, 0.043, 0.018, 2.38);
  for (const [j, color] of [[0, '#294b86'], [4, '#e8e3d4'], [5, '#5293ba'], [10, '#7b807f']] as const)
    aparcar(t, color, -86.225 + j * 1.53, PASEO, 16.47, j === 10 ? -0.08 : Math.PI, j === 4);
  const indicador = posteSendero(t, -75.95, 10.61, PASEO, false);
  const { mesas, madera } = terraza(t, piedra);
  return {
    solarium, madera, actualizar, corchos,
    hitos: [
      { nombre: GOLFO.maceta, superficies: [espejo, ...corchos.figuras] },
      { nombre: GOLFO.quiosco.nombre, superficies: mesas },
      { nombre: GOLFO.hotel, superficies: [indicador] },
    ],
  };
}

/** Hileras de losas rectangulares con junta clara y chaflán orientado al sol. */
function pavimento() {
  const suelo = document.createElement('canvas');
  suelo.width = suelo.height = 256;
  const c = suelo.getContext('2d')!;
  c.fillStyle = '#b9b6ac';
  c.fillRect(0, 0, 256, 256);
  const grises = ['#8e9293', '#898e91', '#909397', '#969696', '#979897', '#9c9b96', '#898a8d'];
  for (let j = 0; j < 8; j++) for (let i = -1; i < 6; i++) {
    const x = (i + 0.5 * (j % 2)) * 51.2;
    const k = (i + 5) % 5;
    c.fillStyle = grises[(3 * k + j * 2 + k * j) % grises.length];
    c.fillRect(x, j * 32, 50.2, 31);
    c.fillStyle = '#504c4940';
    c.fillRect(x, j * 32 + 30, 50.2, 1);
  }
  const map = new T.CanvasTexture(suelo);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, roughness: 0.71 });
}
