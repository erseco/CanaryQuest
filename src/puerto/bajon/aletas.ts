import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import type { Animal } from '../../sistemas/Crestas';
export function formarPez() {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const carne = new T.SphereGeometry(0.5, 11, 7);
  const detalle = new T.SphereGeometry(0.5, 7, 5);
  const radio = new T.CylinderGeometry(0.151, 0.5, 1, 6);
  function pico(color: string, x: number, y: number, z: number, u: number, v: number, w: number, a: number) {
    p(color, x, y, z, u, v, w, radio, 0, 0, a);
  }
  function ojo(x: number, y: number, z: number, d: number, detalleAlto = true) {
    const o = detalleAlto ? detalle : bola;
    p('#602426', x, y, z, d * 1.142, d * 1.135, d * 0.792, o);
    p('#ffcb6e', x + 0.019 * d, y + 0.038 * d, z * 1.009, d, d, d * 0.872, o);
    p('#081421', x + 0.089 * d, y + 0.024 * d, z + Math.sign(z) * d * 0.174, d * 0.757, d * 0.765, d * 0.815, o);
    p('#ffffe9', x + 0.207 * d, y + 0.164 * d, z + Math.sign(z) * d * 0.514, d * 0.25, d * 0.26, d * 0.257, o);
  }
  function cerrar() {
    carne.dispose();
    detalle.dispose();
    radio.dispose();
  }
  return { p, reunir, bola, carne, detalle, radio, pico, ojo, cerrar };
}
export function orientar(p: T.Object3D, a: Animal, z: number) {
  p.position.set(a.x, a.y, z);
  p.rotation.set(0, -a.giro, a.inclina, 'YZX');
}
