import type * as T from 'three';
import { grupo, caoba, tea, nogal, junco, type TallerSalon } from '../pena/madera';
const { PI, cos, sin } = Math;

/** El eje del tambor es Y. Los dos aros y el cordón forman una
 * sola pieza rígida. El parche superior puede vibrar por separado. */
// El aro llega a 0.1925. La piel debe quedar a la vista por encima
// de la tapa del cilindro y la bola debe caer justo sobre ella.
export const PARCHE = 0.196;
export function tambor(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, unir, viga } = o;
  const caja = grupo(g);
  p('#8f3b25', 0, 0, 0, 0.573, 0.314, 0.573, cilindro);
  for (let j = 0; j < 18; j++) {
    const a = (PI * j) / 9;
    p(j % 2 ? '#b75635' : '#d67339', 0.284 * sin(a), 0, 0.284 * cos(a), 0.089, 0.299, 0.023, cubo, 0, a);
  }
  for (const s of [-1, 1]) {
    p(nogal, 0, s * 0.153, 0, 0.641, 0.079, 0.641, cilindro);
    p('#a04b27', 0, s * 0.177, 0, 0.648, 0.026, 0.648, cilindro);
    p('#f5ae4d', 0, s * 0.143, 0, 0.649, 0.019, 0.649, cilindro);
    p('#2d6c6d', 0, s * 0.084, 0, 0.602, 0.055, 0.602, cilindro);
  }
  p('#dfb176', 0, -0.165, 0, 0.595, 0.058, 0.595, cilindro);
  // Nudos en las dos hileras. El tensor une cada pareja de ramales.
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6;
    const punto = (ang: number, h: number) => [0.323 * cos(ang), h, 0.323 * sin(ang)];
    const vertice = punto(a, 0.157);
    for (const s of [-1, 1]) {
      const b = punto(a + (s * PI) / 12, -0.157);
      viga('#f8df9b', vertice, b, 0.011, 0.011, cilindro);
      p(tea, b[0], b[1], b[2], 0.036, 0.051, 0.041, o.bola);
    }
    p(junco, vertice[0], 0.157, vertice[2], 0.033, 0.043, 0.033, o.bola);
    p(caoba, 0.322 * cos(a), 0.028, 0.322 * sin(a), 0.091, 0.055, 0.035, cubo, 0, PI / 2 - a);
    p('#ffac33', 0.344 * cos(a), 0.028, 0.344 * sin(a), 0.024, 0.018, 0.024, o.bola);
  }
  unir(caja);
  const parche = grupo(caja, 0, PARCHE, 0);
  p('#eabd7e', 0, -0.014, 0, 0.598, 0.027, 0.598, cilindro);
  p('#f9d99a', 0, -0.004, 0, 0.542, 0.008, 0.542, cilindro);
  p('#edcc8c', 0, 0, 0, 0.319, 0.002, 0.327, cilindro);
  const piel = unir(parche);
  return { caja, parche, piel };
}
/** Escala del tambor expuesto en el banco. Al costado de Nela
 * se ve el mismo encordado a tamaño de tocar. */
export function bancoDelTambor(o: TallerSalon, g: T.Group) {
  const banco = grupo(g, 2.966, 0, -6.788);
  const { p, cilindro, unir, viga } = o;
  p('#915031', 0, 0.429, 0, 1.633, 0.102, 0.946);
  for (const a of [-1, 1])
    for (const s of [-1, 1]) {
      p(nogal, 0.603 * a, 0.192, s * 0.32, 0.132, 0.384, 0.149);
      p('#e49f4b', 0.603 * a, 0.117, s * 0.32, 0.146, 0.066, 0.153);
    }
  p('#b74128', -0.247, 0.49, 0.027, 0.927, 0.037, 0.97);
  for (const a of [-1, 1]) p(junco, -0.241 + 0.348 * a, 0.512, 0, 0.043, 0.009, 0.966);
  for (const c of [-0.013, 0.11]) {
    viga(caoba, [0.496 + c, 0.544, -0.322], [0.409 + c, 0.568, 0.221], 0.038, 0.037, cilindro);
    p('#d49857', 0.407 + c, 0.565, 0.239, 0.062, 0.062, 0.07, o.bola);
  }
  unir(banco);
  const { caja } = tambor(o, banco);
  caja.scale.setScalar(1.295);
  caja.position.set(-0.211, 0.764, -0.054);
  return banco;
}
