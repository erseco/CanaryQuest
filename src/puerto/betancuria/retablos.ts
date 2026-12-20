import * as T from 'three';
import type { Piezas } from './canteria';
const { PI, cos, sin, atan2, hypot } = Math;
const rosa = '#cf8774',
  blanco = '#ffd6ae',
  sombra = '#713b33',
  oscuro = '#a95d50',
  luz = '#e59f88';

function fuste(helicoidal: boolean) {
  const pos: number[] = [];
  const n = 24,
    m = helicoidal ? 16 : 1;
  function vertice(i: number, j: number) {
    const angulo = (2 * PI * i) / n + ((helicoidal ? 3.018 : 0) * j) / m;
    const radio = helicoidal && i % 2 ? 0.127 : 0.157;
    pos.push(radio * sin(angulo), (1.654 * j) / m, radio * cos(angulo));
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      vertice(i, j);
      vertice(i + 1, j);
      vertice(i, j + 1);
      vertice(i + 1, j);
      vertice(i + 1, j + 1);
      vertice(i, j + 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length * 2) / 3), 2));
  geo.computeVertexNormals();
  return geo;
}

/** Dos retablos sin figuras. Las costillas de la concha se abren desde
 * el mismo centro. En el lado de la epístola el fuste gira al subir. */
export function retablo({ pieza: p, bola, cubo }: Piezas, helicoidal: boolean) {
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    columna = fuste(helicoidal);
  p(oscuro, 0, 0.395, 0.126, 2.088, 0.781, 0.321);
  p(rosa, 0, 0.444, 0.241, 1.97, 0.623, 0.178);
  p(luz, 0, 0.426, 0.315, 1.416, 0.416, 0.071);
  p(oscuro, 0, 0.425, 0.352, 1.274, 0.317, 0.053);
  p('#da9078', 0, 0.429, 0.378, 1.218, 0.27, 0.021);
  p(blanco, 0, 0.841, 0.198, 2.254, 0.13, 0.494);
  p(oscuro, 0, 0.938, 0.181, 2.119, 0.094, 0.347);
  p(rosa, 0, 1.951, 0.057, 1.88, 2.016, 0.134);
  // Rehundido oscuro bajo la venera.
  p(sombra, 0, 1.573, 0.126, 1.071, 1.209, 0.057);
  p('#915546', 0, 1.616, 0.159, 0.978, 1.142, 0.022);
  const origen = 2.152;
  p(rosa, 0, origen, 0.155, 1.119, 0.075, 1.119, cilindro, PI / 2);
  p('#915546', 0, 1.835, 0.188, 0.933, 0.696, 0.027);
  for (let i = 0; i < 13; i++) {
    const a = (PI * (i + 0.5)) / 13;
    p(i % 2 ? oscuro : luz, 0.271 * cos(a), origen + 0.271 * sin(a), 0.218, 0.533, 0.094, 0.102, bola, 0, 0, a);
    p(i % 2 ? blanco : '#e9ae82', 0.567 * cos(a), origen + 0.567 * sin(a), 0.217, 0.1, 0.146, 0.207, cubo, 0, 0, a);
  }
  p(blanco, 0, origen, 0.27, 0.177, 0.088, 0.177, cilindro, PI / 2);
  for (const s of [-1, 1]) {
    const x = s * 0.834;
    p(oscuro, x, 1.923, 0.172, 0.475, 2.014, 0.197);
    p(rosa, x, 1.863, 0.216, 0.359, 1.934, 0.219);
    p(luz, x, 0.984, 0.314, 0.392, 0.193, 0.292);
    p(blanco, x, 1.12, 0.311, 0.417, 0.093, 0.332);
    p('#efa388', x, 1.133, 0.3, 1, 1, 1, columna);
    for (const y of [1.207, 2.721]) {
      p(oscuro, x, y, 0.323, 0.334, 0.059, 0.334, cilindro);
      p(blanco, x, y + 0.047, 0.322, 0.382, 0.043, 0.382, cilindro);
    }
    p(luz, x, 2.834, 0.304, 0.447, 0.142, 0.352);
    // Pebeteros sobre los extremos del frontón.
    p(oscuro, x, 3.127, 0.211, 0.292, 0.256, 0.269);
    p(luz, x, 3.328, 0.22, 0.346, 0.273, 0.346, bola);
    p(blanco, x, 3.42, 0.22, 0.306, 0.066, 0.31, cilindro);
    p(rosa, x, 3.55, 0.22, 0.142, 0.195, 0.162, bola, 0, 0, s * 0.266);
  }
  p(oscuro, 0, 2.932, 0.208, 2.129, 0.176, 0.377);
  p(blanco, 0, 3.041, 0.232, 2.268, 0.091, 0.421);
  for (const s of [-1, 1]) {
    p(luz, s * 0.397, 3.298, 0.162, hypot(0.83, 0.46), 0.123, 0.352, cubo, 0, 0, -s * atan2(0.46, 0.83));
    p(oscuro, s * 0.312, 3.187, 0.129, hypot(0.605, 0.314), 0.113, 0.292, cubo, 0, 0, -s * atan2(0.314, 0.605));
  }
  p(rosa, 0, 3.227, 0.25, 0.35, 0.35, 0.329, bola);
  p(oscuro, 0, 3.583, 0.194, 0.287, 0.153, 0.283);
  p(rosa, 0, 3.826, 0.204, 0.085, 0.572, 0.119);
  p(rosa, 0, 3.925, 0.201, 0.36, 0.076, 0.114);
  cilindro.dispose();
  columna.dispose();
}

/** Solo asoma la boca de la pieza empotrada. El cuerpo queda en el muro. */
export function bocaDelCoro({ pieza: p }: Piezas) {
  const perfil = [
    [0.31, -0.307],
    [0.333, -0.174],
    [0.264, -0.105],
    [0.194, -0.045],
    [0.185, 0.047],
    [0.219, 0.071],
    [0.211, 0.117],
    [0.152, 0.107],
    [0.159, -0.037],
    [0.19, -0.17],
  ];
  const g = new T.LatheGeometry(
    perfil.map(a => new T.Vector2(...a)),
    24,
  );
  const aro = new T.TorusGeometry(0.191, 0.026, 8, 24);
  const fondo = new T.CircleGeometry(0.177, 24);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    p(i % 2 ? '#cb966a' : '#d6a77e', cos(a) * 0.328, sin(a) * 0.328, -0.148, 0.201, 0.164, 0.094, undefined, 0, 0, a);
  }
  p('#ad5637', 0, 0, 0, 1, 1, 1, g, PI / 2);
  p('#f5a46f', 0, 0, 0.112, 1, 1, 1, aro);
  p('#7b3924', 0, 0, 0.039, 1, 1, 0.541, aro);
  p('#271314', 0, 0, -0.071, 1, 1, 1, fondo);
  g.dispose();
  aro.dispose();
  fondo.dispose();
}
