import * as T from 'three';
import type { Taller } from '../maqueta';
import { MUELLE } from './orchilla-plano';

const { x, y, z } = MUELLE;

/** Un firme de lajas irregulares sobre la obra del muelle. Las juntas
 * quedan un poco por debajo de las caras claras de las piedras. */
function lajas(t: Taller, rampa = false) {
  const suelo: number[] = [];
  const colores: number[] = [];
  const filas = rampa ? 13 : 16, columnas = rampa ? 8 : 13;
  const punto = (u: number, v: number) => rampa
    ? [x - 1.662 + 3.324 * u / columnas, 3.14 + 5.46 * v / filas]
    : [x - 3.076 + 6.152 * u / columnas, z - 3.655 + 7.31 * v / filas];
  const cota = (v: number) => y + (rampa ? (8.6 - v) * 0.72 / 5.46 : 0);
  const rejilla = Array.from({ length: filas + 1 }, (_, j) =>
    Array.from({ length: columnas + 1 }, (_, i) =>
      punto(i + (i && i !== columnas ? 0.531 * (t.azar() - 0.5) : 0),
        j + (j && j !== filas ? 0.574 * (t.azar() - 0.5) : 0))));
  for (let j = 0; j < filas; j++) for (let i = 0; i < columnas; i++) {
    const p = [rejilla[j][i], rejilla[j + 1][i], rejilla[j + 1][i + 1], rejilla[j][i + 1]];
    const [a, b] = punto(i + 0.5, j + 0.5);
    const color = new T.Color(t.azar() < 0.38 ? '#a59f95' : '#bbb6a9')
      .multiplyScalar((0.82 + 0.36 * t.azar()) * (rampa ? 0.72 : 1));
    const contorno = p.flatMap(([u, v], n) => [p[(n + 3) % 4], p[(n + 1) % 4]].map(([r, s]) => {
      const k = 0.041 + 0.19 * t.azar();
      const fondo = v + k * (s - v) + (b - v) * 0.047;
      return [u + k * (r - u) + (a - u) * 0.047, cota(fondo), fondo];
    }));
    for (let k = 0; k < contorno.length; k++) {
      suelo.push(a, cota(b) + 0.007, b, ...contorno[k], ...contorno[(k + 1) % contorno.length]);
      for (let r = 0; r < 3; r++) colores.push(color.r, color.g, color.b);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(suelo, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const losas = new T.Mesh(geo, new T.MeshStandardMaterial({ roughness: 1, vertexColors: true }));
  losas.receiveShadow = true;
  t.escena.add(losas);
}

export function embarcadero(t: Taller) {
  const { pieza, superficie, formas: { caja, esfera, poste } } = t;
  const muro = t.materiales.basalto.clone();
  muro.color.set('#737079');
  // La pendiente de la calzada llega al arranque del muelle.
  superficie(caja, muro, x, y - 1.21, z, 6.278, 2.393, 7.475, 2.51);
  lajas(t);
  const cuesta = Math.atan2(0.72, 5.46);
  // El centro queda hacia tierra para que la cara superior se apoye
  // justo bajo las juntas, desde el rellano hasta la punta del muelle.
  superficie(caja, muro, x, 0.803 - 1.31 * Math.cos(cuesta), 5.87 - 1.31 * Math.sin(cuesta),
    3.41, 2.62, 5.64, 2, cuesta);
  lajas(t, true);
  for (const a of [-1, 1]) pieza(caja, '#b7aa93', x + 3.11 * a, y - 0.032, z, 0.144, 0.091, 7.481);
  for (let i = 0; i < 6; i++) pieza(caja, '#908a82', x + 3.274, y - 0.14 - 0.23 * i,
    z - 1.94 + i * 0.402, 0.98, 0.291, 0.433);

  // Un aro en el centro y una toalla sujeta con piedras contra el viento.
  pieza(poste, '#3e5355', 47.31, y + 0.914, 12.21, 0.12, 1.874, 0.12);
  pieza(caja, '#37595c', 47.31, y + 1.62, 12.25, 0.14, 0.13, 0.5);
  const salvavidas = new T.TorusGeometry(0.462, 0.109, 8, 24);
  const aro = superficie(salvavidas, new T.MeshStandardMaterial({ color: '#ffc333' }), 47.31, y + 1.152, 12.43, 1, 1, 1, 1);
  salvavidas.dispose();
  pieza(caja, '#40b7da', 46.93, y + 0.022, 13.86, 1.08, 0.033, 1.94, 0, 0.079);
  for (const a of [-1, 1]) {
    pieza(caja, '#eee5c7', 46.93 + 0.057 * a, y + 0.041, 13.86 + a * 0.767, 1.075, 0.014, 0.071, 0, 0.079);
    for (const b of [-1, 1]) pieza(esfera, '#77695f', 46.93 + 0.057 * a + 0.457 * b,
      y + 0.083, 13.86 + 0.874 * a, 0.152, 0.094, 0.13, 0.1, a);
  }
  // La calzada queda libre para volver a pie. El aro abre el relato.
  return [aro];
}

/** Réplicas junto a la pista para recordar el transporte de la cantería. */
export function carga(t: Taller) {
  const { pieza, formas: { caja, poste } } = t;
  const tablones = '#966949', liston = '#5c4336';
  // La viga delantera deja libres el frente de carga y el paso de las sillas.
  for (const v of [-3.61, -1.881]) {
    const apoyos = v < -3 ? [46.13, 48.5, 51.07] : [46.13, 51.07];
    for (const u of apoyos) pieza(poste, liston, u, 2.439, v, 0.181, 2.58, 0.181);
    pieza(caja, liston, 48.6, 3.591, v, 5.55, 0.232, 0.181);
  }
  for (let i = 0; i < 22; i++) pieza(caja, tablones, 45.949 + i * 0.25, 3.786, -2.626, 0.194, 0.163, 2.406);
  for (const z of [-3.29, -1.884]) pieza(caja, liston, 48.54, 1.253, z, 4.77, 0.144, 0.173);
  for (let i = 0; i < 14; i++) pieza(caja, tablones, 46.501 + i * 0.311, 1.368, -2.555, 0.291, 0.11, 1.78);
  const piedras: T.Mesh[] = [];
  const canteria = t.materiales.cal.clone();
  canteria.color.set('#726c6b');
  for (let k = 0; k < 3; k++) for (let i = k; i < 4; i++) {
    const x = 46.897 + i * 1.06 - k * 0.52;
    piedras.push(t.superficie(caja, canteria, x, 1.672 + k * 0.501, -2.516, 1.036, 0.48, 1.247, 1.57));
  }
  for (const u of [48.03, 49.051]) {
    pieza(caja, '#cab171', u, 2.946, -2.516, 0.052, 0.041, 1.28);
    for (const v of [-1.878, -3.146]) pieza(caja, '#cab171', u, 2.152, v, 0.054, 1.574, 0.043);
  }
  return piedras;
}
