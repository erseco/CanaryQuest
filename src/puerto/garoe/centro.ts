import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { GAROE, PASEO_GAROE as letras } from '../../data/dialogos';
import { PATIO as y } from '../sitios/garoe-plano';
import { banco, rojo, rubia, tablones, type Canteria } from './muro';

const hierro = '#3d3b39',
  nogal = '#62422d',
  crema = '#ffebc1';
function escaparate(o: Obras, nombre: string) {
  const { pieza, formas } = o.t;
  o.bloque('#38575a', -27.32, y + 1.23, 4.192, 0.496, 2.626, 5.64);
  for (const z of [1.451, 2.943, 4.157, 5.513, 6.852]) o.bloque(hierro, -26.964, y + 1.287, z, 0.121, 2.624, 0.069);
  for (const h of [0.118, 2.318, 2.514]) o.bloque(hierro, -26.966, y + h, 4.149, 0.128, 0.097, 5.611);
  for (const h of [0.295, 0.966]) o.bloque(nogal, -26.972, y + h, 2.956, 0.227, 0.072, 2.84);
  // Pequeños colgantes bajo cristal y el dibujo del árbol con su lluvia.
  for (let i = 0; i < 5; i++) {
    const z = 1.682 + 0.558 * i;
    pieza(formas.esfera, '#dbc5a2', -26.959, y + 1.3, z, 0.083, 0.341, 0.231);
    for (let j = 0; j <= 12; j++) {
      const a = j / 12;
      pieza(
        formas.esfera,
        j === 6 ? '#efb63a' : i % 2 === 0 ? '#372c2a' : '#357b79',
        -26.89,
        y + 1.152 + 0.284 * (1 - a * 2) ** 2,
        z + (a - 0.5) * 0.291,
        0.021,
        j === 6 ? 0.045 : 0.018,
        0.016,
      );
    }
    o.bloque(crema, -26.837, y + 1.045, z + 0.108, 0.008, 0.075, 0.123);
  }
  const z = 5.324;
  o.tocar(nombre, '#efe0b0', -26.977, y + 1.355, z, 0.076, 1.687, 1.645);
  for (const [a, b, c, d] of [
    [-0.108, -0.576, 0, -0.116],
    [0, -0.116, 0.346, 0.215],
    [-0.046, -0.279, -0.459, 0.205],
    [0, -0.116, -0.133, 0.409],
  ]) {
    o.barra(nogal, [-26.904, y + 1.373 + b, z + a], [-26.904, y + 1.373 + d, z + c], 0.071);
  }
  for (let i = 0; i < 12; i++) {
    const a = 2.399 * i,
      d = 0.116 + 0.022 * i;
    pieza(
      formas.esfera,
      i % 3 ? '#3b7653' : '#7f963c',
      -26.848,
      y + 1.676 + d * 0.68 * Math.sin(a),
      z + 0.11 + d * 1.193 * Math.cos(a),
      0.024,
      0.119,
      0.185,
      0,
      0.165,
    );
  }
  for (let i = 0; i < 6; i++)
    pieza(
      formas.esfera,
      '#238199',
      -26.843,
      y + 1.11 + (i % 3) * 0.131,
      z + (i < 3 ? -0.264 : 0.37) + (i % 3) * 0.086,
      0.017,
      0.066,
      0.029,
    );
  const m = new T.MeshStandardMaterial({
    color: '#a9e3ea',
    transparent: true,
    opacity: 0.143,
    roughness: 0.296,
    depthWrite: false,
  });
  const vitrina = new T.Mesh(new T.PlaneGeometry(5.562, 2.335), m);
  vitrina.rotation.y = Math.PI / 2;
  vitrina.position.set(-26.799, y + 1.305, 4.166);
  o.t.escena.add(vitrina);
  o.marcar(nombre, vitrina);
}

export function centro(o: Obras, c: Canteria) {
  const { nombre } = GAROE.centro;
  const { pieza, formas, azar } = o.t;
  tablones(o, -27.147, -0.366, -22.419, 6.758, y, 0.154, rubia, true);
  for (const x of [-27.1, -22.583]) o.bloque('#9e9083', x, y - 0.027, 3.188, 0.095, 0.074, 7.284);
  o.bloque('#888582', -24.761, y - 0.037, -0.368, 4.758, 0.075, 0.073);
  c.muro(-22.293, -0.375, -22.293, 7.319, 3.139, 0.629, 10, rojo);
  c.muro(-22.293, 7.16, -27.569, 7.16, 2.821, 0.661, 9, rojo);
  c.muro(-22.414, -0.966, -22.414, -0.248, 1.742, 0.463, 6, rojo);
  c.muro(-27.533, 1.418, -27.533, 7.136, 2.771, 0.413, 9, rojo);
  const lado = -24.501;
  o.bloque(hierro, lado, y + 1.255, 6.742, 1.673, 2.566, 0.169);
  for (const i of [-1, 1]) {
    o.bloque('#5c392e', lado + 0.337 * i, y + 1.118, 6.636, 0.617, 2.2, 0.098);
    o.bloque('#304d4a', lado + 0.337 * i, y + 1.677, 6.565, 0.531, 1.001, 0.051);
    o.barra('#e0b367', [lado + i * 0.112, y + 1.063, 6.48], [lado + i * 0.112, y + 0.781, 6.48], 0.042);
  }
  o.rotulo(nombre, letras.centro, lado, y + 2.42, 6.61, 1.94, 0.213, crema, hierro, Math.PI);
  banco(o, -22.908, y, 3.187, 3.232);
  o.tocar(nombre, '#723d2b', -22.821, y + 0.415, 3.187, 0.521, 0.096, 3.241);
  escaparate(o, nombre);
  o.bloque(nogal, -27.367, y + 2.734, 4.15, 1.724, 0.147, 5.937);
  o.bloque('#9c533e', -27.307, y + 2.862, 4.15, 1.597, 0.136, 5.981);
  o.bloque('#8a523a', -27.27, y + 1.298, 1.415, 0.927, 2.501, 0.175);
  o.rotulo(nombre, letras.cartel, -27.294, y + 1.623, 1.293, 0.863, 0.246, crema, nogal, Math.PI);
  // La cubierta del centro queda casi enterrada. Asoman los dos dientes de sierra.
  c.muro(-22.351, -0.21, -17.413, 1.465, 2.487, 0.411, 7, rojo);
  o.bloque('#8e503b', -20.28, y + 0.364, 4.365, 3.982, 4.845, 7.255);
  o.bloque('#979545', -20.274, y + 2.797, 4.377, 3.982, 0.177, 7.284);
  for (let i = 0; i < 69; i++) {
    const x = -22.145 + 3.99 * azar(),
      z = 0.707 + 7.437 * azar(),
      a = 0.42 + 0.512 * azar();
    pieza(formas.esfera, i % 3 ? '#a1a044' : '#867e3c', x, y + 2.794, z, a, 0.232 + 0.254 * azar(), a * 0.728, 0, i);
  }
  for (const z of [2.632, 5.963]) {
    const x = -21.223;
    pieza(formas.caja, hierro, x, y + 3.527, z, 1.896, 0.119, 1.681, 0, 0, -0.679);
    pieza(formas.caja, '#88bdc2', x - 0.751, y + 3.517, z, 0.062, 1.267, 1.467);
    for (const u of [-0.813, 0.813]) {
      o.barra(hierro, [x - 0.75, y + 2.804, z + u], [x - 0.75, y + 4.07, z + u], 0.114);
      o.barra('#635650', [x - 0.75, y + 4.082, z + u], [x + 0.751, y + 2.848, z + u], 0.14);
    }
    o.bloque(hierro, x - 0.784, y + 3.367, z, 0.047, 0.044, 1.626);
  }
  // Hito junto al arranque del camino.
  for (const x of [-26.214, -24.722]) o.bloque('#704230', x, y + 0.742, -3.711, 0.151, 1.478, 0.135);
  o.rotulo(nombre, letras.cartel, -25.467, y + 1.154, -3.601, 1.832, 0.485, crema, '#5d3527');
  o.bloque(nogal, -25.467, y + 1.154, -3.668, 1.867, 0.528, 0.126);
}
